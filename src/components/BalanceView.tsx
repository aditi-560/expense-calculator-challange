import { Expense } from '../types';

import { calculateBalances, calculateTotalSpending, simplifyDebts } from '../utils/calculations';

//  component communication
interface BalanceViewProps {
  people: string[];
  expenses: Expense[];
}

function BalanceView({ people, expenses }: BalanceViewProps) {
  // calculation of balances by util function
  const balances = calculateBalances(people, expenses);
  const totalSpending = calculateTotalSpending(expenses);
  // calculation of simplified debt transactions
  const simplifiedDebts = simplifyDebts(balances);
  // check if all balances are settled (within 0.01 threshold for floating point precision)
  const allSettled = Object.values(balances).every(balance => Math.abs(balance) < 0.01);

  // helper function for determining balance status and styling
  const getBalanceStatus = (balance: number) => {
    if (Math.abs(balance) < 0.01) {
      return { text: 'settled up', color: 'text-gray-600', bgColor: 'bg-gray-100' };
    } else if (balance > 0) {
      return { text: 'owed', color: 'text-green-700', bgColor: 'bg-green-100' };
    } else {
      return { text: 'owes', color: 'text-red-700', bgColor: 'bg-red-100' };
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 mb-6 shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
      <h2 className="text-gray-700 mb-4 text-2xl border-b-2 border-gray-200 pb-2">
        💰 Balances
      </h2>

      {/* display total group spending calculated from all expenses */}
      <div className="flex justify-between items-center p-4 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-lg mb-6">
        <span>Total Group Spending:</span>
        <strong className="text-2xl">${totalSpending.toFixed(2)}</strong>
      </div>

      <div className="mb-6">
        <h3 className="text-gray-600 my-2 text-lg">Individual Balances</h3>
        {people.length === 0 ? (
          <p className="text-center text-gray-400 py-4 italic">
            Add people to see balances
          </p>
        ) : (
          people.map((person) => {
            // get balance for each person and determine thier status
            const balance = balances[person] || 0;
            const status = getBalanceStatus(balance);
            return (
              <div
                key={person}
                className={`flex justify-between items-center px-3 py-3 mb-2 rounded-md transition-all hover:translate-x-1 border ${status.bgColor} border-gray-300`}
              >
                <span className="font-medium text-gray-800">{person}</span>
                <span className="flex items-center gap-2">
                  {/*display status (owed/owes/settled) */}
                  <span className={`${status.color} text-sm`}>{status.text}</span>
                  {/* display balance amount with + sign for positive balances */}
                  <strong className={`${status.color} text-lg`}>
                    {balance > 0 ? '+' : ''}${balance.toFixed(2)}
                  </strong>
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* display simplified debt settlements (minimized transactions) */}
      {simplifiedDebts.length > 0 && (
        <div className="mb-6">
          <h3 className="text-gray-600 my-2 text-lg">Suggested Settlements</h3>
          <div className="space-y-2">
            {simplifiedDebts.map((debt, index) => (
              <div
                key={index}
                className="flex justify-between items-center px-3 py-2 bg-blue-50 border border-blue-200 rounded-md"
              >
                <span className="text-gray-700">
                  <span className="font-medium">{debt.from}</span> pays{' '}
                  <span className="font-medium">{debt.to}</span>
                </span>
                <strong className="text-blue-700">${debt.amount.toFixed(2)}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* success message  */}
      {allSettled && expenses.length > 0 && (
        <div className="text-center py-4 bg-green-100 rounded-lg text-green-900 font-medium">
          <p>✅ All balances are settled!</p>
        </div>
      )}

      {/* empty state message when no expenses exist */}
      {expenses.length === 0 && (
        <div className="text-center py-4 bg-gray-100 rounded-lg text-gray-600">
          <p>Add expenses to see balances</p>
        </div>
      )}
    </div>
  );
}

export default BalanceView;
