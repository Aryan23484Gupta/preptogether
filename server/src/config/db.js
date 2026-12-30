import mongoose from 'mongoose';
import { models } from '../models/index.js';

export const DEFAULT_DB_NAME = 'study_partner';

// A typing mistake in a filter must fail, not match every document.
mongoose.set('strictQuery', 'throw');

function hasDatabaseName(uri) {
  return /^mongodb(\+srv)?:\/\/[^/]+\/[^?]+/.test(uri);
}

export async function connectDatabase(uri, { dbName } = {}) {
  if (!uri || !uri.trim()) {
    throw new Error(
      'MONGODB_URI is missing.\n' +
        'Copy server/.env.example to server/.env and put your MongoDB connection string in it.',
    );
  }
  const cleanUri = uri.trim();
  try {
    await mongoose.connect(cleanUri, {
      dbName: dbName ?? (hasDatabaseName(cleanUri) ? undefined : DEFAULT_DB_NAME),
      serverSelectionTimeoutMS: 8000,
      autoIndex: false,
    });
  } catch (error) {
    // The message is ours, so the connection string (and its password) is never printed.
    throw new Error(`Could not connect to MongoDB.\n${explain(error)}`);
  }
  // The rules of the app depend on the unique indexes, so wait for them before taking requests.
  await Promise.all(models.map((model) => model.createIndexes()));
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}

function explain(error) {
  const text = String(error?.message ?? '');
  if (error?.code === 18 || error?.code === 8000 || /auth/i.test(text)) {
    return 'The username or password in MONGODB_URI is wrong. If the password has special characters, they must be URL-encoded.';
  }
  if (/scheme|parse|URI|hostname, domain/i.test(text)) {
    return 'MONGODB_URI is not written correctly. It must start with mongodb:// or mongodb+srv://';
  }
  if (/querySrv|ENOTFOUND|EAI_AGAIN/i.test(text)) {
    return 'The address in MONGODB_URI was not found. Check the cluster name and your internet connection.';
  }
  return 'Check that MongoDB is running. For Atlas, check that your IP address is allowed under Network Access.';
}
