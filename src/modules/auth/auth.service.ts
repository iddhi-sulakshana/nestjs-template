import {
  Injectable,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
  HttpStatus,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as argon2 from 'argon2';
import { randomBytes } from 'crypto';
import { User } from '../../database/entities/user.entity';
import { UserDetails } from '../../database/entities/user-details.entity';
import { UserStatus } from '../../database/enums/user.enums';
import { RedisService } from '../../redis/redis.service';
import { EmailSignInDto } from './dto/sign-in.dto';
import { EmailSignUpDto } from './dto/sign-up.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

/** Generate a URL-safe random ID (replaces nanoid) */
function generateId(length = 21): string {
  return randomBytes(Math.ceil(length * 0.75))
    .toString('base64url')
    .slice(0, length);
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserDetails)
    private readonly userDetailsRepository: Repository<UserDetails>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly redisService: RedisService,
  ) {}

  async signInEmail(dto: EmailSignInDto) {
    const { email, password } = dto;

    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.passwordHash) {
      throw new BadRequestException('Invalid credentials');
    }

    const isPasswordValid = await argon2.verify(user.passwordHash, password);
    if (!isPasswordValid) {
      throw new BadRequestException('Invalid password');
    }

    if (user.userStatus === UserStatus.PENDING) {
      throw new BadRequestException('User account is pending activation');
    }

    if (user.userStatus !== UserStatus.ACTIVE) {
      throw new BadRequestException('User account is not active');
    }

    const tokens = await this.generateLoginTokens(user);

    return {
      status: HttpStatus.OK,
      message: 'User signed in successfully',
      data: {
        id: user.id,
        email: user.email,
        userType: user.userType,
        userStatus: user.userStatus,
      },
      headers: [
        { name: 'x-access-token', value: tokens.accessToken },
        { name: 'x-refresh-token', value: tokens.refreshToken },
      ],
    };
  }

  async signUpEmail(dto: EmailSignUpDto) {
    const { email, password, name, userType } = dto;

    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new BadRequestException('User with this email already exists');
    }

    const hashedPassword = await argon2.hash(password);

    const user = this.userRepository.create({
      email,
      passwordHash: hashedPassword,
      userType,
      userStatus: UserStatus.ACTIVE,
    });

    const savedUser = await this.userRepository.save(user);

    // Split name into first/last
    const [firstName, ...rest] = name.split(' ');
    const lastName = rest.join(' ') || null;

    const userDetails = this.userDetailsRepository.create({
      userId: savedUser.id,
      firstName,
      lastName,
    });
    await this.userDetailsRepository.save(userDetails);

    return {
      status: HttpStatus.CREATED,
      message: 'User registered successfully',
      data: {
        id: savedUser.id,
        email: savedUser.email,
        name,
        userType: savedUser.userType,
        userStatus: savedUser.userStatus,
      },
    };
  }

  async refreshToken(dto: RefreshTokenDto) {
    const { refreshToken } = dto;

    let payload: any;
    try {
      payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.getOrThrow<string>('jwt.refreshSecret'),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Validate against Redis
    const record = await this.redisService.getRefreshToken(payload.sid);
    if (!record || record.revoked) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.userRepository.findOne({ where: { id: payload.id } });
    if (!user || user.userStatus !== UserStatus.ACTIVE) {
      throw new NotFoundException('User not found or inactive');
    }

    // Rotate tokens
    const tokens = await this.rotateTokens(user, payload);

    return {
      status: HttpStatus.OK,
      message: 'Token refreshed successfully',
      data: 'Success',
      headers: [
        { name: 'x-access-token', value: tokens.accessToken },
        { name: 'x-refresh-token', value: tokens.refreshToken },
      ],
    };
  }

  async validateUser(userId: number) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user || user.userStatus !== UserStatus.ACTIVE) {
      throw new NotFoundException('User not found');
    }

    return {
      status: HttpStatus.OK,
      message: 'User validated successfully',
      data: {
        id: user.id,
        email: user.email,
        userType: user.userType,
        userStatus: user.userStatus,
      },
    };
  }

  private async generateLoginTokens(user: User) {
    const accessTokenPayload = {
      id: user.id,
      userType: user.userType,
      userStatus: user.userStatus,
    };

    const sessionId = generateId();
    const refreshTokenId = generateId();

    const accessToken = this.jwtService.sign(accessTokenPayload);
    const refreshToken = this.jwtService.sign(
      {
        id: user.id,
        sid: sessionId,
        rid: refreshTokenId,
        rot: 0,
      },
      {
        secret: this.configService.getOrThrow<string>('jwt.refreshSecret'),
        expiresIn: this.configService.get<string>('jwt.refreshExpiresIn', '7d') as any,
      },
    );

    // Calculate TTL for Redis storage
    const decoded = this.jwtService.decode(refreshToken) as any;
    const expiresAt = decoded.exp - Math.floor(Date.now() / 1000);

    await this.redisService.setRefreshToken({
      sessionId,
      refreshTokenId,
      userId: user.id,
      revoked: false,
      expiresAt,
    });

    return { accessToken, refreshToken };
  }

  private async rotateTokens(user: User, oldPayload: any) {
    const accessToken = this.jwtService.sign({
      id: user.id,
      userType: user.userType,
      userStatus: user.userStatus,
    });

    const newRefreshTokenId = generateId();
    const refreshToken = this.jwtService.sign(
      {
        id: user.id,
        sid: oldPayload.sid,
        rid: newRefreshTokenId,
        rot: (oldPayload.rot || 0) + 1,
      },
      {
        secret: this.configService.getOrThrow<string>('jwt.refreshSecret'),
        expiresIn: this.configService.get<string>('jwt.refreshExpiresIn', '7d') as any,
      },
    );

    const decoded = this.jwtService.decode(refreshToken) as any;
    const expiresAt = decoded.exp - Math.floor(Date.now() / 1000);

    await this.redisService.setRefreshToken({
      sessionId: oldPayload.sid,
      refreshTokenId: newRefreshTokenId,
      userId: user.id,
      revoked: false,
      expiresAt,
    });

    return { accessToken, refreshToken };
  }
}
