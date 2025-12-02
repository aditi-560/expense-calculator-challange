import { Expense, Balance, SimplifiedDebt } from '../types';

/**
 * calculation of individual balances
 * returns an object mapping person names to their net balance
 * Positive = owed money, Negative = owes money
 */
export function calculateBalances(people: string[], expenses: Expense[]): Balance {
  const balances: Balance = {};
  
  // at first everyone will have 0 balance
  people.forEach(person => {
    balances[person] = 0;
  });

  
  expenses.forEach(expense => {
    const { paidBy, amount, splitBetween, splitType, customAmounts } = expense;
    
    // the person who has paied they will have positive amt 
    balances[paidBy] = (balances[paidBy] || 0) + amount;
    
    // substract the person's share of the amt they owe, it willl be negative
    if (splitType === 'equal') {
      const sharePerPerson = amount / splitBetween.length;
      splitBetween.forEach(person => {
        balances[person] = (balances[person] || 0) - sharePerPerson;
      });
    } else if (splitType === 'custom' && customAmounts) {
      Object.entries(customAmounts).forEach(([person, amount]) => {
        balances[person] = (balances[person] || 0) - amount;
      });
    }
  });

  return balances;
}

/**
 * Calculation of total group spending
 */
export function calculateTotalSpending(expenses: Expense[]): number {
  return expenses.reduce((total, expense) => total + expense.amount, 0);
}

/**
 * debt simplification 
 * added greedy algorithm to settle debts
 */
export function simplifyDebts(balances: Balance): SimplifiedDebt[] {
  const debts: SimplifiedDebt[] = [];
  const people = Object.keys(balances);
  const amounts = people.map(p => balances[p]);
  
  // arrays of creditors, positive for creditor, who have paid and negative for debits those who owe
  const creditors: Array<{ person: string; amount: number }> = [];
  const debtors: Array<{ person: string; amount: number }> = [];
  
  people.forEach((person, index) => {
    const amount = amounts[index];
    if (amount > 0.01) { 
      creditors.push({ person, amount });
    } else if (amount < -0.01) {
      debtors.push({ person, amount: Math.abs(amount) });
    }
  });
  
  //sorting
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);
  
  // implemented greedy approach
  let creditorIndex = 0;
  let debtorIndex = 0;
  
  while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
    const creditor = creditors[creditorIndex];
    const debtor = debtors[debtorIndex];
    
    const settlementAmount = Math.min(creditor.amount, debtor.amount);
    
    if (settlementAmount > 0.01) {
      debts.push({
        from: debtor.person,
        to: creditor.person,
        amount: Math.round(settlementAmount * 100) / 100, 
      });
    }
    
    creditor.amount -= settlementAmount;
    debtor.amount -= settlementAmount;
    
    if (creditor.amount < 0.01) {
      creditorIndex++;
    }
    if (debtor.amount < 0.01) {
      debtorIndex++;
    }
  }
  
  return debts;
}

