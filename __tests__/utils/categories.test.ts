import { suggestCategory } from "@/src/utils/categories";
import type { Category } from "@/src/types";

const mockCategories: Category[] = [
  {
    id: "cat-1",
    name: "Food & Dining",
    icon: "restaurant",
    color: "#F97316",
    type: "expense",
    parent_id: null,
    is_custom: 0,
    sort_order: 0,
  },
  {
    id: "cat-2",
    name: "Transport",
    icon: "car",
    color: "#3B82F6",
    type: "expense",
    parent_id: null,
    is_custom: 0,
    sort_order: 1,
  },
  {
    id: "cat-3",
    name: "Entertainment",
    icon: "game-controller",
    color: "#EC4899",
    type: "expense",
    parent_id: null,
    is_custom: 0,
    sort_order: 2,
  },
  {
    id: "cat-4",
    name: "Groceries",
    icon: "cart",
    color: "#FB923C",
    type: "expense",
    parent_id: null,
    is_custom: 0,
    sort_order: 3,
  },
  {
    id: "cat-5",
    name: "Shopping",
    icon: "bag-handle",
    color: "#14B8A6",
    type: "expense",
    parent_id: null,
    is_custom: 0,
    sort_order: 4,
  },
  {
    id: "cat-6",
    name: "Salary",
    icon: "briefcase",
    color: "#22C55E",
    type: "income",
    parent_id: null,
    is_custom: 0,
    sort_order: 5,
  },
];

describe("suggestCategory", () => {
  it("suggests Food & Dining for restaurant-related descriptions", () => {
    const result = suggestCategory("Starbucks Coffee", mockCategories);
    expect(result?.name).toBe("Food & Dining");
  });

  it("suggests Transport for Uber", () => {
    const result = suggestCategory("Uber ride", mockCategories);
    expect(result?.name).toBe("Transport");
  });

  it("suggests Entertainment for Netflix", () => {
    const result = suggestCategory("Netflix subscription", mockCategories);
    expect(result?.name).toBe("Entertainment");
  });

  it("suggests Groceries for Walmart", () => {
    const result = suggestCategory("Walmart purchase", mockCategories);
    expect(result?.name).toBe("Groceries");
  });

  it("suggests Shopping for Amazon", () => {
    const result = suggestCategory("Amazon order", mockCategories);
    expect(result?.name).toBe("Shopping");
  });

  it("returns null for unknown descriptions", () => {
    const result = suggestCategory("Random thing xyz123", mockCategories);
    expect(result).toBeNull();
  });

  it("returns null for empty description", () => {
    expect(suggestCategory("", mockCategories)).toBeNull();
  });

  it("returns null for very short description", () => {
    expect(suggestCategory("a", mockCategories)).toBeNull();
  });

  it("is case insensitive", () => {
    const result = suggestCategory("UBER RIDE", mockCategories);
    expect(result?.name).toBe("Transport");
  });
});
