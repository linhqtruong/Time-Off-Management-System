import type { NextApiRequest, NextApiResponse } from 'next';
import { getDb, dbGet, dbRun } from '@/lib/db';
import { VacationRequest } from '@/lib/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'PATCH') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id } = req.query;
    const { managerId, status } = req.body;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Request ID is required' });
    }

    if (!status || !['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Valid status (approved or rejected) is required' });
    }

    if (!managerId) {
      return res.status(400).json({ error: 'managerId is required' });
    }

    const requestId = parseInt(id, 10);
    if (isNaN(requestId)) {
      return res.status(400).json({ error: 'Invalid request ID' });
    }

    const db = getDb();

    // Check if request exists and is in pending status
    const existingRequest = await dbGet<VacationRequest>(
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
      [requestId]
    );

    if (!existingRequest) {
      return res.status(404).json({ error: 'Request not found' });
    }

    if (existingRequest.status !== 'pending') {
      return res.status(400).json({ error: `Request is already ${existingRequest.status}` });
    }

    // Update the request
    await dbRun(
      db,
      `
      UPDATE vacation_requests
      SET status = ?,
          resolved_by = ?
      WHERE id = ?
    `,
      [status, managerId, requestId]
    );

    // Fetch the updated request
    const updatedRequest = await dbGet<VacationRequest>(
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
      [requestId]
    );

    return res.status(200).json({ request: updatedRequest });
  } catch (error) {
    console.error('Error processing vacation request:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
