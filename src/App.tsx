import { useState, useEffect } from 'react';
import type { Group, Member, Expense } from './types';
import GroupManager from './components/GroupManager';
import ExpenseForm from './components/ExpenseForm';
import ImportExpenses from './components/ImportExpenses';
import BalanceSummary from './components/BalanceSummary';
import './App.css';

type Tab = 'groups' | 'add' | 'import' | 'summary';

const STORAGE_KEY_GROUPS = 'split-expenses:groups';
const STORAGE_KEY_EXPENSES = 'split-expenses:expenses';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [groups, setGroups] = useState<Group[]>(() =>
    loadFromStorage<Group[]>(STORAGE_KEY_GROUPS, [])
  );
  const [expenses, setExpenses] = useState<Expense[]>(() =>
    loadFromStorage<Expense[]>(STORAGE_KEY_EXPENSES, [])
  );
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('groups');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_GROUPS, JSON.stringify(groups));
  }, [groups]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_EXPENSES, JSON.stringify(expenses));
  }, [expenses]);

  // Auto-select group if only one exists
  useEffect(() => {
    if (groups.length === 1 && !selectedGroupId) {
      setSelectedGroupId(groups[0].id);
    }
  }, [groups, selectedGroupId]);

  function handleCreateGroup(group: Group) {
    setGroups((prev) => [...prev, group]);
    setSelectedGroupId(group.id);
  }

  function handleAddMember(groupId: string, member: Member) {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId ? { ...g, members: [...g.members, member] } : g
      )
    );
  }

  function handleAddExpense(expense: Expense) {
    setExpenses((prev) => [...prev, expense]);
  }

  function handleImport(imported: Expense[]) {
    setExpenses((prev) => [...prev, ...imported]);
  }

  function handleDeleteExpense(id: string) {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }

  const selectedGroup = groups.find((g) => g.id === selectedGroupId) ?? null;

  const tabs: { id: Tab; label: string }[] = [
    { id: 'groups', label: '👥 Groups' },
    { id: 'add', label: '➕ Add Expense' },
    { id: 'import', label: '📂 Import' },
    { id: 'summary', label: '📊 Summary' },
  ];

  return (
    <div className="app">
      <header className="app-header">
        <h1>💸 Shared Expenses</h1>
        {selectedGroup && (
          <span className="current-group">Group: {selectedGroup.name}</span>
        )}
      </header>

      <nav className="tab-nav">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={activeTab === tab.id ? 'tab active' : 'tab'}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="app-main">
        {activeTab === 'groups' && (
          <GroupManager
            groups={groups}
            selectedGroupId={selectedGroupId}
            onSelectGroup={setSelectedGroupId}
            onCreateGroup={handleCreateGroup}
            onAddMember={handleAddMember}
          />
        )}

        {activeTab === 'add' && (
          <div className="card">
            <h2>Add Expense</h2>
            {!selectedGroup ? (
              <p className="muted">
                Please select or create a group first.{' '}
                <button className="link-btn" onClick={() => setActiveTab('groups')}>
                  Go to Groups
                </button>
              </p>
            ) : (
              <ExpenseForm group={selectedGroup} onAddExpense={handleAddExpense} />
            )}
          </div>
        )}

        {activeTab === 'import' && (
          <div className="card">
            <h2>Import Expenses</h2>
            {!selectedGroup ? (
              <p className="muted">
                Please select or create a group first.{' '}
                <button className="link-btn" onClick={() => setActiveTab('groups')}>
                  Go to Groups
                </button>
              </p>
            ) : (
              <ImportExpenses group={selectedGroup} onImport={handleImport} />
            )}
          </div>
        )}

        {activeTab === 'summary' && (
          <>
            {!selectedGroup ? (
              <div className="card">
                <p className="muted">
                  Please select or create a group first.{' '}
                  <button className="link-btn" onClick={() => setActiveTab('groups')}>
                    Go to Groups
                  </button>
                </p>
              </div>
            ) : (
              <BalanceSummary
                group={selectedGroup}
                expenses={expenses}
                onDeleteExpense={handleDeleteExpense}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
