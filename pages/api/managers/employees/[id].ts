import type { NextApiRequest, NextApiResponse } from 'next';
import { getDb, dbGet, dbAll } from '@/lib/db';
import { calculateRemainingDays, calculateVacationDays } from '@/lib/utils';
import { VacationRequest } from '@/lib/db';

const MAX_VACATION_DAYS = 30;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Employee ID is required' });
    }

    const employeeId = parseInt(id, 10);
    if (isNaN(employeeId)) {
      return res.status(400).json({ error: 'Invalid employee ID' });
    }

    const db = getDb();

    // Get employee information
    const employee = await dbGet(db, 'SELECT id, name, email, role FROM users WHERE id = ?', [employeeId]);

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    // Get all vacation requests for this employee
    const requests = await dbAll<VacationRequest>(
      db,
      `
      SELECT 
        id,
        author,
        status,
        resolved_by,
        request_created_at,
        vacation_start_date,
        vacation_end_date
      FROM vacation_requests
      WHERE author = ?
      ORDER BY request_created_at DESC
    `,
      [employeeId]
    );

    // Calculate statistics
    const approvedRequests = requests.filter((r) => r.status === 'approved');
    const pendingRequests = requests.filter((r) => r.status === 'pending');
    const rejectedRequests = requests.filter((r) => r.status === 'rejected');

    const usedDays = approvedRequests.reduce(
      (total, request) => total + calculateVacationDays(request.vacation_start_date, request.vacation_end_date),
      0
    );

    const remainingDays = calculateRemainingDays(approvedRequests, MAX_VACATION_DAYS);

    return res.status(200).json({
      employee,
      requests,
      statistics: {
        totalRequests: requests.length,
        approved: approvedRequests.length,
        pending: pendingRequests.length,
        rejected: rejectedRequests.length,
        usedDays,
        remainingDays,
        maxDays: MAX_VACATION_DAYS,
      },
    });
  } catch (error) {
    console.error('Error fetching employee overview:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
