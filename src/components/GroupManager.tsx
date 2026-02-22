import { useState } from 'react';
import type { Group, Member } from '../types';

interface Props {
  groups: Group[];
  selectedGroupId: string | null;
  onSelectGroup: (id: string) => void;
  onCreateGroup: (group: Group) => void;
  onAddMember: (groupId: string, member: Member) => void;
}

export default function GroupManager({
  groups,
  selectedGroupId,
  onSelectGroup,
  onCreateGroup,
  onAddMember,
}: Props) {
  const [newGroupName, setNewGroupName] = useState('');
  const [newMemberName, setNewMemberName] = useState('');

  const selectedGroup = groups.find((g) => g.id === selectedGroupId) ?? null;

  function handleCreateGroup(e: React.FormEvent) {
    e.preventDefault();
    const name = newGroupName.trim();
    if (!name) return;
    onCreateGroup({ id: crypto.randomUUID(), name, members: [] });
    setNewGroupName('');
  }

  function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedGroupId) return;
    const name = newMemberName.trim();
    if (!name) return;
    onAddMember(selectedGroupId, { id: crypto.randomUUID(), name });
    setNewMemberName('');
  }

  return (
    <div className="card">
      <h2>Groups</h2>

      <form onSubmit={handleCreateGroup} className="inline-form">
        <input
          type="text"
          placeholder="New group name"
          value={newGroupName}
          onChange={(e) => setNewGroupName(e.target.value)}
        />
        <button type="submit">Create Group</button>
      </form>

      {groups.length === 0 && <p className="muted">No groups yet. Create one above.</p>}

      <ul className="group-list">
        {groups.map((g) => (
          <li
            key={g.id}
            className={g.id === selectedGroupId ? 'selected' : ''}
            onClick={() => onSelectGroup(g.id)}
          >
            <span className="group-name">{g.name}</span>
            <span className="badge">{g.members.length} members</span>
          </li>
        ))}
      </ul>

      {selectedGroup && (
        <div className="member-section">
          <h3>Members of &ldquo;{selectedGroup.name}&rdquo;</h3>
          {selectedGroup.members.length === 0 && (
            <p className="muted">No members yet.</p>
          )}
          <ul className="member-list">
            {selectedGroup.members.map((m) => (
              <li key={m.id}>{m.name}</li>
            ))}
          </ul>

          <form onSubmit={handleAddMember} className="inline-form">
            <input
              type="text"
              placeholder="Member name"
              value={newMemberName}
              onChange={(e) => setNewMemberName(e.target.value)}
            />
            <button type="submit">Add Member</button>
          </form>
        </div>
      )}
    </div>
  );
}
