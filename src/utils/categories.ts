import type { Category } from "@/src/types";

// Keyword-to-category mapping for auto-suggestion
const KEYWORD_MAP: Record<string, string[]> = {
  "Food & Dining": [
    "restaurant", "cafe", "coffee", "starbucks", "mcdonald", "burger",
    "pizza", "sushi", "doordash", "uber eats", "grubhub", "chipotle",
    "subway", "wendy", "taco bell", "kfc", "dunkin",
  ],
  Groceries: [
    "grocery", "supermarket", "walmart", "costco", "trader joe",
    "whole foods", "kroger", "safeway", "aldi", "target", "publix",
  ],
  Transport: [
    "uber", "lyft", "taxi", "gas", "fuel", "shell", "chevron",
    "exxon", "parking", "toll", "transit", "metro", "bus",
  ],
  Housing: [
    "rent", "mortgage", "lease", "hoa", "property",
  ],
  Utilities: [
    "electric", "water", "gas bill", "internet", "phone", "mobile",
    "verizon", "at&t", "t-mobile", "comcast", "spectrum",
  ],
  Entertainment: [
    "netflix", "spotify", "hulu", "disney", "hbo", "youtube",
    "movie", "theater", "concert", "gaming", "steam", "playstation",
    "xbox", "nintendo", "twitch", "apple tv",
  ],
  Shopping: [
    "amazon", "ebay", "etsy", "shop", "store", "mall",
    "clothing", "shoes", "fashion",
  ],
  Health: [
    "pharmacy", "doctor", "hospital", "medical", "dental",
    "vision", "gym", "fitness", "cvs", "walgreens",
  ],
  Subscriptions: [
    "subscription", "membership", "annual", "monthly plan",
    "premium", "pro plan",
  ],
  "Gifts & Donations": [
    "gift", "donation", "charity", "gofundme",
  ],
};

export function suggestCategory(
  description: string,
  categories: Category[]
): Category | null {
  if (!description || description.length < 2) return null;

  const lower = description.toLowerCase();

  for (const [categoryName, keywords] of Object.entries(KEYWORD_MAP)) {
    const matched = keywords.some((keyword) => lower.includes(keyword));
    if (matched) {
      const category = categories.find(
        (c) => c.name === categoryName && c.type === "expense"
      );
      if (category) return category;
    }
  }

  return null;
}
