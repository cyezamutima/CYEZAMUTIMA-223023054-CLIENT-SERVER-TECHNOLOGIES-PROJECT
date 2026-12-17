import { randomUUID } from 'node:crypto';
import { userRepository } from '../repositories/user.repository';
import { hashPassword, verifyPassword } from '../utils/password';
import { signAuthToken } from '../utils/jwt';
import { toPublicUser } from '../utils/mappers';
import { ApiError } from '../utils/ApiError';
import type { PublicUser, UserRow } from '../types/domain';

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

const buildSession = (user: UserRow): { token: string; user: PublicUser } => {
  const publicUser = toPublicUser(user);
  return { token: signAuthToken(publicUser), user: publicUser };
};

export const authService = {
  async register(input: RegisterInput): Promise<{ token: string; user: PublicUser }> {
    const email = input.email.trim().toLowerCase();
    if (await userRepository.findByEmail(email)) {
      throw ApiError.conflict('An account with this email already exists.');
    }

    const user = await userRepository.create({
      id: randomUUID(),
      name: input.name.trim(),
      email,
      passwordHash: hashPassword(input.password),
    });

    return buildSession(user);
  },

  async login(input: { email: string; password: string }): Promise<{ token: string; user: PublicUser }> {
    const user = await userRepository.findByEmail(input.email.trim().toLowerCase());
    if (!user || !verifyPassword(input.password, user.password_hash)) {
      throw ApiError.unauthorized('Invalid email or password.');
    }
    return buildSession(user);
  },

  async me(userId: string): Promise<PublicUser> {
    const user = await userRepository.findById(userId);
    if (!user) throw ApiError.unauthorized('Your session is no longer valid.');
    return toPublicUser(user);
  },
};
