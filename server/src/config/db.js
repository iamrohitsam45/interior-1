import mongoose from "mongoose";

const MAX_RETRIES = 8;
const RETRY_BASE_DELAY_MS = 2000; // doubles each retry, capped below

mongoose.set("strictQuery", true);

/**
 * Connects to MongoDB with retry + exponential backoff, and keeps
 * listening for connection-level events so the process doesn't die
 * silently on a dropped connection. Mongoose's driver auto-reconnects
 * on transient network blips; this wrapper only handles the *initial*
 * connect being flaky (e.g. DB container still starting up).
 */
export async function connectDB(uri, attempt = 1) {
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 10,
      autoIndex: process.env.NODE_ENV !== "production",
    });
    console.log(`[db] connected -> ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (err) {
    if (attempt >= MAX_RETRIES) {
      console.error(`[db] failed to connect after ${MAX_RETRIES} attempts:`, err.message);
      throw err;
    }
    const delay = Math.min(RETRY_BASE_DELAY_MS * 2 ** (attempt - 1), 30000);
    console.warn(`[db] connect attempt ${attempt} failed (${err.message}). Retrying in ${delay / 1000}s...`);
    await new Promise((resolve) => setTimeout(resolve, delay));
    return connectDB(uri, attempt + 1);
  }
}

export function registerConnectionEvents() {
  const conn = mongoose.connection;

  conn.on("error", (err) => {
    console.error("[db] connection error:", err.message);
  });

  conn.on("disconnected", () => {
    console.warn("[db] disconnected — mongoose will attempt to reconnect automatically");
  });

  conn.on("reconnected", () => {
    console.log("[db] reconnected");
  });
}

export async function disconnectDB() {
  await mongoose.disconnect();
  console.log("[db] connection closed");
}

export default mongoose;
