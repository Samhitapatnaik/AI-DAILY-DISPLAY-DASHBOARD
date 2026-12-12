import mongoose from "mongoose";

const mongodb_url = process.env.MONGODB_URL;

if (!mongodb_url) {
  throw new Error("Please define MongoDb_URL in .env.local");
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

let cached: MongooseCache = global.mongooseCache || { conn: null, promise: null };

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(mongodb_url as string)
      .then((mongooseInstance) => {
        console.log("MongoDb connected");
        return mongooseInstance;
      })
      .catch((error) => {
        cached.promise = null;
        console.log("MongoDb connection failed", error);
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}
