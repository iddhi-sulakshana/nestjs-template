import { IsEmail, IsNotEmpty, IsString, MinLength, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserType } from '../../../database/enums/user.enums';

export class EmailSignUpDto {
  @ApiProperty({ example: 'user@example.com', description: "User's email address" })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'password123', description: 'Password (min 8 characters)' })
  @IsString()
  @MinLength(8)
  password!: string;

  @ApiProperty({ example: 'John Doe', description: "User's full name (min 3 characters)" })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  name!: string;

  @ApiProperty({ enum: UserType, example: UserType.SUPER_ADMIN, description: 'User account type' })
  @IsEnum(UserType)
  userType!: UserType;
}
