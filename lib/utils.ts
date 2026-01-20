import { VacationRequest } from './db';
import { differenceInDays, parseISO, isWithinInterval, parse } from 'date-fns';

/**
 * Calculate the number of vacation days in a request
 */
export function calculateVacationDays(startDate: string, endDate: string): number {
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  // Add 1 to include both start and end dates
  return differenceInDays(end, start) + 1;
}

/**
 * Check if two date ranges overlap
 */
export function dateRangesOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  const range1Start = parseISO(start1);
  const range1End = parseISO(end1);
  const range2Start = parseISO(start2);
  const range2End = parseISO(end2);

  return (
    isWithinInterval(range1Start, { start: range2Start, end: range2End }) ||
    isWithinInterval(range1End, { start: range2Start, end: range2End }) ||
    isWithinInterval(range2Start, { start: range1Start, end: range1End }) ||
    isWithinInterval(range2End, { start: range1Start, end: range1End })
  );
}

/**
 * Find overlapping vacation requests
 */
export function findOverlappingRequests(
  requests: VacationRequest[],
  excludeId?: number
): VacationRequest[][] {
  const overlaps: VacationRequest[][] = [];
  const processed = new Set<number>();

  for (let i = 0; i < requests.length; i++) {
    if (processed.has(requests[i].id) || (excludeId && requests[i].id === excludeId)) {
      continue;
    }

    const group: VacationRequest[] = [requests[i]];
    processed.add(requests[i].id);

    for (let j = i + 1; j < requests.length; j++) {
      if (processed.has(requests[j].id) || (excludeId && requests[j].id === excludeId)) {
        continue;
      }

      if (
        dateRangesOverlap(
          requests[i].vacation_start_date,
          requests[i].vacation_end_date,
          requests[j].vacation_start_date,
          requests[j].vacation_end_date
        )
      ) {
        group.push(requests[j]);
        processed.add(requests[j].id);
      }
    }

    if (group.length > 1) {
      overlaps.push(group);
    }
  }

  return overlaps;
}

/**
 * Calculate remaining vacation days for a user
 */
export function calculateRemainingDays(
  approvedRequests: VacationRequest[],
  maxDays: number = 30
): number {
  const usedDays = approvedRequests.reduce((total, request) => {
    return total + calculateVacationDays(request.vacation_start_date, request.vacation_end_date);
  }, 0);

  return Math.max(0, maxDays - usedDays);
}
