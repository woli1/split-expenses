import { describe, it, expect } from 'vitest';
import { calculateBalances, parseCSV, parseJSON } from '../utils/calculations';
import type { Expense, Member } from '../types';

const members: Member[] = [
  { id: 'alice', name: 'Alice' },
  { id: 'bob', name: 'Bob' },
  { id: 'charlie', name: 'Charlie' },
];

const membersByName: Record<string, string> = {
  Alice: 'alice',
  Bob: 'bob',
  Charlie: 'charlie',
};

describe('calculateBalances', () => {
  it('returns empty array when no expenses', () => {
    expect(calculateBalances([], members)).toEqual([]);
  });

  it('calculates a simple two-person split', () => {
    const expenses: Expense[] = [
      {
        id: '1',
        groupId: 'g1',
        description: 'Lunch',
        amount: 20,
        paidBy: 'alice',
        participants: ['alice', 'bob'],
        date: '2024-01-01',
      },
    ];
    const balances = calculateBalances(expenses, members);
    expect(balances).toHaveLength(1);
    expect(balances[0]).toEqual({ from: 'bob', to: 'alice', amount: 10 });
  });

  it('calculates a three-person split evenly', () => {
    const expenses: Expense[] = [
      {
        id: '2',
        groupId: 'g1',
        description: 'Dinner',
        amount: 60,
        paidBy: 'alice',
        participants: ['alice', 'bob', 'charlie'],
        date: '2024-01-01',
      },
    ];
    const balances = calculateBalances(expenses, members);
    expect(balances).toHaveLength(2);
    const total = balances.reduce((sum, b) => sum + b.amount, 0);
    expect(total).toBeCloseTo(40, 2);
    expect(balances.every((b) => b.to === 'alice')).toBe(true);
  });

  it('simplifies debts between members', () => {
    const expenses: Expense[] = [
      {
        id: '3',
        groupId: 'g1',
        description: 'Groceries',
        amount: 30,
        paidBy: 'alice',
        participants: ['alice', 'bob'],
        date: '2024-01-01',
      },
      {
        id: '4',
        groupId: 'g1',
        description: 'Taxi',
        amount: 10,
        paidBy: 'bob',
        participants: ['alice', 'bob'],
        date: '2024-01-01',
      },
    ];
    const balances = calculateBalances(expenses, members);
    // alice paid 15 for bob, bob paid 5 for alice → net bob owes alice 10
    expect(balances).toHaveLength(1);
    expect(balances[0]).toEqual({ from: 'bob', to: 'alice', amount: 10 });
  });

  it('handles expense where payer is sole participant (no debt)', () => {
    const expenses: Expense[] = [
      {
        id: '5',
        groupId: 'g1',
        description: 'Solo coffee',
        amount: 5,
        paidBy: 'alice',
        participants: ['alice'],
        date: '2024-01-01',
      },
    ];
    expect(calculateBalances(expenses, members)).toEqual([]);
  });
});

describe('parseCSV', () => {
  it('parses valid CSV into expenses', () => {
    const csv = `description,amount,paidBy,participants\nDinner,60,Alice,"Alice,Bob,Charlie"`;
    const expenses = parseCSV(csv, 'g1', membersByName);
    expect(expenses).toHaveLength(1);
    expect(expenses[0].description).toBe('Dinner');
    expect(expenses[0].amount).toBe(60);
    expect(expenses[0].paidBy).toBe('alice');
    expect(expenses[0].participants).toContain('alice');
    expect(expenses[0].participants).toContain('bob');
    expect(expenses[0].participants).toContain('charlie');
  });

  it('skips rows with unknown members', () => {
    const csv = `description,amount,paidBy,participants\nDinner,60,Unknown,"Alice,Bob"`;
    const expenses = parseCSV(csv, 'g1', membersByName);
    expect(expenses).toHaveLength(0);
  });

  it('returns empty array for header-only CSV', () => {
    const csv = 'description,amount,paidBy,participants';
    expect(parseCSV(csv, 'g1', membersByName)).toEqual([]);
  });
});

describe('parseJSON', () => {
  it('parses valid JSON array into expenses', () => {
    const json = JSON.stringify([
      { description: 'Hotel', amount: 150, paidBy: 'Bob', participants: ['Alice', 'Bob'] },
    ]);
    const expenses = parseJSON(json, 'g1', membersByName);
    expect(expenses).toHaveLength(1);
    expect(expenses[0].amount).toBe(150);
    expect(expenses[0].paidBy).toBe('bob');
  });

  it('returns empty array for invalid JSON', () => {
    expect(parseJSON('not json', 'g1', membersByName)).toEqual([]);
  });

  it('returns empty array for non-array JSON', () => {
    expect(parseJSON('{"key":"value"}', 'g1', membersByName)).toEqual([]);
  });

  it('accepts participants as comma-separated string', () => {
    const json = JSON.stringify([
      { description: 'Lunch', amount: 30, paidBy: 'Alice', participants: 'Alice,Bob' },
    ]);
    const expenses = parseJSON(json, 'g1', membersByName);
    expect(expenses).toHaveLength(1);
    expect(expenses[0].participants).toContain('alice');
    expect(expenses[0].participants).toContain('bob');
  });
});
