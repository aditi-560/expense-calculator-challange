## 🚀 Getting Started

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Run tests:

   ```bash
   npm test
   ```

   
## Approach & Architecture Decisions

### State Management Choice

**Decision:** Used `useState` hook with state lifted to the `App.tsx` component (prop drilling pattern).

**Rationale:**
- The application is small with only 4 main components
- State needs to be shared between components, but the component tree is shallow
- No need for complex state management libraries (Redux, Zustand, etc.) for this kind of scope
- Simple to understand and maintain 
- All state updates happen in one place (`App.tsx`), keeping it easy to track data flow

**Alternative Considered:**
- Context API: Would eliminate prop drilling but adds complexity for a small app
- State management library: Overkill for this application size

### Component Architecture

**Structure:**
```
App.tsx (State Management)
├── PeopleManager.tsx (People CRUD)
├── ExpenseForm.tsx (Expense Creation)
├── BalanceView.tsx (Balance Display & Calculations)
└── ExpenseList.tsx (Expense Display & Deletion)
```

**Design Principles:**
- **Single Responsibility:** Each component has one clear purpose
- **Controlled Components:** All form inputs are controlled via React state
- **Props Down, Events Up:** Data flows down via props, actions flow up via callbacks
- **Separation of Concerns:** Business logic (calculations) separated into `utils/calculations.ts`

### Data Flow Pattern

1. **State Definition:** All shared state (people, expenses) lives in `App.tsx`
2. **State Updates:** Handler functions in `App.tsx` update state
3. **Component Communication:** 
   - PeopleManager adds/removes people → updates state → ExpenseForm dropdowns update
   - ExpenseForm adds expense → updates state → BalanceView and ExpenseList update
   - ExpenseList deletes expense → updates state → BalanceView recalculates

### Balance Calculation Algorithm

**Approach:**
- **Net Balance Calculation:** For each person, track:
  - Positive contributions: Amount they paid (added to balance)
  - Negative contributions: Their share of expenses (subtracted from balance)
  - Net = Paid - Owed

**Implementation:**
- Single pass through expenses
- For each expense:
  - Add full amount to `paidBy` person's balance
  - Subtract each person's share from their balance
- Result: Net balance for each person (positive = owed money, negative = owes money)

### Debt Simplification Algorithm

**Approach:** Greedy algorithm used to minimize transactions

**Algorithm Steps:**
1. Added separate people into creditors (positive balance) and debtors (negative balance)
2. Sorted both lists by amount (largest first)
3. Match largest creditor with largest debtor
4. Create settlement for the minimum of the two amounts
5. Reduce both amounts and continue until all debts are settled

**Example:**
- Alice owes Bob $20, Bob owes Charlie $20
- Bob has net balance of $0 (paid $20, owes $20)
- Alice has -$20, Charlie has +$20
- Simplified: Alice pays Charlie $20 (one transaction instead of two)

**Time Complexity:** O(n log n) due to sorting, where n is number of people
**Space Complexity:** O(n) for storing creditors and debtors

### Form Validation Strategy

**Client-Side Validation:**
- Required field validation (description, amount, paidBy, date)
- Numeric validation (amount must be positive)
- Business logic validation (custom amounts must total expense amount)
- User feedback via inline error messages

**Validation Points:**
- On form submission (prevent invalid data entry)
- Real-time feedback for better UX
- Clear error messages explaining what's wrong

### User Experience Enhancements

**Feedback Mechanisms:**
- Success messages (green) for successful operations
- Error messages (red) for validation failures
- Warning messages (yellow) for edge cases
- Auto-dismissing messages (3 seconds) to avoid clutter
- Confirmation dialogs for destructive actions (delete expense)

**Empty States:**
- Helpful messages when no people/expenses exist
- Guidance on what to do next

**Responsive Design:**
- Mobile-first approach with Tailwind CSS breakpoints
- Flexible layout that stacks on mobile, side-by-side on desktop
- Responsive text sizes and padding

## 🔧 Technical Decisions

### React Patterns

- **Functional Components:** All components are functional with hooks
- **Event Handling:** Proper event typing (`FormEvent`, `MouseEvent`)
- **State Updates:** Immutable state updates (spread operator, filter, map)

### Code Organization

- **Utility Functions:** Separated calculation logic into `utils/calculations.ts`
- **Component Files:** One component per file, clear naming
- **Import Organization:** Grouped imports (React, components, types, utils)

### Styling Approach

- **Tailwind CSS:** Utility-first CSS framework
- **Responsive Classes:** Used Tailwind's responsive prefixes (`md:`, `lg:`)
- **Consistent Design:** Reused color scheme and spacing throughout
- **Hover Effects:** Added subtle transitions for better UX

## 📝 Assumptions Made

### Business Logic Assumptions

1. **Person Removal:**
   - **Assumption:** Cannot remove a person if they are involved in any expenses (as payer or in split)
   - **Rationale:** Prevents data inconsistency and maintains expense history integrity
   - **Alternative Considered:** Could allow removal and handle orphaned expenses, but chose stricter validation

2. **Expense Deletion:**
   - **Assumption:** Deleting an expense immediately recalculates all balances
   - **Rationale:** Users expect real-time balance updates
   - **No Undo:** No undo functionality implemented (could be added for production)

3. **Balance Precision:**
   - **Assumption:** Balances rounded to 2 decimal places for display
   - **Rationale:** Standard currency formatting
   - **Internal Calculations:** Use full precision, only round for display

4. **Debt Simplification:**
   - **Assumption:** Greedy algorithm is sufficient (may not always find absolute minimum)
   - **Rationale:** Good enough for most cases, simpler to implement
   - **Note:** For production, could use more sophisticated algorithms (graph-based)

5. **Custom Split Validation:**
   - **Assumption:** Custom amounts must exactly total the expense amount (within 0.01 tolerance)
   - **Rationale:** Prevents accounting errors
   - **User Experience:** Clear error message if totals don't match

6. **Minimum People:**
   - **Assumption:** Need at least 2 people to create expenses
   - **Rationale:** Expense splitting requires multiple people
   - **UX:** Form disabled and warning shown if less than 2 people

### Technical Assumptions

1. **Floating Point Precision:**
   - **Assumption:** Using 0.01 threshold for "settled" balances
   - **Rationale:** Handles floating point precision issues (e.g., 0.1 + 0.2 = 0.30000000000000004)
   - **Display:** Always shows 2 decimal places

2. **State Persistence:**
   - **Assumption:** No persistence layer (localStorage, backend)
   - **Rationale:** Challenge requirement - in-memory state only
   - **Note:** Easy to add localStorage persistence if needed

3. **Error Handling:**
   - **Assumption:** Client-side validation sufficient
   - **Rationale:** No backend, so all validation is client-side
   - **Edge Cases:** Handled gracefully with user feedback

4. **Performance:**
   - **Assumption:** Small datasets (dozens of people/expenses, not thousands)
   - **Rationale:** For personal expense tracking, not enterprise scale
   - **Optimization:** No memoization needed at this scale

### UI/UX Assumptions

1. **User Feedback:**
   - **Assumption:** Users need immediate feedback on actions
   - **Rationale:** Reduces uncertainty and improves confidence
   - **Implementation:** Success/error messages, confirmation dialogs

2. **Form Usability:**
   - **Assumption:** Users may make mistakes, need validation help
   - **Rationale:** Better UX than silent failures
   - **Implementation:** Clear error messages, disabled states, helpful hints

3. **Data Display:**
   - **Assumption:** Users want to see details but not overwhelmed
   - **Rationale:** Balance between information density and readability
   - **Implementation:** Expandable expense details, color-coded balances


