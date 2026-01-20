import type { NextApiRequest, NextApiResponse } from 'next';
import { getDb, dbAll } from '@/lib/db';
import { calculateRemainingDays } from '@/lib/utils';
import { VacationRequest } from '@/lib/db';

const MAX_VACATION_DAYS = 30;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { workerId } = req.query;

    if (!workerId || typeof workerId !== 'string') {
      return res.status(400).json({ error: 'workerId is required' });
    }

    const workerIdNum = parseInt(workerId, 10);
    if (isNaN(workerIdNum)) {
      return res.status(400).json({ error: 'Invalid workerId' });
    }

    const db = getDb();

    // Get all approved requests for this worker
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
      [workerIdNum]
    );

    const remainingDays = calculateRemainingDays(approvedRequests, MAX_VACATION_DAYS);

    return res.status(200).json({ remainingDays, maxDays: MAX_VACATION_DAYS });
  } catch (error) {
    console.error('Error calculating remaining days:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
