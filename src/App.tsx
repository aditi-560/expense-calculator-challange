import { useState } from 'react';
import BalanceView from './components/BalanceView';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import PeopleManager from './components/PeopleManager';
import { Expense } from './types';
import { initialPeople, initialExpenses } from './initialData';

function App() {
  const [people, setPeople] = useState<string[]>(initialPeople);
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [nextExpenseId, setNextExpenseId] = useState<number>(
    initialExpenses.length > 0 ? Math.max(...initialExpenses.map(e => e.id)) + 1 : 1
  );

  const addPerson = (name: string) => {
    const trimmedName = name.trim();
    if (trimmedName && !people.includes(trimmedName)) {
      setPeople([...people, trimmedName]);
      return true;
    }
    return false;
  };

  const removePerson = (name: string) => {
    // check for person has expense or not
    const isUsedInExpenses = expenses.some(
      expense => expense.paidBy === name || expense.splitBetween.includes(name)
    );
    
    if (isUsedInExpenses) {
      return false; // person won't be remove it they have expenses
    }
    
    setPeople(people.filter(p => p !== name));
    return true;
  };

  const addExpense = (expense: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...expense,
      id: nextExpenseId,
    };
    setExpenses([...expenses, newExpense]);
    setNextExpenseId(nextExpenseId + 1);
  };

  const deleteExpense = (id: number) => {
    setExpenses(expenses.filter(e => e.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600">
      <header className="bg-white/10 backdrop-blur-md p-4 md:p-6 text-center border-b border-white/20">
        <h1 className="text-white text-2xl md:text-4xl font-bold drop-shadow-lg">💰 Expense Splitter</h1>
      </header>

      <main className="p-4 md:p-8">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-4 lg:gap-8">
          <div className="w-full lg:w-1/2">
            <PeopleManager 
              people={people} 
              onAddPerson={addPerson} 
              onRemovePerson={removePerson} 
            />
            <ExpenseForm 
              people={people} 
              onAddExpense={addExpense} 
            />
          </div>

          <div className="w-full lg:w-1/2">
            <BalanceView 
              people={people} 
              expenses={expenses} 
            />
            <ExpenseList 
              expenses={expenses} 
              onDeleteExpense={deleteExpense} 
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
