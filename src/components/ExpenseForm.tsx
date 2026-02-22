import { useState } from 'react';
import type { Expense, Group } from '../types';

interface Props {
  group: Group;
  onAddExpense: (expense: Expense) => void;
}

export default function ExpenseForm({ group, onAddExpense }: Props) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(group.members[0]?.id ?? '');
  const [participants, setParticipants] = useState<string[]>(
    group.members.map((m) => m.id)
  );
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  function toggleParticipant(id: string) {
    setParticipants((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!description.trim() || isNaN(parsedAmount) || parsedAmount <= 0) return;
    if (!paidBy || participants.length === 0) return;

    onAddExpense({
      id: crypto.randomUUID(),
      groupId: group.id,
      description: description.trim(),
      amount: parsedAmount,
      paidBy,
      participants,
      date,
    });

    setDescription('');
    setAmount('');
    setParticipants(group.members.map((m) => m.id));
    setPaidBy(group.members[0]?.id ?? '');
    setDate(new Date().toISOString().split('T')[0]);
  }

  if (group.members.length === 0) {
    return <p className="muted">Add members to the group before adding expenses.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="expense-form">
      <div className="form-row">
        <label>
          Description
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Dinner"
            required
          />
        </label>

        <label>
          Amount ($)
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            required
          />
        </label>

        <label>
          Date
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
      </div>

      <div className="form-row">
        <label>
          Paid by
          <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
            {group.members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>

        <fieldset className="participants-fieldset">
          <legend>Split between</legend>
          <div className="checkbox-group">
            {group.members.map((m) => (
              <label key={m.id} className="checkbox-label">
                <input
                  type="checkbox"
                  checked={participants.includes(m.id)}
                  onChange={() => toggleParticipant(m.id)}
                />
                {m.name}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <button type="submit" className="btn-primary">
        Add Expense
      </button>
    </form>
  );
}
