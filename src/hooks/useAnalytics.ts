import { useState, useEffect, useMemo, useCallback } from "react";
import { useSQLiteContext } from "expo-sqlite";
import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfQuarter,
  endOfQuarter,
  startOfYear,
  endOfYear,
  addWeeks,
  subWeeks,
  addMonths,
  subMonths,
  addQuarters,
  subQuarters,
  addYears,
  subYears,
} from "date-fns";
import type { AnalyticsData } from "@/src/db/repositories/analyticsRepo";
import * as analyticsRepo from "@/src/db/repositories/analyticsRepo";

export type AnalyticsPeriod = "week" | "month" | "quarter" | "year";

function getDateRange(period: AnalyticsPeriod, ref: Date) {
  const fmt = (d: Date) => format(d, "yyyy-MM-dd");
  switch (period) {
    case "week":
      return { start: fmt(startOfWeek(ref)), end: fmt(endOfWeek(ref)) };
    case "month":
      return { start: fmt(startOfMonth(ref)), end: fmt(endOfMonth(ref)) };
    case "quarter":
      return { start: fmt(startOfQuarter(ref)), end: fmt(endOfQuarter(ref)) };
    case "year":
      return { start: fmt(startOfYear(ref)), end: fmt(endOfYear(ref)) };
  }
}

function getPreviousRef(period: AnalyticsPeriod, ref: Date): Date {
  switch (period) {
    case "week":
      return subWeeks(ref, 1);
    case "month":
      return subMonths(ref, 1);
    case "quarter":
      return subQuarters(ref, 1);
    case "year":
      return subYears(ref, 1);
  }
}

function navigateRef(period: AnalyticsPeriod, ref: Date, dir: "prev" | "next"): Date {
  const fn = dir === "next"
    ? { week: addWeeks, month: addMonths, quarter: addQuarters, year: addYears }
    : { week: subWeeks, month: subMonths, quarter: subQuarters, year: subYears };
  return fn[period](ref, 1);
}

function getPeriodLabel(period: AnalyticsPeriod, ref: Date): string {
  switch (period) {
    case "week": {
      const s = startOfWeek(ref);
      const e = endOfWeek(ref);
      return `${format(s, "MMM d")} - ${format(e, "MMM d, yyyy")}`;
    }
    case "month":
      return format(ref, "MMMM yyyy");
    case "quarter": {
      const q = Math.floor(ref.getMonth() / 3) + 1;
      return `Q${q} ${format(ref, "yyyy")}`;
    }
    case "year":
      return format(ref, "yyyy");
  }
}

export function useAnalytics() {
  const db = useSQLiteContext();
  const [period, setPeriod] = useState<AnalyticsPeriod>("month");
  const [referenceDate, setReferenceDate] = useState(new Date());
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const currentRange = useMemo(() => getDateRange(period, referenceDate), [period, referenceDate]);
  const previousRef = useMemo(() => getPreviousRef(period, referenceDate), [period, referenceDate]);
  const previousRange = useMemo(() => getDateRange(period, previousRef), [period, previousRef]);
  const periodLabel = useMemo(() => getPeriodLabel(period, referenceDate), [period, referenceDate]);

  // Trend range: for month/week show last 6 periods, for quarter/year show all within year
  const trendRange = useMemo(() => {
    const fmt = (d: Date) => format(d, "yyyy-MM-dd");
    switch (period) {
      case "week":
        return { start: fmt(startOfWeek(subWeeks(referenceDate, 5))), end: currentRange.end };
      case "month":
        return { start: fmt(startOfMonth(subMonths(referenceDate, 5))), end: currentRange.end };
      case "quarter":
        return { start: fmt(startOfYear(referenceDate)), end: currentRange.end };
      case "year":
        return { start: fmt(startOfYear(subYears(referenceDate, 2))), end: currentRange.end };
    }
  }, [period, referenceDate, currentRange.end]);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      setIsLoading(true);
      try {
        const [summary, categorySpending, trend, cashFlow, topMerchants, comparison, averageSpending] =
          await Promise.all([
            analyticsRepo.getSummary(db, currentRange.start, currentRange.end),
            analyticsRepo.getSpendingByCategory(db, currentRange.start, currentRange.end),
            analyticsRepo.getIncomeExpenseTrend(db, trendRange.start, trendRange.end),
            analyticsRepo.getCashFlow(db, trendRange.start, trendRange.end),
            analyticsRepo.getTopMerchants(db, currentRange.start, currentRange.end),
            analyticsRepo.getMonthlyComparison(
              db,
              currentRange.start,
              currentRange.end,
              previousRange.start,
              previousRange.end
            ),
            analyticsRepo.getAverageSpending(db, currentRange.start, currentRange.end),
          ]);

        if (!cancelled) {
          setData({ summary, categorySpending, trend, cashFlow, topMerchants, comparison, averageSpending });
        }
      } catch (e) {
        console.error("Analytics fetch error:", e);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchData();
    return () => { cancelled = true; };
  }, [db, currentRange.start, currentRange.end, trendRange.start, trendRange.end, previousRange.start, previousRange.end]);

  const navigatePeriod = useCallback(
    (dir: "prev" | "next") => {
      setReferenceDate((prev) => navigateRef(period, prev, dir));
    },
    [period]
  );

  const changePeriod = useCallback((newPeriod: AnalyticsPeriod) => {
    setPeriod(newPeriod);
    setReferenceDate(new Date());
  }, []);

  return {
    data,
    isLoading,
    period,
    setPeriod: changePeriod,
    navigatePeriod,
    periodLabel,
  };
}
