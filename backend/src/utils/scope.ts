import type { Document } from 'mongodb';
import type { PublicUser } from '../types/domain';

/**
 * A single place that defines data visibility.
 * Admins act system-wide (no owner filter); farmers are confined to their own records.
 */
export const isAdmin = (user: PublicUser): boolean => user.role === 'admin';

/** `undefined` tells a repository to skip the owner filter entirely. */
export const scopeFor = (user: PublicUser): string | undefined =>
  isAdmin(user) ? undefined : user.id;

/** Match helpers so repositories can share one code path for both scopes. */
export const ownerMatch = (ownerId?: string): Document =>
  ownerId ? { user_id: ownerId } : {};

export const idMatch = (id: string, ownerId?: string): Document =>
  ownerId ? { _id: id, user_id: ownerId } : { _id: id };
