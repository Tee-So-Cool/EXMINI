import fs from "fs";
import path from "path";
import sqlite3 from "sqlite3";
import { PackageFilters, PackageRecord } from "./types";

const dataDirectory = path.join(process.cwd(), "data");
const databasePath = path.join(dataDirectory, "app.db");

fs.mkdirSync(dataDirectory, { recursive: true });

const sqlite = sqlite3.verbose();
const db = new sqlite.Database(databasePath);

function run(
  sql: string,
  params: Array<string | number | null> = [],
): Promise<{ lastID: number; changes: number }> {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function onRun(error) {
      if (error) {
        reject(error);
        return;
      }

      resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function get<T>(
  sql: string,
  params: Array<string | number | null> = [],
): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (error, row) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(row as T | undefined);
    });
  });
}

function all<T>(
  sql: string,
  params: Array<string | number | null> = [],
): Promise<T[]> {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (error, rows) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(rows as T[]);
    });
  });
}

export async function initializeDatabase(): Promise<void> {
  await run(`
    CREATE TABLE IF NOT EXISTS package (
      package_id INTEGER PRIMARY KEY AUTOINCREMENT,
      package_name TEXT NOT NULL,
      amount INTEGER NOT NULL,
      create_date TEXT NOT NULL
    )
  `);
}

export async function getPackages(
  filters: PackageFilters,
): Promise<PackageRecord[]> {
  const conditions: string[] = [];
  const params: Array<string | number> = [];

  if (filters.packageName) {
    conditions.push("package_name LIKE ?");
    params.push(`%${filters.packageName}%`);
  }

  if (typeof filters.amount === "number" && !Number.isNaN(filters.amount)) {
    conditions.push("amount = ?");
    params.push(filters.amount);
  }

  if (filters.createDate) {
    conditions.push("date(create_date) = date(?)");
    params.push(filters.createDate);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  return all<PackageRecord>(
    `
      SELECT package_id, package_name, amount, create_date
      FROM package
      ${whereClause}
      ORDER BY datetime(create_date) DESC, package_id DESC
    `,
    params,
  );
}

export async function getPackageById(
  packageId: number,
): Promise<PackageRecord | undefined> {
  return get<PackageRecord>(
    `
      SELECT package_id, package_name, amount, create_date
      FROM package
      WHERE package_id = ?
    `,
    [packageId],
  );
}

export async function createPackage(
  input: Omit<PackageRecord, "package_id">,
): Promise<number> {
  const result = await run(
    `
      INSERT INTO package (package_name, amount, create_date)
      VALUES (?, ?, ?)
    `,
    [input.package_name, input.amount, input.create_date],
  );

  return result.lastID;
}

export async function updatePackage(
  packageId: number,
  input: Omit<PackageRecord, "package_id">,
): Promise<void> {
  await run(
    `
      UPDATE package
      SET package_name = ?, amount = ?, create_date = ?
      WHERE package_id = ?
    `,
    [input.package_name, input.amount, input.create_date, packageId],
  );
}

export async function deletePackage(packageId: number): Promise<void> {
  await run("DELETE FROM package WHERE package_id = ?", [packageId]);
}
