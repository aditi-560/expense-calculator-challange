import { useState, FormEvent } from 'react';

// component communication
interface PeopleManagerProps {
  people: string[];
  onAddPerson: (name: string) => boolean;
  onRemovePerson: (name: string) => boolean;
}

function PeopleManager({ people, onAddPerson, onRemovePerson }: PeopleManagerProps) {
  // use state for form input and user feedback messages
  const [name, setName] = useState('');
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // form submission handler with validation
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    
    // validation
    if (!trimmedName) {
      setMessage({ text: 'Please enter a name', type: 'error' });
      return;
    }

    // call parent handler and provide user feedback
    const success = onAddPerson(trimmedName);
    if (success) {
      setName(''); // clear form after successful addition
      setMessage({ text: `${trimmedName} added successfully!`, type: 'success' });
      setTimeout(() => setMessage(null), 3000); // auto-dismiss message after 3 seconds
    } else {
      setMessage({ text: 'Person already exists or name is invalid', type: 'error' });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  // remove person handler with feedback
  const handleRemove = (personName: string) => {
    const success = onRemovePerson(personName);
    if (success) {
      setMessage({ text: `${personName} removed successfully!`, type: 'success' });
      setTimeout(() => setMessage(null), 3000);
    } else {
      // error message when person cannot be removed (involved in expenses)
      setMessage({ 
        text: `Cannot remove ${personName}. They are involved in expenses.`, 
        type: 'error' 
      });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 mb-6 shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
      <h2 className="text-gray-700 mb-4 text-2xl border-b-2 border-gray-200 pb-2">
        👥 Manage People
      </h2>

      {/* form submission handler and controlled input */}
      <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter person's name"
          className="flex-1 px-3 py-2 border-2 border-gray-200 rounded-md text-base transition-colors focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-indigo-500 text-white rounded-md text-sm font-medium cursor-pointer transition-all hover:bg-indigo-600 hover:-translate-y-px"
        >
          Add Person
        </button>
      </form>

      {/* user feedback message display*/}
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

      <div className="mt-4">
        <h3 className="text-gray-600 my-2 text-lg">
          Current Members ({people.length})
        </h3>
        {people.length === 0 ? (
          <p className="text-center text-gray-400 py-8 italic">
            No people added yet
          </p>
        ) : (
          <ul className="list-none mt-2">
            {people.map((person) => (
              <li
                key={person}
                className="flex justify-between items-center p-2 mb-1 bg-gray-50 rounded transition-colors hover:bg-gray-100"
              >
                <span className="font-medium text-gray-800">{person}</span>
                {/* remove button*/}
                <button
                  onClick={() => handleRemove(person)}
                  className="bg-transparent text-red-500 px-1 py-1 text-sm border border-transparent transition-colors hover:bg-red-100 hover:border-red-300 rounded"
                  aria-label={`Remove ${person}`}
                >
                  ❌
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {people.length < 2 && (
        <p className="bg-red-100 text-red-900 px-3 py-3 rounded-md mt-4 flex items-center gap-2">
          ⚠️ Add at least 2 people to start tracking expenses
        </p>
      )}
    </div>
  );
}

export default PeopleManager;
