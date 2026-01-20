const bcrypt = require('bcryptjs');
const { runQuery, getOne, getAll } = require('../database/db');

class User {
  static async create(userData) {
    const { email, password, firstName, lastName, role = 'employee' } = userData;
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const sql = `
      INSERT INTO users (email, password, firstName, lastName, role)
      VALUES (?, ?, ?, ?, ?)
    `;
    
    const result = await runQuery(sql, [email, hashedPassword, firstName, lastName, role]);
    return result.id;
  }

  static async findByEmail(email) {
    const sql = 'SELECT * FROM users WHERE email = ?';
    return await getOne(sql, [email]);
  }

  static async findById(id) {
    const sql = 'SELECT id, email, firstName, lastName, role, annualLeaveDays, sickLeaveDays, createdAt FROM users WHERE id = ?';
    return await getOne(sql, [id]);
  }

  static async getAll() {
    const sql = 'SELECT id, email, firstName, lastName, role, annualLeaveDays, sickLeaveDays, createdAt FROM users';
    return await getAll(sql);
  }

  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  static async updateLeaveBalance(userId, leaveType, days) {
    const field = leaveType === 'annual' ? 'annualLeaveDays' : 'sickLeaveDays';
    const sql = `UPDATE users SET ${field} = ${field} - ? WHERE id = ?`;
    await runQuery(sql, [days, userId]);
  }

  static async getLeaveBalance(userId) {
    const user = await this.findById(userId);
    return {
      annualLeaveDays: user.annualLeaveDays,
      sickLeaveDays: user.sickLeaveDays
    };
  }
}

module.exports = User;
