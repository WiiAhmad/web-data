import { db } from "./drizzle";

export async function testDbConnection(): Promise<void> {
    const res = await db.execute("SELECT NOW() AS now");
    console.log("Connected to DB. Server time:", res.rows[0].now);
    if (!res.rows[0].now) {
        throw new Error("Failed to retrieve time from database.");
    }
}

if (require.main === module) {
  testDbConnection()
    .then(() => {
      console.log("DB connection test completed successfully.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("DB connection test failed:", err.message || err);
      process.exit(1);
    });
}
