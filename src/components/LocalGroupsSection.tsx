/**
 * File: src/components/LocalGroupsSection.tsx
 * Purpose: UI section for creating/joining local accountability groups via
 * invite code and viewing live XP/streak leaderboards pulled from the user's
 * existing useChopwellStore stats.
 */



import React, { useState } from 'react';
import { Flame, MapPin, Plus, Trophy, Users } from 'lucide-react';
import { useChopwellExtensionsStore } from '../store/useChopwellExtensionsStore';
import { useChopwellStore } from '../store/useChopwellStore';

export const LocalGroupsSection: React.FC = () => {
  const { profile, userXP, userStreak, showToast } = useChopwellStore();
  const { groups, joinedGroupIds, createGroup, joinGroupByCode, leaveGroup } =
    useChopwellExtensionsStore();

  const [showCreate, setShowCreate] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [inviteInput, setInviteInput] = useState('');

  const myName = profile?.name?.trim() || 'You';
  const joinedGroups = groups.filter((g) => joinedGroupIds.includes(g.id));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    const created = createGroup(groupName, location, description);
    setGroupName('');
    setLocation('');
    setDescription('');
    setShowCreate(false);
    showToast({
      message: `Created ${created.name}`,
      subtext: `Invite code: ${created.inviteCode}`,
      tone: 'success',
    });
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteInput.trim()) return;
    const res = joinGroupByCode(inviteInput);
    showToast({ message: res.message, tone: res.ok ? 'success' : 'info' });
    if (res.ok) setInviteInput('');
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-[var(--cw-primary)]" />
          <h3 className="text-base font-semibold">Local Groups & Leaderboard</h3>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--cw-primary)] text-white"
        >
          <Plus className="w-3.5 h-3.5" />
          New group
        </button>
      </div>

      {/* Join by code */}
      <form onSubmit={handleJoin} className="flex gap-2">
        <input
          type="text"
          value={inviteInput}
          onChange={(e) => setInviteInput(e.target.value)}
          placeholder="Enter invite code (e.g. CHOP26)"
          className="flex-1 px-3 py-2 rounded-xl bg-[var(--cw-surface)] border border-[var(--cw-border)] text-sm outline-none"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-[var(--cw-surface-muted)] border border-[var(--cw-border)] text-sm font-medium"
        >
          Join
        </button>
      </form>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="p-4 rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] space-y-2.5"
        >
          <input
            type="text"
            required
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="Group name (e.g. Hall 3 Accountability)"
            className="w-full px-3 py-2 rounded-xl bg-[var(--cw-surface-muted)] text-sm outline-none"
          />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (e.g. Lagos, Ibadan)"
            className="w-full px-3 py-2 rounded-xl bg-[var(--cw-surface-muted)] text-sm outline-none"
          />
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description"
            className="w-full px-3 py-2 rounded-xl bg-[var(--cw-surface-muted)] text-sm outline-none"
          />
          <button
            type="submit"
            className="w-full py-2 rounded-xl bg-[var(--cw-primary)] text-white text-sm font-semibold"
          >
            Create Group
          </button>
        </form>
      )}

      {joinedGroups.length === 0 ? (
        <div className="p-4 rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] text-sm text-[var(--cw-ink-muted)]">
          You haven’t joined a local group yet. Create one or enter an invite code above.
        </div>
      ) : (
        joinedGroups.map((group) => {
          const ranked = [
            ...group.members,
            {
              id: 'current-user',
              name: myName,
              xp: userXP.totalXP,
              mealStreak: userStreak.mealLoggingStreak,
              waterStreak: userStreak.waterStreak,
              isCurrentUser: true,
            },
          ].sort((a, b) => b.xp - a.xp);

          return (
            <div
              key={group.id}
              className="p-4 rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-semibold text-sm">{group.name}</h4>
                  <p className="text-xs text-[var(--cw-ink-muted)] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" />
                    {group.location} · Code:{' '}
                    <span className="font-mono font-semibold text-[var(--cw-ink)]">
                      {group.inviteCode}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => leaveGroup(group.id)}
                  className="text-xs text-[var(--cw-ink-muted)] hover:text-red-500"
                >
                  Leave
                </button>
              </div>

              <div className="space-y-1.5">
                {ranked.map((member, index) => (
                  <div
                    key={member.id}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-sm ${
                      member.isCurrentUser
                        ? 'bg-[var(--cw-primary-soft)] font-semibold'
                        : 'bg-[var(--cw-surface-muted)]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-5 text-center text-xs tabular-nums text-[var(--cw-ink-muted)]">
                        {index === 0 ? (
                          <Trophy className="w-4 h-4 text-amber-500 inline" />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <span>
                        {member.name}
                        {member.isCurrentUser ? ' (You)' : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs tabular-nums">
                      <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400">
                        <Flame className="w-3.5 h-3.5" />
                        {member.mealStreak}d
                      </span>
                      <span>{member.xp} XP</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })
      )}
    </section>
  );
};