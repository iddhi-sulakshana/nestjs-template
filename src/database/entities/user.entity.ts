import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  Index,
  Unique,
} from 'typeorm';
import { UserType, UserStatus } from '../enums/user.enums';
import { UserDetails } from './user-details.entity';

@Entity('users')
@Unique('email_user_type_unique', ['email', 'userType'])
@Index('email_idx', ['email'])
@Index('user_type_idx', ['userType'])
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email!: string | null;

  @Column({ name: 'password_hash', type: 'varchar', length: 255, nullable: true })
  passwordHash!: string | null;

  @Column({
    name: 'user_type',
    type: 'enum',
    enum: UserType,
  })
  userType!: UserType;

  @Column({
    name: 'user_status',
    type: 'enum',
    enum: UserStatus,
  })
  userStatus!: UserStatus;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @OneToOne(() => UserDetails, (details) => details.user)
  userDetails!: UserDetails;
}
