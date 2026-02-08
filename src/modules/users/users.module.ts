import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { User } from '../../database/entities/user.entity';
import { UserDetails } from '../../database/entities/user-details.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserDetails])],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
