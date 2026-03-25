import {
  formatDate,
  formatDateShort,
  formatMonthYear,
  getMonthRange,
  getWeekRange,
  getYearRange,
  isWithinPeriod,
  navigateMonth,
  toISODate,
  todayISO,
} from "@/src/utils/date";

describe("formatDate", () => {
  it("formats a date string with default format", () => {
    expect(formatDate("2026-03-15")).toBe("Mar 15, 2026");
  });

  it("formats a Date object", () => {
    expect(formatDate(new Date(2026, 2, 15))).toBe("Mar 15, 2026");
  });

  it("formats with custom format string", () => {
    expect(formatDate("2026-03-15", "yyyy-MM-dd")).toBe("2026-03-15");
  });
});

describe("formatDateShort", () => {
  it("formats short date", () => {
    expect(formatDateShort("2026-03-15")).toBe("Mar 15");
  });
});

describe("formatMonthYear", () => {
  it("formats month and year", () => {
    expect(formatMonthYear("2026-03-15")).toBe("March 2026");
  });
});

describe("getMonthRange", () => {
  it("returns start and end of month", () => {
    const date = new Date(2026, 2, 15); // March 15, 2026
    const range = getMonthRange(date);
    expect(range.start).toBe("2026-03-01");
    expect(range.end).toBe("2026-03-31");
  });

  it("handles February", () => {
    const date = new Date(2026, 1, 10); // Feb 10, 2026
    const range = getMonthRange(date);
    expect(range.start).toBe("2026-02-01");
    expect(range.end).toBe("2026-02-28");
  });

  it("handles February in leap year", () => {
    const date = new Date(2028, 1, 10); // Feb 10, 2028
    const range = getMonthRange(date);
    expect(range.end).toBe("2028-02-29");
  });
});

describe("getWeekRange", () => {
  it("returns start and end of week (Sunday start)", () => {
    const range = getWeekRange(new Date(2026, 2, 18), 0); // Wednesday
    expect(range.start).toBe("2026-03-15");
    expect(range.end).toBe("2026-03-21");
  });
});

describe("getYearRange", () => {
  it("returns start and end of year", () => {
    const range = getYearRange(new Date(2026, 5, 15));
    expect(range.start).toBe("2026-01-01");
    expect(range.end).toBe("2026-12-31");
  });
});

describe("isWithinPeriod", () => {
  it("returns true for date within period", () => {
    expect(isWithinPeriod("2026-03-15", "2026-03-01", "2026-03-31")).toBe(true);
  });

  it("returns true for date at start of period", () => {
    expect(isWithinPeriod("2026-03-01", "2026-03-01", "2026-03-31")).toBe(true);
  });

  it("returns true for date at end of period", () => {
    expect(isWithinPeriod("2026-03-31", "2026-03-01", "2026-03-31")).toBe(true);
  });

  it("returns false for date outside period", () => {
    expect(isWithinPeriod("2026-04-01", "2026-03-01", "2026-03-31")).toBe(
      false
    );
  });
});

describe("navigateMonth", () => {
  it("moves to next month", () => {
    const result = navigateMonth(new Date(2026, 2, 15), "next");
    expect(result.getMonth()).toBe(3); // April
  });

  it("moves to previous month", () => {
    const result = navigateMonth(new Date(2026, 2, 15), "prev");
    expect(result.getMonth()).toBe(1); // February
  });

  it("wraps year forward", () => {
    const result = navigateMonth(new Date(2026, 11, 15), "next");
    expect(result.getFullYear()).toBe(2027);
    expect(result.getMonth()).toBe(0);
  });
});

describe("toISODate", () => {
  it("converts Date to ISO date string", () => {
    expect(toISODate(new Date(2026, 2, 15))).toBe("2026-03-15");
  });
});

describe("todayISO", () => {
  it("returns today's date as ISO string", () => {
    const result = todayISO();
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
