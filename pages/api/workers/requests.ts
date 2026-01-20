import type { NextApiRequest, NextApiResponse } from 'next';
import { getDb, dbAll } from '@/lib/db';
import { VacationRequest } from '@/lib/db';

type FilterStatus = 'approved' | 'pending' | 'rejected' | 'all';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { workerId, status } = req.query;

    if (!workerId || typeof workerId !== 'string') {
      return res.status(400).json({ error: 'workerId is required' });
    }

    const workerIdNum = parseInt(workerId, 10);
    if (isNaN(workerIdNum)) {
      return res.status(400).json({ error: 'Invalid workerId' });
    }

    const filterStatus = (status as FilterStatus) || 'all';

    const db = getDb();

    let query = `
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
    `;

    const params: any[] = [workerIdNum];

    if (filterStatus !== 'all') {
      query += ' AND status = ?';
      params.push(filterStatus);
    }

    query += ' ORDER BY request_created_at DESC';

    const requests = await dbAll<VacationRequest>(db, query, params);

    return res.status(200).json({ requests });
  } catch (error) {
    console.error('Error fetching worker requests:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
