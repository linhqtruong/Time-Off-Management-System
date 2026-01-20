const { runQuery, getOne, getAll } = require('../database/db');

class TimeOffRequest {
  static async create(requestData) {
    const { userId, leaveType, startDate, endDate, days, reason } = requestData;
    
    const sql = `
      INSERT INTO time_off_requests (userId, leaveType, startDate, endDate, days, reason)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    const result = await runQuery(sql, [userId, leaveType, startDate, endDate, days, reason]);
    return result.id;
  }

  static async findById(id) {
    const sql = `
      SELECT tor.*, 
             u.firstName || ' ' || u.lastName as employeeName,
             u.email as employeeEmail,
             r.firstName || ' ' || r.lastName as reviewerName
      FROM time_off_requests tor
      JOIN users u ON tor.userId = u.id
      LEFT JOIN users r ON tor.reviewedBy = r.id
      WHERE tor.id = ?
    `;
    return await getOne(sql, [id]);
  }

  static async getByUserId(userId) {
    const sql = `
      SELECT tor.*, 
             r.firstName || ' ' || r.lastName as reviewerName
      FROM time_off_requests tor
      LEFT JOIN users r ON tor.reviewedBy = r.id
      WHERE tor.userId = ?
      ORDER BY tor.createdAt DESC
    `;
    return await getAll(sql, [userId]);
  }

  static async getAll() {
    const sql = `
      SELECT tor.*, 
             u.firstName || ' ' || u.lastName as employeeName,
             u.email as employeeEmail,
             r.firstName || ' ' || r.lastName as reviewerName
      FROM time_off_requests tor
      JOIN users u ON tor.userId = u.id
      LEFT JOIN users r ON tor.reviewedBy = r.id
      ORDER BY tor.createdAt DESC
    `;
    return await getAll(sql);
  }

  static async getPending() {
    const sql = `
      SELECT tor.*, 
             u.firstName || ' ' || u.lastName as employeeName,
             u.email as employeeEmail
      FROM time_off_requests tor
      JOIN users u ON tor.userId = u.id
      WHERE tor.status = 'pending'
      ORDER BY tor.createdAt ASC
    `;
    return await getAll(sql);
  }

  static async updateStatus(id, status, reviewedBy, reviewComment = null) {
    const sql = `
      UPDATE time_off_requests 
      SET status = ?, reviewedBy = ?, reviewedAt = CURRENT_TIMESTAMP, reviewComment = ?
      WHERE id = ?
    `;
    await runQuery(sql, [status, reviewedBy, reviewComment, id]);
  }

  static async getStats(userId = null) {
    let sql = `
      SELECT 
        status,
        COUNT(*) as count
      FROM time_off_requests
    `;
    
    const params = [];
    if (userId) {
      sql += ' WHERE userId = ?';
      params.push(userId);
    }
    
    sql += ' GROUP BY status';
    
    return await getAll(sql, params);
  }
}

module.exports = TimeOffRequest;
