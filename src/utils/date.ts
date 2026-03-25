import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek as startOfWeekFns,
  endOfWeek as endOfWeekFns,
  startOfYear,
  endOfYear,
  isWithinInterval,
  parseISO,
  addMonths,
  subMonths,
} from "date-fns";

export function formatDate(
  date: string | Date,
  formatStr: string = "MMM d, yyyy"
): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, formatStr);
}

export function formatDateShort(date: string | Date): string {
  return formatDate(date, "MMM d");
}

export function formatMonthYear(date: string | Date): string {
  return formatDate(date, "MMMM yyyy");
}

export function getMonthRange(date: Date = new Date()): {
  start: string;
  end: string;
} {
  return {
    start: format(startOfMonth(date), "yyyy-MM-dd"),
    end: format(endOfMonth(date), "yyyy-MM-dd"),
  };
}

export function getWeekRange(
  date: Date = new Date(),
  weekStartsOn: 0 | 1 = 0
): { start: string; end: string } {
  return {
    start: format(startOfWeekFns(date, { weekStartsOn }), "yyyy-MM-dd"),
    end: format(endOfWeekFns(date, { weekStartsOn }), "yyyy-MM-dd"),
  };
}

export function getYearRange(date: Date = new Date()): {
  start: string;
  end: string;
} {
  return {
    start: format(startOfYear(date), "yyyy-MM-dd"),
    end: format(endOfYear(date), "yyyy-MM-dd"),
  };
}

export function isWithinPeriod(
  dateStr: string,
  startStr: string,
  endStr: string
): boolean {
  const date = parseISO(dateStr);
  const start = parseISO(startStr);
  const end = parseISO(endStr);
  return isWithinInterval(date, { start, end });
}

export function navigateMonth(date: Date, direction: "prev" | "next"): Date {
  return direction === "next" ? addMonths(date, 1) : subMonths(date, 1);
}

export function toISODate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function todayISO(): string {
  return toISODate(new Date());
}
