import { MongoClient, type Collection, type Db, type Document } from 'mongodb';
import { env } from '../config/env';
import { COLLECTIONS, INDEXES, type StoredDocument } from './schema';

let client: MongoClient | null = null;
let database: Db | null = null;

/** Collection handles. Populated by connectDatabase() before the server starts. */
export const collections = {
  users: null as unknown as Collection<StoredDocument>,
  farms: null as unknown as Collection<StoredDocument>,
  crops: null as unknown as Collection<StoredDocument>,
  plantings: null as unknown as Collection<StoredDocument>,
  tasks: null as unknown as Collection<StoredDocument>,
  harvests: null as unknown as Collection<StoredDocument>,
};

export const connectDatabase = async (): Promise<void> => {
  client = new MongoClient(env.mongoUri, { serverSelectionTimeoutMS: env.mongoTimeoutMs });
  await client.connect();
  database = client.db(env.mongoDb);

  collections.users = database.collection<StoredDocument>(COLLECTIONS.users);
  collections.farms = database.collection<StoredDocument>(COLLECTIONS.farms);
  collections.crops = database.collection<StoredDocument>(COLLECTIONS.crops);
  collections.plantings = database.collection<StoredDocument>(COLLECTIONS.plantings);
  collections.tasks = database.collection<StoredDocument>(COLLECTIONS.tasks);
  collections.harvests = database.collection<StoredDocument>(COLLECTIONS.harvests);

  await Promise.all(
    (Object.keys(INDEXES) as Array<keyof typeof INDEXES>).flatMap((name) =>
      INDEXES[name].map(({ key, ...options }) => collections[name].createIndex(key, options)),
    ),
  );
};

export const pingDatabase = async (): Promise<boolean> => {
  if (!database) return false;
  try {
    await database.command({ ping: 1 });
    return true;
  } catch {
    return false;
  }
};

export const closeDatabase = async (): Promise<void> => {
  if (client) await client.close();
  client = null;
  database = null;
};

/** Convert a Mongo document (_id) into the row shape used by the services. */
export const toRow = <T>(document: Document | null): T | null => {
  if (!document) return null;
  const { _id, ...rest } = document;
  return { id: _id == null ? undefined : String(_id), ...rest } as T;
};

export const toRows = <T>(documents: Document[]): T[] =>
  documents.map((document) => toRow<T>(document) as T);
