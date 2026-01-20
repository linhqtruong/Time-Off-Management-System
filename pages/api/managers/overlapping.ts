import type { NextApiRequest, NextApiResponse } from 'next';
import { getDb, dbAll } from '@/lib/db';
import { findOverlappingRequests } from '@/lib/utils';
import { VacationRequest } from '@/lib/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const db = getDb();

    // Get all vacation requests (approved and pending only, as per requirements)
    const requests = await dbAll<VacationRequest & { author_name: string; author_email: string }>(
      db,
      `
      SELECT 
        vr.id,
        vr.author,
        vr.status,
        vr.resolved_by,
        vr.request_created_at,
        vr.vacation_start_date,
        vr.vacation_end_date,
        u.name as author_name,
        u.email as author_email
      FROM vacation_requests vr
      INNER JOIN users u ON vr.author = u.id
      WHERE vr.status IN ('approved', 'pending')
      ORDER BY vr.vacation_start_date ASC
    `
    );

    // Find overlapping requests
    const overlaps = findOverlappingRequests(requests);

    return res.status(200).json({
      overlaps,
      totalOverlappingGroups: overlaps.length,
    });
  } catch (error) {
    console.error('Error finding overlapping requests:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
