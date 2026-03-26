import {
  formatCurrency,
  parseCurrencyInput,
  formatCompactCurrency,
  isValidAmountInput,
} from "@/src/utils/currency";

describe("formatCurrency", () => {
  it("formats USD amounts", () => {
    expect(formatCurrency(1234.56)).toBe("$1,234.56");
  });

  it("formats zero", () => {
    expect(formatCurrency(0)).toBe("$0.00");
  });

  it("formats negative amounts", () => {
    expect(formatCurrency(-500.5)).toBe("-$500.50");
  });

  it("formats large numbers", () => {
    expect(formatCurrency(1000000)).toBe("$1,000,000.00");
  });

  it("formats EUR", () => {
    const result = formatCurrency(1234.56, "EUR");
    expect(result).toContain("1.234,56");
  });

  it("formats JPY without decimals", () => {
    const result = formatCurrency(1000, "JPY");
    expect(result).not.toContain(".");
  });

  it("handles unknown currency gracefully", () => {
    const result = formatCurrency(100, "XYZ");
    expect(result).toBeDefined();
  });
});

describe("parseCurrencyInput", () => {
  it("parses plain numbers", () => {
    expect(parseCurrencyInput("123.45")).toBe(123.45);
  });

  it("strips currency symbols", () => {
    expect(parseCurrencyInput("$1,234.56")).toBe(1234.56);
  });

  it("handles negative values", () => {
    expect(parseCurrencyInput("-50")).toBe(-50);
  });

  it("returns null for empty string", () => {
    expect(parseCurrencyInput("")).toBeNull();
  });

  it("returns null for just a dash", () => {
    expect(parseCurrencyInput("-")).toBeNull();
  });

  it("returns null for non-numeric text", () => {
    expect(parseCurrencyInput("abc")).toBeNull();
  });

  it("returns null for just a dot", () => {
    expect(parseCurrencyInput(".")).toBeNull();
  });
});

describe("formatCompactCurrency", () => {
  it("formats millions with M suffix", () => {
    const result = formatCompactCurrency(2500000);
    expect(result).toContain("2.5");
    expect(result).toContain("M");
  });

  it("formats thousands with K suffix", () => {
    const result = formatCompactCurrency(5000);
    expect(result).toContain("5");
    expect(result).toContain("K");
  });

  it("formats small amounts normally", () => {
    expect(formatCompactCurrency(42.5)).toBe("$42.50");
  });

  it("handles negative millions", () => {
    const result = formatCompactCurrency(-1000000);
    expect(result).toContain("-");
    expect(result).toContain("M");
  });
});

describe("isValidAmountInput", () => {
  it("accepts empty string", () => {
    expect(isValidAmountInput("")).toBe(true);
  });

  it("accepts whole numbers", () => {
    expect(isValidAmountInput("15")).toBe(true);
    expect(isValidAmountInput("0")).toBe(true);
    expect(isValidAmountInput("99999")).toBe(true);
  });

  it("accepts numbers with trailing dot", () => {
    expect(isValidAmountInput("15.")).toBe(true);
  });

  it("accepts one decimal place", () => {
    expect(isValidAmountInput("1.5")).toBe(true);
  });

  it("accepts two decimal places", () => {
    expect(isValidAmountInput("1.05")).toBe(true);
    expect(isValidAmountInput("0.99")).toBe(true);
  });

  it("rejects three or more decimal places", () => {
    expect(isValidAmountInput("1.990")).toBe(false);
    expect(isValidAmountInput("1.123")).toBe(false);
  });

  it("rejects letters", () => {
    expect(isValidAmountInput("abc")).toBe(false);
    expect(isValidAmountInput("12a")).toBe(false);
  });

  it("rejects negative signs", () => {
    expect(isValidAmountInput("-5")).toBe(false);
  });

  it("rejects multiple dots", () => {
    expect(isValidAmountInput("1.2.3")).toBe(false);
  });
});
