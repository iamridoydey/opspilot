import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

config({ path: ".env.local" });
config();

function splitSqlStatements(sqlText: string) {
  return sqlText
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is missing. Add it to .env.local or your shell environment.");
  }

  const sql = neon(databaseUrl);
  const migration = await readFile(join(process.cwd(), "migrations", "001_initial_schema.sql"), "utf8");

  for (const statement of splitSqlStatements(migration)) {
    // neon's sql tag expects a TemplateStringsArray; cast to any to allow
    // executing dynamic SQL statements from the migration file.
    await (sql as any)(statement);
  }

  console.log("OpsPilot database schema is ready.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
