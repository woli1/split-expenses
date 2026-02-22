import { useState } from 'react';
import type { Expense, Group } from '../types';
import { parseCSV, parseJSON } from '../utils/calculations';

interface Props {
  group: Group;
  onImport: (expenses: Expense[]) => void;
}

export default function ImportExpenses({ group, onImport }: Props) {
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const membersByName: Record<string, string> = {};
  for (const m of group.members) {
    membersByName[m.name] = m.id;
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus(null);
    setError(null);

    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      let expenses: Expense[] = [];

      if (file.name.endsWith('.json')) {
        expenses = parseJSON(text, group.id, membersByName);
      } else {
        expenses = parseCSV(text, group.id, membersByName);
      }

      if (expenses.length === 0) {
        setError(
          'No valid expenses found. Check that member names match exactly and the format is correct.'
        );
      } else {
        onImport(expenses);
        setStatus(`Successfully imported ${expenses.length} expense(s).`);
      }
    };
    reader.readAsText(file);
    // reset input so same file can be re-uploaded
    e.target.value = '';
  }

  return (
    <div className="import-section">
      <h3>Import from CSV or JSON</h3>
      <p className="muted">
        <strong>CSV format:</strong> description, amount, paidBy, participants
        <br />
        Example row: <code>Dinner,60,Alice,"Alice,Bob,Charlie"</code>
      </p>
      <p className="muted">
        <strong>JSON format:</strong> array of objects with fields{' '}
        <code>description</code>, <code>amount</code>, <code>paidBy</code>,{' '}
        <code>participants</code> (array or comma-separated string).
      </p>

      {group.members.length === 0 ? (
        <p className="muted">Add members to the group before importing expenses.</p>
      ) : (
        <label className="file-upload-label">
          <input type="file" accept=".csv,.json" onChange={handleFile} />
          Choose CSV or JSON file
        </label>
      )}

      {status && <p className="success-msg">{status}</p>}
      {error && <p className="error-msg">{error}</p>}
    </div>
  );
}
