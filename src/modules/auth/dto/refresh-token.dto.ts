import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RefreshTokenDto {
  @ApiProperty({ description: 'JWT refresh token for token rotation' })
  @IsString()
  @IsNotEmpty()
  refreshToken!: string;
}
