import {
  calculateVacationDays,
  dateRangesOverlap,
  findOverlappingRequests,
  calculateRemainingDays,
} from '@/lib/utils';
import { VacationRequest } from '@/lib/db';

describe('calculateVacationDays', () => {
  it('should calculate days correctly for a single day request', () => {
    const startDate = '2024-12-01T00:00:00.000Z';
    const endDate = '2024-12-01T00:00:00.000Z';
    expect(calculateVacationDays(startDate, endDate)).toBe(1);
  });

  it('should calculate days correctly for a multi-day request', () => {
    const startDate = '2024-12-01T00:00:00.000Z';
    const endDate = '2024-12-05T00:00:00.000Z';
    expect(calculateVacationDays(startDate, endDate)).toBe(5);
  });

  it('should calculate days correctly for a week-long request', () => {
    const startDate = '2024-12-01T00:00:00.000Z';
    const endDate = '2024-12-07T00:00:00.000Z';
    expect(calculateVacationDays(startDate, endDate)).toBe(7);
  });
});

describe('dateRangesOverlap', () => {
  it('should detect overlapping dates', () => {
    const start1 = '2024-12-01T00:00:00.000Z';
    const end1 = '2024-12-05T00:00:00.000Z';
    const start2 = '2024-12-03T00:00:00.000Z';
    const end2 = '2024-12-08T00:00:00.000Z';

    expect(dateRangesOverlap(start1, end1, start2, end2)).toBe(true);
  });

  it('should detect non-overlapping dates', () => {
    const start1 = '2024-12-01T00:00:00.000Z';
    const end1 = '2024-12-05T00:00:00.000Z';
    const start2 = '2024-12-10T00:00:00.000Z';
    const end2 = '2024-12-15T00:00:00.000Z';

    expect(dateRangesOverlap(start1, end1, start2, end2)).toBe(false);
  });

  it('should detect adjacent dates as overlapping (same end/start)', () => {
    const start1 = '2024-12-01T00:00:00.000Z';
    const end1 = '2024-12-05T00:00:00.000Z';
    const start2 = '2024-12-05T00:00:00.000Z';
    const end2 = '2024-12-10T00:00:00.000Z';

    expect(dateRangesOverlap(start1, end1, start2, end2)).toBe(true);
  });

  it('should detect when one range is completely within another', () => {
    const start1 = '2024-12-01T00:00:00.000Z';
    const end1 = '2024-12-10T00:00:00.000Z';
    const start2 = '2024-12-03T00:00:00.000Z';
    const end2 = '2024-12-05T00:00:00.000Z';

    expect(dateRangesOverlap(start1, end1, start2, end2)).toBe(true);
  });
});

describe('findOverlappingRequests', () => {
  it('should find overlapping requests', () => {
    const requests: VacationRequest[] = [
      {
        id: 1,
        author: 1,
        status: 'pending',
        resolved_by: null,
        request_created_at: '2024-12-01T00:00:00.000Z',
        vacation_start_date: '2024-12-01T00:00:00.000Z',
        vacation_end_date: '2024-12-05T00:00:00.000Z',
      },
      {
        id: 2,
        author: 2,
        status: 'pending',
        resolved_by: null,
        request_created_at: '2024-12-01T00:00:00.000Z',
        vacation_start_date: '2024-12-03T00:00:00.000Z',
        vacation_end_date: '2024-12-08T00:00:00.000Z',
      },
      {
        id: 3,
        author: 3,
        status: 'approved',
        resolved_by: 1,
        request_created_at: '2024-12-01T00:00:00.000Z',
        vacation_start_date: '2024-12-20T00:00:00.000Z',
        vacation_end_date: '2024-12-25T00:00:00.000Z',
      },
    ];

    const overlaps = findOverlappingRequests(requests);
    expect(overlaps.length).toBe(1);
    expect(overlaps[0].length).toBe(2);
    expect(overlaps[0].map((r) => r.id)).toEqual([1, 2]);
  });

  it('should return empty array when no overlaps exist', () => {
    const requests: VacationRequest[] = [
      {
        id: 1,
        author: 1,
        status: 'pending',
        resolved_by: null,
        request_created_at: '2024-12-01T00:00:00.000Z',
        vacation_start_date: '2024-12-01T00:00:00.000Z',
        vacation_end_date: '2024-12-05T00:00:00.000Z',
      },
      {
        id: 2,
        author: 2,
        status: 'pending',
        resolved_by: null,
        request_created_at: '2024-12-01T00:00:00.000Z',
        vacation_start_date: '2024-12-10T00:00:00.000Z',
        vacation_end_date: '2024-12-15T00:00:00.000Z',
      },
    ];

    const overlaps = findOverlappingRequests(requests);
    expect(overlaps.length).toBe(0);
  });

  it('should exclude specified request ID', () => {
    const requests: VacationRequest[] = [
      {
        id: 1,
        author: 1,
        status: 'pending',
        resolved_by: null,
        request_created_at: '2024-12-01T00:00:00.000Z',
        vacation_start_date: '2024-12-01T00:00:00.000Z',
        vacation_end_date: '2024-12-05T00:00:00.000Z',
      },
      {
        id: 2,
        author: 2,
        status: 'pending',
        resolved_by: null,
        request_created_at: '2024-12-01T00:00:00.000Z',
        vacation_start_date: '2024-12-03T00:00:00.000Z',
        vacation_end_date: '2024-12-08T00:00:00.000Z',
      },
    ];

    const overlaps = findOverlappingRequests(requests, 1);
    expect(overlaps.length).toBe(0);
  });
});

describe('calculateRemainingDays', () => {
  it('should calculate remaining days correctly', () => {
    const approvedRequests: VacationRequest[] = [
      {
        id: 1,
        author: 1,
        status: 'approved',
        resolved_by: 1,
        request_created_at: '2024-12-01T00:00:00.000Z',
        vacation_start_date: '2024-12-01T00:00:00.000Z',
        vacation_end_date: '2024-12-05T00:00:00.000Z', // 5 days
      },
      {
        id: 2,
        author: 1,
        status: 'approved',
        resolved_by: 1,
        request_created_at: '2024-12-01T00:00:00.000Z',
        vacation_start_date: '2024-12-10T00:00:00.000Z',
        vacation_end_date: '2024-12-12T00:00:00.000Z', // 3 days
      },
    ];

    const remaining = calculateRemainingDays(approvedRequests, 30);
    expect(remaining).toBe(22); // 30 - 5 - 3 = 22
  });

  it('should return max days when no requests exist', () => {
    const remaining = calculateRemainingDays([], 30);
    expect(remaining).toBe(30);
  });

  it('should not return negative values', () => {
    const approvedRequests: VacationRequest[] = [
      {
        id: 1,
        author: 1,
        status: 'approved',
        resolved_by: 1,
        request_created_at: '2024-12-01T00:00:00.000Z',
        vacation_start_date: '2024-12-01T00:00:00.000Z',
        vacation_end_date: '2025-01-05T00:00:00.000Z', // 35 days (exceeds limit)
      },
    ];

    const remaining = calculateRemainingDays(approvedRequests, 30);
    expect(remaining).toBe(0); // Should not be negative
  });
});
