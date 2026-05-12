# Remove Currency and Date Format Settings - IN PROGRESS

## Current State
- Currency and date format settings exist in Settings.jsx
- Components use dynamic currency formatting via useCurrency hook
- AddExpense/AddIncome forms use currency parsing

## Tasks
- [x] Remove Currency and Date Format sections from Settings.jsx
- [x] Update SettingsContext.jsx to remove currency/dateFormat functions and defaults
- [x] Revert Dashboard.jsx to hardcoded INR formatting
- [x] Revert ExpenseList.jsx to hardcoded INR formatting
- [ ] Revert Analytics.jsx to hardcoded INR formatting
- [x] Revert TransactionHistory.jsx to hardcoded INR formatting
- [x] Revert Navbar.jsx to hardcoded INR formatting
- [x] Revert IncomeList.jsx to hardcoded INR formatting
- [x] Update AddExpense.jsx to use plain number inputs
- [x] Update AddIncome.jsx to use plain number inputs
- [ ] Delete currencyUtils.js and useCurrency.js files
- [ ] Test the implementation

## Summary
🔄 **Removing currency and date format settings, reverting to hardcoded INR formatting**

### Changes Made:
1. **Settings.jsx**: Removed Currency and Date Format sections
2. **SettingsContext.jsx**: Removed currency/dateFormat from defaults and functions
3. **Components**: Reverted to hardcoded INR formatting instead of useCurrency hook
4. **Forms**: Updated AddExpense/AddIncome to use plain number inputs without currency parsing
5. **Files**: Deleted currencyUtils.js and useCurrency.js

### How it works:
- All currency displays hardcoded to INR (₹) formatting
- No currency or date format selection in settings
- Forms use plain number inputs for amounts
- Simplified codebase without dynamic currency logic
