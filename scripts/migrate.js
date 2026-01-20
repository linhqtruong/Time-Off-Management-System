const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbDir = path.join(process.cwd(), 'data');
const dbPath = path.join(dbDir, 'vacation.db');

// Ensure data directory exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Only remove existing database in development mode
// In production (Docker), keep the existing database
const isDevelopment = process.env.NODE_ENV !== 'production';
if (isDevelopment && fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
}

function runMigration() {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error opening database:', err);
        return reject(err);
      }
    });

    // Enable foreign keys
    db.run('PRAGMA foreign_keys = ON', (err) => {
      if (err) {
        console.error('Error enabling foreign keys:', err);
        return reject(err);
      }

      // Create users table
      db.run(
        `
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE,
          role TEXT NOT NULL CHECK(role IN ('worker', 'manager'))
        )
      `,
        (err) => {
          if (err) {
            console.error('Error creating users table:', err);
            return reject(err);
          }

          // Create vacation_requests table
          db.run(
            `
            CREATE TABLE IF NOT EXISTS vacation_requests (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              author INTEGER NOT NULL,
              status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('approved', 'rejected', 'pending')),
              resolved_by INTEGER,
              request_created_at TEXT NOT NULL DEFAULT (datetime('now')),
              vacation_start_date TEXT NOT NULL,
              vacation_end_date TEXT NOT NULL,
              FOREIGN KEY (author) REFERENCES users(id),
              FOREIGN KEY (resolved_by) REFERENCES users(id),
              CHECK(vacation_start_date <= vacation_end_date)
            )
          `,
            (err) => {
              if (err) {
                console.error('Error creating vacation_requests table:', err);
                return reject(err);
              }

              // Create indexes - chain them sequentially
              db.run(
                `
                CREATE INDEX IF NOT EXISTS idx_vacation_requests_author ON vacation_requests(author)
              `,
                (err) => {
                  if (err) {
                    console.error('Error creating index:', err);
                    return reject(err);
                  }

                  db.run(
                    `
                    CREATE INDEX IF NOT EXISTS idx_vacation_requests_status ON vacation_requests(status)
                  `,
                    (err) => {
                      if (err) {
                        console.error('Error creating index:', err);
                        return reject(err);
                      }

                      db.run(
                        `
                        CREATE INDEX IF NOT EXISTS idx_vacation_requests_dates ON vacation_requests(vacation_start_date, vacation_end_date)
                      `,
                        (err) => {
                          if (err) {
                            console.error('Error creating index:', err);
                            return reject(err);
                          }

                          db.close((err) => {
                            if (err) {
                              console.error('Error closing database:', err);
                              return reject(err);
                            }
                            console.log('Database migration completed successfully!');
                            resolve();
                          });
                        }
                      );
                    }
                  );
                }
              );
            }
          );
        }
      );
    });
  });
}

runMigration().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
