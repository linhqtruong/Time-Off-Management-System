const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(process.cwd(), 'data', 'vacation.db');

function seedDatabase() {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error opening database:', err);
        return reject(err);
      }
    });

    // First, check if database already has data
    db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
      if (err) {
        console.error('Error checking users:', err);
        return reject(err);
      }

      const userCount = row.count;

      // If users already exist, skip seeding
      if (userCount > 0) {
        console.log(`Database already has ${userCount} users. Skipping seed.`);
        db.close((err) => {
          if (err) {
            console.error('Error closing database:', err);
            return reject(err);
          }
          resolve();
        });
        return;
      }

      // Database is empty, proceed with seeding
      const userIds = [];
      let userIndex = 0;

      const users = [
        ['John Doe', 'john.doe@safestreets.com', 'worker'],
        ['Jane Smith', 'jane.smith@safestreets.com', 'worker'],
        ['Bob Johnson', 'bob.johnson@safestreets.com', 'worker'],
        ['Alice Williams', 'alice.williams@safestreets.com', 'manager'],
        ['Charlie Brown', 'charlie.brown@safestreets.com', 'manager'],
      ];

      function insertNextUser() {
        if (userIndex >= users.length) {
          // All users inserted, now insert requests
          insertRequests();
          return;
        }

        const [name, email, role] = users[userIndex];
        // Use INSERT OR IGNORE to prevent duplicate errors
        db.run(
          'INSERT OR IGNORE INTO users (name, email, role) VALUES (?, ?, ?)',
          [name, email, role],
          function (err) {
            if (err) {
              console.error('Error inserting user:', err);
              return reject(err);
            }
            // Only add to userIds if a new row was inserted (lastID > 0)
            if (this.lastID > 0) {
              userIds.push(this.lastID);
            } else {
              // User already exists, get their ID
              db.get('SELECT id FROM users WHERE email = ?', [email], (err, userRow) => {
                if (err) {
                  console.error('Error getting user ID:', err);
                  return reject(err);
                }
                if (userRow) {
                  userIds.push(userRow.id);
                }
                userIndex++;
                insertNextUser();
              });
              return;
            }
            userIndex++;
            insertNextUser();
          }
        );
      }

      function insertRequests() {
        // Check if requests already exist
        db.get('SELECT COUNT(*) as count FROM vacation_requests', (err, row) => {
          if (err) {
            console.error('Error checking requests:', err);
            return reject(err);
          }

          const requestCount = row.count;
          if (requestCount > 0) {
            console.log(`Database already has ${requestCount} vacation requests. Skipping request seeding.`);
            db.close((err) => {
              if (err) {
                console.error('Error closing database:', err);
                return reject(err);
              }
              console.log('Database seeded successfully!');
              console.log('Sample data:');
              console.log(`- ${users.length} users ready`);
              resolve();
            });
            return;
          }

          // Insert requests only if database is empty
          const now = new Date().toISOString();

          const requests = [
            [userIds[0], 'pending', null, now, '2024-12-01T00:00:00.000Z', '2024-12-05T00:00:00.000Z'],
            [userIds[1], 'pending', null, now, '2024-12-10T00:00:00.000Z', '2024-12-15T00:00:00.000Z'],
            [userIds[0], 'approved', userIds[3], now, '2024-11-15T00:00:00.000Z', '2024-11-18T00:00:00.000Z'],
            [userIds[2], 'approved', userIds[3], now, '2024-12-20T00:00:00.000Z', '2024-12-22T00:00:00.000Z'],
            [userIds[1], 'rejected', userIds[4], now, '2024-11-20T00:00:00.000Z', '2024-11-25T00:00:00.000Z'],
            [userIds[0], 'pending', null, now, '2024-12-25T00:00:00.000Z', '2024-12-27T00:00:00.000Z'],
            [userIds[1], 'pending', null, now, '2024-12-26T00:00:00.000Z', '2024-12-28T00:00:00.000Z'],
          ];

          let requestIndex = 0;

          function insertNextRequest() {
            if (requestIndex >= requests.length) {
              db.close((err) => {
                if (err) {
                  console.error('Error closing database:', err);
                  return reject(err);
                }
                console.log('Database seeded successfully!');
                console.log('Sample data:');
                console.log(`- ${users.length} users created`);
                console.log('- 7 vacation requests created');
                resolve();
              });
              return;
            }

            const [author, status, resolved_by, request_created_at, vacation_start_date, vacation_end_date] =
              requests[requestIndex];

            // Use INSERT OR IGNORE for requests too
            db.run(
              'INSERT OR IGNORE INTO vacation_requests (author, status, resolved_by, request_created_at, vacation_start_date, vacation_end_date) VALUES (?, ?, ?, ?, ?, ?)',
              [author, status, resolved_by, request_created_at, vacation_start_date, vacation_end_date],
              function (err) {
                if (err) {
                  console.error('Error inserting request:', err);
                  return reject(err);
                }
                requestIndex++;
                insertNextRequest();
              }
            );
          }

          insertNextRequest();
        });
      }

      insertNextUser();
    });
  });
}

seedDatabase().catch((err) => {
  console.error('Seeding failed:', err);
  // Don't exit with error code - allow server to start even if seed fails
  // This is important for production where data may already exist
  process.exit(0);
});
