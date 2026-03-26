# Wave 2 Manual Test Cases

Prerequisites: Have at least one account created with a positive balance.

---

## A. Budgets

### A1. Create a budget
1. Go to **Budgets** tab
2. Tap the **+** button
3. Verify the form shows: Category picker, Amount, Period, Start Date, Rollover toggle
4. Tap **Save Budget** without filling anything -> Expect validation errors
5. Select an expense category (e.g. Groceries)
6. Enter amount: `50`
7. Set period to **Monthly**
8. Leave rollover disabled
9. Tap **Save Budget**
10. Verify you return to the budget list and the new budget appears

**Expected:** Budget card shows "Groceries", "$0.00 of $50.00", 0% progress bar

### A2. Budget detail view (no header path visible)
1. From the budget list, tap the Groceries budget card
2. Verify the **top bar does NOT show** `budgets/[id]` (should show no default header)
3. Verify you see: category icon, $0.00 spent, "of $50.00 budgeted", progress bar at 0%
4. Verify details card shows: Budget Amount $50.00, Period Monthly, Rollover Disabled, Remaining $50.00
5. Verify "Transactions (0)" section with "No transactions in this period"

### A3. Budget reflects transactions instantly
1. Go back to the budget list — note the current spent amount ($0.00)
2. Navigate to create a new transaction (Home > Expense)
3. Create an **expense** of `$15.00` on the **same category** as your budget (Groceries)
4. After saving, go to the **Budgets** tab
5. Verify the Groceries budget now shows **$15.00 of $50.00** without needing to tap into the detail

**Expected:** Budget updates immediately; no need to open budget detail to see the change

### A4. Budget detail shows contributing transactions
1. Tap the Groceries budget card
2. Verify "Transactions (1)" now shows the $15.00 transaction you just created
3. Tap the transaction -> Verify it navigates to the transaction detail screen

### A5. Over-budget indicator
1. Create more expense transactions on Groceries totaling over $50.00
2. Go to the Budgets tab
3. Verify the budget card shows the amount **over** in red text (e.g. "$5.00 over")
4. Verify the progress bar color changes (red when >100%)

### A6. Period navigation
1. From the Budgets tab, tap the **left arrow** on the period navigator
2. Verify the month label changes to the previous month
3. Verify budget spending resets to $0.00 (since transactions are in the current month)
4. Tap the **right arrow** to return to the current month
5. Verify spending amounts are back

### A7. Delete a budget
1. Tap a budget card to enter detail
2. Scroll down and tap **Delete Budget**
3. Verify a confirmation dialog appears
4. Confirm deletion
5. Verify you return to the budget list and the budget is gone

---

## B. Recurring Transactions

### B1. Navigate to Recurring
1. From the **Home** tab, tap the **Recurring** card
2. Verify the Recurring screen loads with a header and empty state message
3. Verify you see "No recurring transactions" with an "Add Recurring" button

### B2. Create a recurring expense
1. Tap the **+** button (or "Add Recurring" in empty state)
2. Verify the form shows: Type toggle (Expense/Income), Amount, Description, Account, Category, Frequency, Start Date, End Date
3. Tap **Save Recurring** without filling -> Expect validation errors
4. Keep type as **Expense**
5. Enter amount: `15.99`
6. Enter description: `Netflix`
7. Select an account
8. Select a category (e.g. Entertainment)
9. Set frequency to **Monthly**
10. Set start date to today's date (YYYY-MM-DD)
11. Leave end date empty
12. Tap **Save Recurring**

**Expected:** Return to the recurring list. Netflix shows with amount, frequency "Monthly", and next date.

### B3. Create a recurring income
1. Tap **+** to create another recurring transaction
2. Toggle type to **Income**
3. Enter amount: `3000`, description: `Salary`
4. Select account and income category
5. Set frequency to **Monthly**, start date to today
6. Save

**Expected:** Salary shows in the list with green amount indicator

### B4. Monthly totals
1. Verify the "Estimated Monthly" card at the top shows:
   - Income: $3,000.00
   - Expenses: -$15.99
   - Net: positive amount

### B5. Deactivate a recurring transaction
1. Tap the Netflix recurring item
2. In the action menu, tap **Deactivate**
3. Verify Netflix is deactivated (visually distinct or removed from active list)

### B6. Delete a recurring transaction
1. Tap a recurring item
2. In the action menu, tap **Delete**
3. Confirm the deletion dialog
4. Verify the item is removed from the list

### B7. Process recurring transactions
1. Create a recurring expense with start date set to today or in the past
2. Close and reopen the app (or trigger processing)
3. Check the **Transactions** tab — verify that an actual transaction was auto-created from the recurring rule

---

## C. Savings Goals

### C1. Navigate to Goals
1. From the **Home** tab, tap the **Goals** card
2. Verify the Goals screen loads with "Savings Goals" header
3. Verify you see the empty state: "No goals yet" with "Add Goal" button

### C2. Create a goal
1. Tap the **+** button
2. Verify the form shows: Name, Target Amount, Starting Amount, Target Date, Account, Icon picker, Color picker
3. Tap **Create Goal** without filling -> Expect validation errors
4. Enter name: `Vacation Fund`
5. Enter target amount: `1000`
6. Enter starting amount: `100`
7. Optionally set a target date
8. Pick an icon (e.g. airplane)
9. Pick a color (e.g. blue)
10. Tap **Create Goal**

**Expected:** Return to goals list. Card shows "Vacation Fund" with circular progress at 10%, "$100.00 of $1,000.00"

### C3. Goal list summary
1. Verify the top summary shows "Total Saved: $100.00" and "1 active goals"

### C4. Goal detail view
1. Tap the Vacation Fund card
2. Verify you see:
   - Large progress ring showing 10%
   - "$100.00" current amount with "of $1,000.00" subtitle
   - Progress bar
   - "$900.00 remaining"
   - "Add Funds" and "Withdraw" buttons
   - Target date (if set), Progress %, Created date
   - "Delete Goal" button

### C5. Add funds to a goal
1. From the goal detail, tap **Add Funds**
2. Verify the contribution modal opens with:
   - "Add Funds" / "Withdraw" toggle
   - Amount input
   - Quick amount chips ($10, $25, $50, $100, $500)
3. Tap the **$50** chip -> Verify amount field shows 50
4. Verify "Projected" section shows: Current $100.00, After $150.00
5. Tap **Add $50.00**
6. Verify the goal updates to $150.00 (15% progress)

### C6. Add funds with quick amounts
1. Open Add Funds modal again
2. Tap **$100** chip
3. Confirm
4. Verify goal is now $250.00 (25%)

### C7. Withdraw funds from a goal
1. From goal detail, tap **Withdraw**
2. Enter amount: `50`
3. Verify projected shows: Current $250.00, After $200.00
4. Confirm withdrawal
5. Verify goal updates to $200.00

### C8. Withdraw more than available (overdraft protection)
1. Open Withdraw modal
2. Enter an amount greater than the current balance (e.g. `9999`)
3. Verify "Insufficient funds" error appears
4. Verify the confirm button is disabled
5. Verify projected "After" amount shows in red

### C9. Complete a goal
1. Open Add Funds and add enough to reach $1,000.00
2. Verify the progress ring shows a **green checkmark** instead of percentage
3. Verify "Goal Achieved!" banner appears with trophy icon
4. Verify the card in the goal list also shows the checkmark

### C10. Delete a goal
1. From goal detail, tap **Delete Goal**
2. Verify confirmation dialog appears
3. Confirm deletion
4. Verify you return to the goals list and the goal is gone

### C11. Multiple goals in grid
1. Create 3+ goals with different names, icons, and colors
2. Verify they display in a **2-column grid** layout
3. Verify each card shows its respective icon and color

---

## D. Cross-Feature

### D1. Navigation flow from Home
1. From Home, tap **Recurring** -> Verify recurring list loads -> Tap back -> Verify you're on Home
2. From Home, tap **Goals** -> Verify goals list loads -> Tap back -> Verify you're on Home

### D2. Budget + Transaction sync round-trip
1. Create a budget for category X
2. Create an expense transaction for category X
3. Without opening the budget detail, verify the budget tab shows updated spending
4. Delete the transaction
5. Verify the budget tab reflects the deletion (spending decreases)

### D3. App restart persistence
1. Create a budget, a recurring transaction, and a goal
2. Close the app completely and reopen
3. Verify all three items persist and display correctly

---

## E. Analytics

**Prerequisites:** Have at least 5-10 transactions (mix of income and expenses across different categories) in the current month. Have at least a couple of transactions in the previous month for comparison testing.

### E1. Empty state
1. If you have no transactions, go to the **Analytics** tab
2. Verify you see an empty state: analytics icon, "No transactions yet", and subtitle text
3. Verify the period selector is still visible above the empty state

### E2. Summary cards
1. Add a few income and expense transactions if not already present
2. Go to the **Analytics** tab
3. Verify 4 summary cards appear: **Income** (green), **Expenses** (red/orange), **Net** (income - expenses), **Transactions** (count)
4. Mentally verify the totals match your transactions for the current month

### E3. Period selector - changing period type
1. On the Analytics tab, tap **Week** -> Verify the period label changes to a date range (e.g. "Mar 22 - Mar 28, 2026")
2. Tap **Month** -> Verify label shows "March 2026"
3. Tap **Quarter** -> Verify label shows "Q1 2026"
4. Tap **Year** -> Verify label shows "2026"
5. Verify all charts and summary cards update when switching periods

### E4. Period navigation (arrows)
1. Set period to **Month**
2. Tap the **left arrow** -> Verify the label changes to the previous month
3. Verify summary numbers update to reflect that month's data
4. Tap the **right arrow** to return to the current month
5. Verify data returns to original values

### E5. Category pie chart
1. With multiple expense categories, verify the pie chart renders
2. Verify each slice has a label with category name and percentage
3. Verify all slices sum to ~100%
4. Verify categories with no expenses don't appear

### E6. Income/Expense trend chart
1. Scroll to the trend chart
2. Verify it shows bars/lines for up to 6 recent months
3. Verify income and expense are visually distinguishable (different colors)
4. Verify months with no data show as zero (not missing)

### E7. Cash flow chart
1. Scroll to the cash flow section
2. Verify it shows net cash flow per month (income - expenses)
3. Verify cumulative line is visible and increases/decreases correctly

### E8. Category comparison (current vs previous period)
1. Ensure you have expenses in both the current and previous month
2. Scroll to the category comparison section
3. Verify it shows categories with current and previous period amounts
4. Verify the change percentage is displayed (e.g. "+25%" or "-10%")
5. Navigate to a period with no previous data -> Verify it handles gracefully (shows 100% or "New")

### E9. Top spending list
1. Create several expenses with the same description (e.g. "Starbucks" x3)
2. Go to Analytics tab and scroll to **Top Spending**
3. Verify "Starbucks" appears with aggregated total and transaction count
4. Verify the list is sorted by total amount descending

### E10. Insight cards
1. Verify insight cards appear between summary and charts
2. Verify insights are contextual (e.g. "You spent X% more than last month" or similar)
3. Change the period and verify insights update accordingly

### E11. Analytics reacts to new transactions
1. Note the current summary numbers on Analytics
2. Go to Transactions, create a new expense of $100 in a specific category
3. Return to Analytics tab
4. Verify the expense total increased by $100 and the transaction count incremented by 1
5. Verify the pie chart now includes/updates the category

---

## F. Dashboard / Home Screen

### F1. Net worth display
1. Open the app -> Verify Dashboard is the default tab
2. Verify the **Net Worth** card shows the correct total (sum of all account balances, treating credit cards as liabilities)
3. Create a new account with balance $500 -> Return to Home -> Verify net worth updated

### F2. Quick actions navigation
1. Tap **Expense** button -> Verify it opens the new transaction form with type pre-set to "expense"
2. Go back, tap **Income** -> Verify type is pre-set to "income"
3. Go back, tap **Transfer** -> Verify type is pre-set to "transfer"

### F3. Manage section navigation
1. Tap **Recurring** card -> Verify it navigates to the recurring transactions list
2. Tap back -> Verify you're on Home
3. Tap **Goals** card -> Verify it navigates to the savings goals list
4. Tap back -> Verify you're on Home

### F4. Accounts section
1. With accounts created, verify up to **4 accounts** are shown on the Home screen
2. Create a 5th account -> Verify only 4 appear on Home
3. Tap **See All** -> Verify it navigates to the full accounts list
4. Tap an individual account card -> Verify it navigates to that account's detail

### F5. Empty accounts state
1. If no accounts exist, verify the Home screen shows "No accounts yet" with an **Add Account** button
2. Tap **Add Account** -> Verify it navigates to the new account form

### F6. Settings gear icon
1. Tap the **gear icon** in the top-right of the Dashboard header
2. Verify it navigates to the accounts screen

---

## G. Cross-Feature (Wave 2 + Analytics Integration)

### G1. Transaction CRUD reflects in Analytics
1. Go to Analytics, note the current month totals
2. Create an expense -> Verify Analytics updates
3. Edit that expense (change amount) -> Verify Analytics reflects the change
4. Delete the expense -> Verify Analytics totals decrease accordingly

### G2. Budget + Analytics consistency
1. Create a budget for category "Food" at $200/month
2. Create $150 in Food expenses
3. Verify Budgets tab shows $150/$200 (75%)
4. Verify Analytics pie chart shows Food category with the same $150 total

### G3. Recurring processing appears in Analytics
1. Create a recurring monthly expense of $50 with start date = today
2. Trigger processing (close/reopen app)
3. Verify the auto-created transaction appears in the Analytics summary
4. Verify the Analytics expense total includes the $50

### G4. Tab switching preserves state
1. Go to Analytics, set period to **Quarter**
2. Switch to Transactions tab, then back to Analytics
3. Verify the period is still set to **Quarter** (or resets to Month -- document the actual behavior)

### G5. Goal contributions visible as transactions
1. Create a goal and add funds ($100)
2. Check if a transaction was created for the contribution
3. If yes, verify it appears in Analytics summary
