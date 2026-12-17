import type { IndexDescription } from 'mongodb';

/** Stored documents use the same UUID string IDs the public API already returns. */
export interface StoredDocument {
  _id: string;
  [field: string]: unknown;
}

/**
 * Mongo collection names and indexes. Kept separate from the connection code
 * so the data shape is documented in one place (the old SQL schema equivalent).
 */
export const COLLECTIONS = {
  users: 'users',
  farms: 'farms',
  crops: 'crops',
  plantings: 'plantings',
  tasks: 'tasks',
  harvests: 'harvests',
} as const;

export const INDEXES: Record<keyof typeof COLLECTIONS, IndexDescription[]> = {
  users: [{ key: { email: 1 }, unique: true }],
  farms: [{ key: { user_id: 1 } }],
  crops: [
    { key: { name: 1 }, unique: true },
    { key: { category: 1 } },
    { key: { season: 1 } },
  ],
  plantings: [
    { key: { user_id: 1 } },
    { key: { farm_id: 1 } },
    { key: { crop_id: 1 } },
    { key: { expected_harvest_date: 1 } },
    { key: { planting_date: 1 } },
  ],
  tasks: [
    { key: { user_id: 1, status: 1, due_date: 1 } },
    { key: { planting_id: 1 } },
  ],
  harvests: [
    { key: { user_id: 1, harvest_date: 1 } },
    { key: { planting_id: 1 } },
  ],
};
