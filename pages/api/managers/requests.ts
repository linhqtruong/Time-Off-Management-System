import type { NextApiRequest, NextApiResponse } from 'next';
import { getDb, dbAll } from '@/lib/db';
import { VacationRequest } from '@/lib/db';

type FilterStatus = 'approved' | 'pending' | 'all';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { status } = req.query;

    const filterStatus = (status as FilterStatus) || 'all';

    const db = getDb();

    let query = `
      SELECT 
        vr.id,
        vr.author,
        vr.status,
        vr.resolved_by,
        vr.request_created_at,
        vr.vacation_start_date,
        vr.vacation_end_date,
        u.name as author_name,
        u.email as author_email,
        m.name as resolved_by_name
      FROM vacation_requests vr
      INNER JOIN users u ON vr.author = u.id
      LEFT JOIN users m ON vr.resolved_by = m.id
    `;

    const params: any[] = [];

    if (filterStatus !== 'all') {
      query += ' WHERE vr.status = ?';
      params.push(filterStatus);
    }

    query += ' ORDER BY vr.request_created_at DESC';

    const requests = await dbAll(db, query, params);

    return res.status(200).json({ requests });
  } catch (error) {
    console.error('Error fetching manager requests:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
