import mysql from "mysql2/promise";

// Connection to the MySQL database. The values come from .env.local
export const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // Needed for the first login after MySQL restarts. Only allowed on our own computer.
  allowPublicKeyRetrieval: ["localhost", "127.0.0.1"].includes(process.env.DB_HOST),
  dateStrings: true, // give dates as "2026-12-25" text
});

// Run one SQL query and return its result.
// Every ? in the SQL is replaced by a value from the list.
export async function query(sql: string, values: any[] = []): Promise<any> {
  const [result] = await db.query(sql, values);
  return result;
}
