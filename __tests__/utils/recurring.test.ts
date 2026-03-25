import {
  calculateNextDate,
  getDueDates,
  getMonthlyTotal,
  formatFrequency,
} from "@/src/utils/recurring";

describe("calculateNextDate", () => {
  it("advances daily by 1 day", () => {
    expect(calculateNextDate("2026-03-25", "daily")).toBe("2026-03-26");
  });

  it("advances weekly by 7 days", () => {
    expect(calculateNextDate("2026-03-25", "weekly")).toBe("2026-04-01");
  });

  it("advances biweekly by 14 days", () => {
    expect(calculateNextDate("2026-03-25", "biweekly")).toBe("2026-04-08");
  });

  it("advances monthly by 1 month", () => {
    expect(calculateNextDate("2026-03-15", "monthly")).toBe("2026-04-15");
  });

  it("clamps monthly at end of shorter month", () => {
    expect(calculateNextDate("2026-01-31", "monthly")).toBe("2026-02-28");
  });

  it("handles leap year for monthly", () => {
    expect(calculateNextDate("2028-01-31", "monthly")).toBe("2028-02-29");
  });

  it("advances yearly by 1 year", () => {
    expect(calculateNextDate("2026-03-25", "yearly")).toBe("2027-03-25");
  });

  it("wraps year boundary for daily", () => {
    expect(calculateNextDate("2026-12-31", "daily")).toBe("2027-01-01");
  });
});

describe("getDueDates", () => {
  it("returns empty when nextDate is in the future", () => {
    expect(getDueDates("2026-04-01", "daily", "2026-03-25")).toEqual([]);
  });

  it("returns [today] when nextDate equals today", () => {
    expect(getDueDates("2026-03-25", "daily", "2026-03-25")).toEqual([
      "2026-03-25",
    ]);
  });

  it("returns multiple dates for missed daily occurrences", () => {
    const result = getDueDates("2026-03-22", "daily", "2026-03-25");
    expect(result).toEqual([
      "2026-03-22",
      "2026-03-23",
      "2026-03-24",
      "2026-03-25",
    ]);
  });

  it("returns multiple dates for missed weekly occurrences", () => {
    const result = getDueDates("2026-03-01", "weekly", "2026-03-25");
    expect(result).toEqual([
      "2026-03-01",
      "2026-03-08",
      "2026-03-15",
      "2026-03-22",
    ]);
  });

  it("respects endDate cutoff", () => {
    const result = getDueDates(
      "2026-03-22",
      "daily",
      "2026-03-30",
      "2026-03-24"
    );
    expect(result).toEqual(["2026-03-22", "2026-03-23", "2026-03-24"]);
  });

  it("returns empty when nextDate is past endDate", () => {
    expect(
      getDueDates("2026-04-01", "monthly", "2026-05-01", "2026-03-31")
    ).toEqual([]);
  });

  it("handles monthly with 2 missed months", () => {
    const result = getDueDates("2026-01-15", "monthly", "2026-03-25");
    expect(result).toEqual(["2026-01-15", "2026-02-15", "2026-03-15"]);
  });

  it("returns single date for monthly due today", () => {
    expect(getDueDates("2026-03-25", "monthly", "2026-03-25")).toEqual([
      "2026-03-25",
    ]);
  });
});

describe("getMonthlyTotal", () => {
  it("calculates daily as amount * 30", () => {
    expect(getMonthlyTotal(10, "daily")).toBe(300);
  });

  it("calculates weekly as amount * 4.33", () => {
    expect(getMonthlyTotal(100, "weekly")).toBeCloseTo(433);
  });

  it("calculates biweekly as amount * 2.17", () => {
    expect(getMonthlyTotal(100, "biweekly")).toBeCloseTo(217);
  });

  it("returns amount for monthly", () => {
    expect(getMonthlyTotal(50, "monthly")).toBe(50);
  });

  it("calculates yearly as amount / 12", () => {
    expect(getMonthlyTotal(1200, "yearly")).toBe(100);
  });
});

describe("formatFrequency", () => {
  it("formats daily", () => {
    expect(formatFrequency("daily")).toBe("Daily");
  });

  it("formats weekly", () => {
    expect(formatFrequency("weekly")).toBe("Weekly");
  });

  it("formats biweekly", () => {
    expect(formatFrequency("biweekly")).toBe("Every 2 weeks");
  });

  it("formats monthly", () => {
    expect(formatFrequency("monthly")).toBe("Monthly");
  });

  it("formats yearly", () => {
    expect(formatFrequency("yearly")).toBe("Yearly");
  });
});
