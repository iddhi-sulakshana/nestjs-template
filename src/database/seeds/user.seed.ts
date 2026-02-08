import { DataSource } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserDetails } from '../entities/user-details.entity';
import { UserType, UserStatus, Gender } from '../enums/user.enums';
import * as argon2 from 'argon2';

export async function seedUsers(dataSource: DataSource): Promise<void> {
  const userRepository = dataSource.getRepository(User);
  const userDetailsRepository = dataSource.getRepository(UserDetails);

  const existingAdmin = await userRepository.findOne({
    where: { email: 'admin@admin.com' },
  });

  if (existingAdmin) {
    console.log('Admin user already exists, skipping seed.');
    return;
  }

  const hashedPassword = await argon2.hash('admin');

  const user = userRepository.create({
    email: 'admin@admin.com',
    passwordHash: hashedPassword,
    userType: UserType.SUPER_ADMIN,
    userStatus: UserStatus.ACTIVE,
  });

  const savedUser = await userRepository.save(user);

  const userDetails = userDetailsRepository.create({
    userId: savedUser.id,
    firstName: 'Admin',
    lastName: 'Admin',
    gender: Gender.MALE,
  });

  await userDetailsRepository.save(userDetails);

  console.log('Admin user seeded successfully.');
}
