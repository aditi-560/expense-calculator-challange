import { useState } from 'react';
import { Expense } from '../types';

// Added: Props interface for component communication
interface ExpenseListProps {
  expenses: Expense[];
  onDeleteExpense: (id: number) => void;
}

function ExpenseList({ expenses, onDeleteExpense }: ExpenseListProps) {
  // Added: State to track which expenses are expanded to show details
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Added: Toggle expand/collapse for expense details
  const toggleExpand = (id: number) => {
    const newExpanded = new Set(expandedIds);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedIds(newExpanded);
  };

  // Added: Delete expense handler with confirmation dialog
  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation(); // Added: Prevent triggering expand when clicking delete
    if (window.confirm('Are you sure you want to delete this expense?')) {
      onDeleteExpense(id);
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 mb-6 shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
      <h2 className="text-gray-700 mb-4 text-2xl border-b-2 border-gray-200 pb-2">
        📝 Expense History
      </h2>

      {expenses.length === 0 ? (
        <p className="text-center text-gray-400 py-8 italic">
          No expenses added yet. Add your first expense to get started!
        </p>
      ) : (
        <div>
          {expenses.map((expense) => {
            // Added: Check if this expense is expanded
            const isExpanded = expandedIds.has(expense.id);
            // Added: Calculate per-person share for equal splits
            const sharePerPerson =
              expense.splitType === 'equal'
                ? expense.amount / expense.splitBetween.length
                : null;

            return (
              <div
                key={expense.id}
                className="bg-gray-50 rounded-lg mb-4 border border-gray-200 overflow-hidden"
              >
                {/* Added: Click handler to expand/collapse expense details */}
                <div
                  className="p-4 flex justify-between items-center cursor-pointer transition-colors hover:bg-gray-100"
                  onClick={() => toggleExpand(expense.id)}
                >
                  <div className="flex-1 min-w-0">
                    <h4 className="text-gray-800 mb-1 text-lg truncate">
                      {expense.description}
                    </h4>
                    <div className="flex flex-wrap gap-4 text-gray-600 text-sm">
                      <span>{formatDate(expense.date)}</span>
                      <span>Paid by {expense.paidBy}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 ml-4">
                    <span className="text-xl font-semibold text-gray-700 whitespace-nowrap">
                      ${expense.amount.toFixed(2)}
                    </span>
                    {/* Added: Delete button with confirmation */}
                    <button
                      onClick={(e) => handleDelete(expense.id, e)}
                      className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600 transition-colors"
                      aria-label="Delete expense"
                    >
                      🗑️
                    </button>
                    {/* Added: Expand/collapse indicator button */}
                    <button
                      className="bg-transparent text-gray-600 px-2 py-1 transition-transform"
                      aria-label={isExpanded ? 'Collapse' : 'Expand'}
                    >
                      {isExpanded ? '▼' : '▶'}
                    </button>
                  </div>
                </div>

                {/* Added: Expandable details section showing split information */}
                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-gray-200 pt-4 bg-white">
                    <div className="space-y-2">
                      <div>
                        <span className="font-medium text-gray-700">Split Type: </span>
                        <span className="text-gray-600">
                          {expense.splitType === 'equal' ? 'Equal Split' : 'Custom Amounts'}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Split Between: </span>
                        <span className="text-gray-600">
                          {expense.splitBetween.join(', ')}
                        </span>
                      </div>
                      {/* Added: Detailed breakdown of split amounts per person */}
                      <div className="mt-3">
                        <span className="font-medium text-gray-700 block mb-2">Split Details:</span>
                        <div className="space-y-1">
                          {expense.splitBetween.map((person) => {
                            // Added: Calculate amount based on split type (equal or custom)
                            const amount =
                              expense.splitType === 'equal'
                                ? sharePerPerson!
                                : expense.customAmounts?.[person] || 0;
                            return (
                              <div
                                key={person}
                                className="flex justify-between items-center px-2 py-1 bg-gray-50 rounded"
                              >
                                <span className="text-gray-700">{person}</span>
                                <span className="text-gray-600 font-medium">
                                  ${amount.toFixed(2)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="text-center p-4 bg-gray-50 rounded-lg text-gray-700">
        <p>
          Total Expenses: <strong>{expenses.length}</strong>
        </p>
      </div>
    </div>
  );
}

export default ExpenseList;
