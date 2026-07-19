import mongoose from 'mongoose';

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/smart_classroom';
const CONNECT_OPTS = { serverSelectionTimeoutMS: 4000 };

/** Keeps the in-memory replica set process alive */
let mongoMemoryServer = null;

function isAtlasUri(uri) {
  return uri.startsWith('mongodb+srv://');
}

export async function connectDB() {
  const explicit = process.env.MONGODB_URI?.trim();
  const uri = explicit || DEFAULT_URI;

  if (!explicit) {
    console.warn(
      `[smart-classroom] MONGODB_URI not set; trying ${DEFAULT_URI} (set server/.env to override)`
    );
  }

  try {
    await mongoose.connect(uri, CONNECT_OPTS);
    console.log('MongoDB connected');
    return;
  } catch (err) {
    const noMemory =
      process.env.NODE_ENV === 'production' ||
      process.env.MONGODB_DISABLE_MEMORY_FALLBACK === '1';

    if (noMemory || isAtlasUri(uri)) {
      throw err;
    }

    await mongoose.disconnect().catch(() => {});

    console.warn(
      `[smart-classroom] Could not reach MongoDB at ${uri} (${err.message}).`
    );
    console.warn(
      '[smart-classroom] Starting in-memory MongoDB for local dev (data is lost when the server stops). Install MongoDB or Docker, or set MONGODB_DISABLE_MEMORY_FALLBACK=1 to fail fast.'
    );

    const { MongoMemoryServer } = await import('mongodb-memory-server');
    mongoMemoryServer = await MongoMemoryServer.create({
      instance: {
        // Windows / first binary download often exceeds the default 10s
        launchTimeout: 120_000,
      },
    });
    await mongoose.connect(mongoMemoryServer.getUri(), CONNECT_OPTS);
    console.log('MongoDB connected (in-memory)');
  }
}
