import type { Expense, Group, Balance } from '../types';
import { calculateBalances } from '../utils/calculations';

interface Props {
  group: Group;
  expenses: Expense[];
  onDeleteExpense: (id: string) => void;
}

export default function BalanceSummary({ group, expenses, onDeleteExpense }: Props) {
  const groupExpenses = expenses.filter((e) => e.groupId === group.id);
  const balances: Balance[] = calculateBalances(groupExpenses, group.members);

  function memberName(id: string): string {
    return group.members.find((m) => m.id === id)?.name ?? id;
  }

  return (
    <div>
      <div className="card">
        <h2>Balance Summary</h2>
        {balances.length === 0 ? (
          <p className="muted">
            {groupExpenses.length === 0
              ? 'No expenses recorded yet.'
              : 'All settled up! No one owes anything.'}
          </p>
        ) : (
          <ul className="balance-list">
            {balances.map((b, i) => (
              <li key={i} className="balance-item">
                <span className="debtor">{memberName(b.from)}</span>
                <span className="arrow"> owes </span>
                <span className="creditor">{memberName(b.to)}</span>
                <span className="balance-amount">${b.amount.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card">
        <h2>Expenses ({groupExpenses.length})</h2>
        {groupExpenses.length === 0 ? (
          <p className="muted">No expenses yet.</p>
        ) : (
          <table className="expense-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Paid by</th>
                <th>Split between</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {groupExpenses
                .slice()
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((e) => (
                  <tr key={e.id}>
                    <td>{e.date}</td>
                    <td>{e.description}</td>
                    <td>${e.amount.toFixed(2)}</td>
                    <td>{memberName(e.paidBy)}</td>
                    <td>{e.participants.map(memberName).join(', ')}</td>
                    <td>
                      <button
                        className="btn-danger-sm"
                        onClick={() => onDeleteExpense(e.id)}
                        title="Delete expense"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
