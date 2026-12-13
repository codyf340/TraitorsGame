/**
 * Utility functions for local date formatting and parsing to prevent timezone offset bugs
 * (e.g. ISO string dates shifting months in western hemispheres).
 */

/**
 * Returns YYYY-MM-DD formatted string in local time zone.
 */
export const getLocalDateString = (d: Date = new Date()): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/**
 * Parses YYYY-MM-DD (or YYYY-MM-DDTHH:mm:ss...) into year, 0-indexed month, and day without timezone shift issues.
 */
export const parseLocalDateString = (dateStr: string): { year: number; month: number; day: number } => {
  if (!dateStr) return { year: 0, month: 0, day: 0 };
  const cleanStr = dateStr.split('T')[0];
  const parts = cleanStr.split('-');
  if (parts.length < 3) return { year: 0, month: 0, day: 0 };
  const year = parseInt(parts[0], 10) || 0;
  const month = (parseInt(parts[1], 10) || 1) - 1; // 0-indexed month
  const day = parseInt(parts[2], 10) || 0;
  return { year, month, day };
};

/**
 * Calculates the consecutive daily check-in streak based on checkInDates.
 * A streak remains active if the user checked in today OR yesterday.
 * Consecutive days are walked backwards without gaps.
 */
export const calculateConsecutiveStreak = (checkInDates: string[] = [], refDate: Date = new Date()): number => {
  if (!checkInDates || checkInDates.length === 0) return 0;

  const dateSet = new Set(
    checkInDates.map((d) => (d ? d.split('T')[0] : '')).filter(Boolean)
  );

  const todayStr = getLocalDateString(refDate);

  // Helper to subtract N days from refDate safely
  const getSubtractedDateStr = (numDays: number): string => {
    const temp = new Date(refDate);
    temp.setDate(temp.getDate() - numDays);
    return getLocalDateString(temp);
  };

  if (dateSet.has(todayStr)) {
    let count = 1;
    let daysBack = 1;
    while (dateSet.has(getSubtractedDateStr(daysBack))) {
      count++;
      daysBack++;
    }
    return count;
  } else {
    const yesterdayStr = getSubtractedDateStr(1);
    if (dateSet.has(yesterdayStr)) {
      let count = 1;
      let daysBack = 2;
      while (dateSet.has(getSubtractedDateStr(daysBack))) {
        count++;
        daysBack++;
      }
      return count;
    } else {
      return 0;
    }
  }
};
