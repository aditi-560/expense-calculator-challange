import { useState, FormEvent } from 'react';
import { Expense } from '../types';

// Added: Props interface for component communication
interface ExpenseFormProps {
  people: string[];
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
}

function ExpenseForm({ people, onAddExpense }: ExpenseFormProps) {
  // form state management for expense fields
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]); // default today's date
  const [paidBy, setPaidBy] = useState('');
  const [splitType, setSplitType] = useState<'equal' | 'custom'>('equal');
  const [splitBetween, setSplitBetween] = useState<string[]>([]);
  const [customAmounts, setCustomAmounts] = useState<{ [person: string]: string }>({}); // for custom split amounts
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // toggle person in/out of split, handle custom amounts cleanup
  const handleSplitToggle = (person: string) => {
    if (splitBetween.includes(person)) {
      setSplitBetween(splitBetween.filter(p => p !== person));
      // clean up custom amount when person is removed from split
      const newCustomAmounts = { ...customAmounts };
      delete newCustomAmounts[person];
      setCustomAmounts(newCustomAmounts);
    } else {
      setSplitBetween([...splitBetween, person]);
      // initialize custom amount field when switching to custom split
      if (splitType === 'custom') {
        setCustomAmounts({ ...customAmounts, [person]: '' });
      }
    }
  };

  // handler for custom split amount inputs
  const handleCustomAmountChange = (person: string, value: string) => {
    setCustomAmounts({ ...customAmounts, [person]: value });
  };

  // form submission handler with comprehensive validation
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    
    // validation
    if (!description.trim()) {
      setMessage({ text: 'Please enter a description', type: 'error' });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    
    const amountNum = parseFloat(amount);
    if (!amount || isNaN(amountNum) || amountNum <= 0) {
      setMessage({ text: 'Please enter a valid amount', type: 'error' });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    
    if (!paidBy) {
      setMessage({ text: 'Please select who paid', type: 'error' });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    
    if (splitBetween.length === 0) {
      setMessage({ text: 'Please select at least one person to split between', type: 'error' });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    
    if (splitType === 'custom') {
      const totalCustom = splitBetween.reduce((sum, person) => {
        const val = parseFloat(customAmounts[person] || '0');
        return sum + (isNaN(val) ? 0 : val);
      }, 0);
      
      // check if custom amounts total matches expense amount (0.01 tolerance for floating point)
      if (Math.abs(totalCustom - amountNum) > 0.01) {
        setMessage({ 
          text: `Custom amounts must total $${amountNum.toFixed(2)}. Current total: $${totalCustom.toFixed(2)}`, 
          type: 'error' 
        });
        setTimeout(() => setMessage(null), 3000);
        return;
      }
    }

    // create expense object with all required fields
    const expense: Omit<Expense, 'id'> = {
      description: description.trim(),
      amount: amountNum,
      paidBy,
      date,
      splitBetween,
      splitType,
      // include customAmounts only for custom split type
      ...(splitType === 'custom' && {
        customAmounts: splitBetween.reduce((acc, person) => {
          acc[person] = parseFloat(customAmounts[person] || '0');
          return acc;
        }, {} as { [person: string]: number }),
      }),
    };

    onAddExpense(expense);
    
    // reseting the form after successful submission
    setDescription('');
    setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
    setPaidBy('');
    setSplitBetween([]);
    setCustomAmounts({});
    setMessage({ text: 'Expense added successfully!', type: 'success' });
    setTimeout(() => setMessage(null), 3000);
  };

  // split type(equal vs custom)
  const handleSplitTypeChange = (type: 'equal' | 'custom') => {
    setSplitType(type);
    if (type === 'equal') {
      // clear custom amounts when switching to equal split
      setCustomAmounts({});
    } else {
      // initialize custom amount fields for all selected people
      const newCustomAmounts: { [person: string]: string } = {};
      splitBetween.forEach(person => {
        newCustomAmounts[person] = '';
      });
      setCustomAmounts(newCustomAmounts);
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 mb-6 shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
      <h2 className="text-gray-700 mb-4 text-2xl border-b-2 border-gray-200 pb-2">
        💸 Add Expense
      </h2>

      {/* user feedback message */}
      {message && (
        <div
          className={`mb-4 px-4 py-2 rounded-md ${
            message.type === 'success'
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* warning for insufficient people to create expenses */}
      {people.length < 2 && (
        <div className="mb-4 px-4 py-2 rounded-md bg-yellow-100 text-yellow-800">
          ⚠️ Add at least 2 people to create expenses
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label
            htmlFor="description"
            className="block mb-1 text-gray-700 font-medium text-sm"
          >
            Description
          </label>
          <input
            id="description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What was the expense for?"
            className="w-full px-3 py-2 border-2 border-gray-200 rounded-md text-base transition-colors focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex gap-4">
          <div className="flex-1 mb-4">
            <label
              htmlFor="amount"
              className="block mb-1 text-gray-700 font-medium text-sm"
            >
              Amount ($)
            </label>
            <input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full px-3 py-2 border-2 border-gray-200 rounded-md text-base transition-colors focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex-1 mb-4">
            <label
              htmlFor="date"
              className="block mb-1 text-gray-700 font-medium text-sm"
            >
              Date
            </label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 border-2 border-gray-200 rounded-md text-base transition-colors focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="mb-4">
          <label
            htmlFor="paidBy"
            className="block mb-1 text-gray-700 font-medium text-sm"
          >
            Paid By
          </label>
          <select
            id="paidBy"
            value={paidBy}
            onChange={(e) => setPaidBy(e.target.value)}
            className="w-full px-3 py-2 border-2 border-gray-200 rounded-md text-base transition-colors focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="">Select person...</option>
            {people.map((person) => (
              <option key={person} value={person}>
                {person}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label className="block mb-1 text-gray-700 font-medium text-sm">
            Split Type
          </label>
          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 cursor-pointer px-1 py-1 rounded transition-colors hover:bg-gray-50">
              <input
                type="radio"
                value="equal"
                name="splitType"
                checked={splitType === 'equal'}
                onChange={() => handleSplitTypeChange('equal')}
                className="cursor-pointer"
              />
              <span>Equal Split</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer px-1 py-1 rounded transition-colors hover:bg-gray-50">
              <input
                type="radio"
                value="custom"
                name="splitType"
                checked={splitType === 'custom'}
                onChange={() => handleSplitTypeChange('custom')}
                className="cursor-pointer"
              />
              <span>Custom Amounts</span>
            </label>
          </div>
        </div>

        <div className="mb-4">
          <label className="block mb-1 text-gray-700 font-medium text-sm">
            Split Between
          </label>
          <div className="flex flex-col gap-2">
            {people.map((person) => (
              <div
                key={person}
                className="flex items-center justify-between p-2 bg-gray-50 rounded mb-1"
              >
                <label className="flex items-center gap-2 cursor-pointer flex-1">
                  <input
                    type="checkbox"
                    checked={splitBetween.includes(person)}
                    onChange={() => handleSplitToggle(person)}
                    className="cursor-pointer"
                  />
                  <span>{person}</span>
                </label>
                {/* custom amount input field (only shown for custom split type) */}
                {splitType === 'custom' && splitBetween.includes(person) && (
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={customAmounts[person] || ''}
                    onChange={(e) => handleCustomAmountChange(person, e.target.value)}
                    placeholder="0.00"
                    className="w-24 px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                )}
              </div>
            ))}
          </div>
          {/* display per-person share for equal split */}
          {splitType === 'equal' && splitBetween.length > 0 && amount && (
            <p className="text-sm text-gray-600 mt-2">
              Each person pays: ${(parseFloat(amount) / splitBetween.length).toFixed(2)}
            </p>
          )}
        </div>

        {/* disable button when insufficient people */}
        <button
          type="submit"
          disabled={people.length < 2}
          className={`w-full px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-1 ${
            people.length < 2
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-indigo-500 text-white cursor-pointer hover:bg-indigo-600 hover:-translate-y-px'
          }`}
        >
          Add Expense
        </button>
      </form>
    </div>
  );
}

export default ExpenseForm;
