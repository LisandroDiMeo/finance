import { useAccountStore } from "@/src/stores/accountStore";
import type { Account } from "@/src/types";

// Reset store between tests
beforeEach(() => {
  useAccountStore.setState({
    accounts: [],
    isLoading: false,
    error: null,
  });
});

const mockAccount = (overrides: Partial<Account> = {}): Account => ({
  id: "acc-1",
  name: "Checking",
  type: "checking",
  balance: 1000,
  currency: "USD",
  color: "#F97316",
  icon: null,
  is_archived: 0,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
  ...overrides,
});

describe("accountStore", () => {
  describe("getNetWorth", () => {
    it("sums asset accounts and subtracts liabilities", () => {
      useAccountStore.setState({
        accounts: [
          mockAccount({ id: "1", type: "checking", balance: 5000 }),
          mockAccount({ id: "2", type: "savings", balance: 10000 }),
          mockAccount({ id: "3", type: "credit_card", balance: 2000 }),
          mockAccount({ id: "4", type: "investment", balance: 30000 }),
        ],
      });

      const netWorth = useAccountStore.getState().getNetWorth();
      // 5000 + 10000 + 30000 - 2000 = 43000
      expect(netWorth).toBe(43000);
    });

    it("returns 0 with no accounts", () => {
      expect(useAccountStore.getState().getNetWorth()).toBe(0);
    });

    it("handles all asset types correctly", () => {
      useAccountStore.setState({
        accounts: [
          mockAccount({ id: "1", type: "checking", balance: 100 }),
          mockAccount({ id: "2", type: "savings", balance: 200 }),
          mockAccount({ id: "3", type: "cash", balance: 50 }),
          mockAccount({ id: "4", type: "investment", balance: 300 }),
          mockAccount({ id: "5", type: "crypto", balance: 150 }),
        ],
      });

      expect(useAccountStore.getState().getNetWorth()).toBe(800);
    });
  });

  describe("getAccountsByType", () => {
    it("filters accounts by type", () => {
      useAccountStore.setState({
        accounts: [
          mockAccount({ id: "1", type: "checking" }),
          mockAccount({ id: "2", type: "savings" }),
          mockAccount({ id: "3", type: "checking" }),
        ],
      });

      const checking = useAccountStore.getState().getAccountsByType("checking");
      expect(checking).toHaveLength(2);
      expect(checking.every((a) => a.type === "checking")).toBe(true);
    });

    it("returns empty array for type with no accounts", () => {
      useAccountStore.setState({
        accounts: [mockAccount({ type: "checking" })],
      });

      expect(useAccountStore.getState().getAccountsByType("crypto")).toHaveLength(0);
    });
  });
});
