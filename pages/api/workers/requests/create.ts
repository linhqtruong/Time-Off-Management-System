import type { NextApiRequest, NextApiResponse } from 'next';
import { getDb, dbAll, dbRun, dbGet } from '@/lib/db';
import { calculateRemainingDays, calculateVacationDays } from '@/lib/utils';
import { VacationRequest } from '@/lib/db';

const MAX_VACATION_DAYS = 30;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { workerId, vacationStartDate, vacationEndDate } = req.body;

    if (!workerId || !vacationStartDate || !vacationEndDate) {
      return res.status(400).json({
        error: 'workerId, vacationStartDate, and vacationEndDate are required',
      });
    }

    // Validate dates
    const startDate = new Date(vacationStartDate);
    const endDate = new Date(vacationEndDate);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return res.status(400).json({ error: 'Invalid date format' });
    }

    if (startDate > endDate) {
      return res.status(400).json({ error: 'Start date must be before or equal to end date' });
    }

    // Check if start date is in the past
    if (startDate < new Date()) {
      return res.status(400).json({ error: 'Start date cannot be in the past' });
    }

    const db = getDb();

    // Check remaining vacation days
    const approvedRequests = await dbAll<VacationRequest>(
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
      WHERE author = ? AND status = 'approved'
    `,
      [workerId]
    );

    const remainingDays = calculateRemainingDays(approvedRequests, MAX_VACATION_DAYS);
    const requestedDays = calculateVacationDays(vacationStartDate, vacationEndDate);

    if (requestedDays > remainingDays) {
      return res.status(400).json({
        error: `Not enough remaining vacation days. Requested: ${requestedDays}, Available: ${remainingDays}`,
      });
    }

    // Create the request
    const result = await dbRun(
      db,
      `
      INSERT INTO vacation_requests (
        author,
        status,
        resolved_by,
        request_created_at,
        vacation_start_date,
        vacation_end_date
      ) VALUES (?, 'pending', NULL, datetime('now'), ?, ?)
    `,
      [workerId, vacationStartDate, vacationEndDate]
    );

    // Fetch the created request
    const newRequest = await dbGet<VacationRequest>(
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
      WHERE id = ?
    `,
      [result.lastID]
    );

    return res.status(201).json({ request: newRequest });
  } catch (error) {
    console.error('Error creating vacation request:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
