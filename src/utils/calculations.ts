import type { Expense, Balance, Member } from '../types';

/**
 * Calculates simplified balances for a list of expenses.
 * Returns a list of Balance records: "from owes to amount".
 */
export function calculateBalances(expenses: Expense[], members: Member[]): Balance[] {
  // net[memberId] = positive means they are owed money, negative means they owe money
  const net: Record<string, number> = {};

  for (const member of members) {
    net[member.id] = 0;
  }

  for (const expense of expenses) {
    const share = expense.amount / expense.participants.length;
    for (const participantId of expense.participants) {
      if (participantId === expense.paidBy) continue;
      net[expense.paidBy] = (net[expense.paidBy] ?? 0) + share;
      net[participantId] = (net[participantId] ?? 0) - share;
    }
  }

  // Simplify debts: greedily match largest creditor with largest debtor
  const balances: Balance[] = [];
  const creditors = Object.entries(net)
    .filter(([, v]) => v > 0.005)
    .map(([id, amount]) => ({ id, amount }));
  const debtors = Object.entries(net)
    .filter(([, v]) => v < -0.005)
    .map(([id, amount]) => ({ id, amount: -amount }));

  let ci = 0;
  let di = 0;

  while (ci < creditors.length && di < debtors.length) {
    const creditor = creditors[ci];
    const debtor = debtors[di];
    const settled = Math.min(creditor.amount, debtor.amount);

    balances.push({
      from: debtor.id,
      to: creditor.id,
      amount: Math.round(settled * 100) / 100,
    });

    creditor.amount -= settled;
    debtor.amount -= settled;

    if (creditor.amount < 0.005) ci++;
    if (debtor.amount < 0.005) di++;
  }

  return balances;
}

/**
 * Parses CSV text into Expense objects for a given group.
 * Expected columns: description, amount, paidBy (name), participants (comma-separated names)
 */
export function parseCSV(
  csvText: string,
  groupId: string,
  membersByName: Record<string, string>
): Expense[] {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];

  const expenses: Expense[] = [];
  // skip header row (index 0)
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const cols = parseCSVLine(line);
    if (cols.length < 4) continue;

    const [description, amountStr, paidByName, participantsStr] = cols;
    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount <= 0) continue;

    const paidById = membersByName[paidByName.trim()];
    if (!paidById) continue;

    const participantNames = participantsStr.split(',').map((n) => n.trim());
    const participantIds = participantNames
      .map((name) => membersByName[name])
      .filter(Boolean) as string[];

    if (participantIds.length === 0) continue;

    expenses.push({
      id: crypto.randomUUID(),
      groupId,
      description: description.trim(),
      amount,
      paidBy: paidById,
      participants: participantIds,
      date: new Date().toISOString().split('T')[0],
    });
  }

  return expenses;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

/**
 * Parses JSON text into Expense objects for a given group.
 * Expected format: array of { description, amount, paidBy (name), participants (array of names or comma-separated string) }
 */
export function parseJSON(
  jsonText: string,
  groupId: string,
  membersByName: Record<string, string>
): Expense[] {
  let data: unknown;
  try {
    data = JSON.parse(jsonText);
  } catch {
    return [];
  }

  if (!Array.isArray(data)) return [];

  return data
    .map((item: unknown): Expense | null => {
      if (typeof item !== 'object' || item === null) return null;
      const row = item as Record<string, unknown>;

      const description = String(row.description ?? '').trim();
      const amount = parseFloat(String(row.amount ?? ''));
      const paidByName = String(row.paidBy ?? '').trim();

      if (!description || isNaN(amount) || amount <= 0 || !paidByName) return null;

      const paidById = membersByName[paidByName];
      if (!paidById) return null;

      let participantNames: string[] = [];
      if (Array.isArray(row.participants)) {
        participantNames = (row.participants as unknown[]).map((n) => String(n).trim());
      } else if (typeof row.participants === 'string') {
        participantNames = row.participants.split(',').map((n: string) => n.trim());
      }

      const participantIds = participantNames
        .map((name) => membersByName[name])
        .filter(Boolean) as string[];

      if (participantIds.length === 0) return null;

      return {
        id: crypto.randomUUID(),
        groupId,
        description,
        amount,
        paidBy: paidById,
        participants: participantIds,
        date: new Date().toISOString().split('T')[0],
      };
    })
    .filter((e): e is Expense => e !== null);
}
