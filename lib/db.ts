import sqlite3 from 'sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'data', 'vacation.db');

// Initialize database connection
let db: sqlite3.Database | null = null;

export function getDb(): sqlite3.Database {
  if (!db) {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error opening database:', err);
      }
    });
  }
  return db;
}

export function closeDb(): void {
  if (db) {
    db.close((err) => {
      if (err) {
        console.error('Error closing database:', err);
      }
      db = null;
    });
  }
}

// Promisify database methods for easier async/await usage
export const dbRun = (db: sqlite3.Database, sql: string, params?: any[]): Promise<{ lastID: number; changes: number }> => {
  return new Promise((resolve, reject) => {
    db.run(sql, params || [], function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

export const dbGet = <T = any>(db: sqlite3.Database, sql: string, params?: any[]): Promise<T | undefined> => {
  return new Promise((resolve, reject) => {
    db.get(sql, params || [], (err, row) => {
      if (err) reject(err);
      else resolve(row as T);
    });
  });
};

export const dbAll = <T = any>(db: sqlite3.Database, sql: string, params?: any[]): Promise<T[]> => {
  return new Promise((resolve, reject) => {
    db.all(sql, params || [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows as T[]);
    });
  });
};

// Types
export interface VacationRequest {
  id: number;
  author: number;
  status: 'approved' | 'rejected' | 'pending';
  resolved_by: number | null;
  request_created_at: string;
  vacation_start_date: string;
  vacation_end_date: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'worker' | 'manager';
}
