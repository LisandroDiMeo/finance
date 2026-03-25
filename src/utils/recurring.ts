import {
  addDays,
  addWeeks,
  addMonths,
  addYears,
  parseISO,
  format,
  isBefore,
  isEqual,
} from "date-fns";
import type { RecurringFrequency } from "@/src/types";

const DATE_FORMAT = "yyyy-MM-dd";
const MAX_ITERATIONS = 366;

export function calculateNextDate(
  currentDate: string,
  frequency: RecurringFrequency
): string {
  const date = parseISO(currentDate);
  switch (frequency) {
    case "daily":
      return format(addDays(date, 1), DATE_FORMAT);
    case "weekly":
      return format(addWeeks(date, 1), DATE_FORMAT);
    case "biweekly":
      return format(addWeeks(date, 2), DATE_FORMAT);
    case "monthly":
      return format(addMonths(date, 1), DATE_FORMAT);
    case "yearly":
      return format(addYears(date, 1), DATE_FORMAT);
  }
}

export function getDueDates(
  nextDate: string,
  frequency: RecurringFrequency,
  today: string,
  endDate?: string | null
): string[] {
  const todayParsed = parseISO(today);
  const endParsed = endDate ? parseISO(endDate) : null;
  const dates: string[] = [];

  let current = nextDate;
  let iterations = 0;

  while (iterations < MAX_ITERATIONS) {
    const currentParsed = parseISO(current);

    if (isBefore(todayParsed, currentParsed)) break;
    if (endParsed && isBefore(endParsed, currentParsed)) break;

    dates.push(current);
    current = calculateNextDate(current, frequency);
    iterations++;
  }

  return dates;
}

export function getMonthlyTotal(
  amount: number,
  frequency: RecurringFrequency
): number {
  switch (frequency) {
    case "daily":
      return amount * 30;
    case "weekly":
      return amount * 4.33;
    case "biweekly":
      return amount * 2.17;
    case "monthly":
      return amount;
    case "yearly":
      return amount / 12;
  }
}

export function formatFrequency(frequency: RecurringFrequency): string {
  switch (frequency) {
    case "daily":
      return "Daily";
    case "weekly":
      return "Weekly";
    case "biweekly":
      return "Every 2 weeks";
    case "monthly":
      return "Monthly";
    case "yearly":
      return "Yearly";
  }
}
