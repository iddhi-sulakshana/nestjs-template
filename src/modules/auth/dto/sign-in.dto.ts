import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class EmailSignInDto {
  @ApiProperty({ example: 'admin@admin.com', description: "User's email address" })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'admin', description: "User's password" })
  @IsString()
  @IsNotEmpty()
  password!: string;
}
