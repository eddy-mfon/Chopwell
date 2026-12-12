import React, { useState } from 'react';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Download,
  HelpCircle,
  MessageSquare,
  Moon,
  ShieldCheck,
  Sun,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useChopwellStore } from '../store/useChopwellStore';
import { ActivityLevel, PrimaryGoalType } from '../types/models';

export const ProfileScreen: React.FC = () => {
  const navigate = useNavigate();
  const profile = useChopwellStore((s) => s.profile);
  const reminders = useChopwellStore((s) => s.reminders);
  const analyticsEvents = useChopwellStore((s) => s.analyticsEvents);
  const consent = useChopwellStore((s) => s.consent);
  const updateProfile = useChopwellStore((s) => s.updateProfile);
  const toggleTheme = useChopwellStore((s) => s.toggleTheme);
  const toggleReminder = useChopwellStore((s) => s.toggleReminder);
  const submitFeedback = useChopwellStore((s) => s.submitFeedback);
  const exportDataJson = useChopwellStore((s) => s.exportDataJson);
  const resetAllData = useChopwellStore((s) => s.resetAllData);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile?.name ?? '');
  const [weightKg, setWeightKg] = useState(String(profile?.weightKg ?? 68));
  const [heightCm, setHeightCm] = useState(String(profile?.heightCm ?? 170));
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    profile?.activityLevel ?? 'lightly_active'
  );
  const [primaryGoal, setPrimaryGoal] = useState<PrimaryGoalType>(
    profile?.goal.primaryGoal ?? 'eat_healthier'
  );
  const [calorieTargetsEnabled, setCalorieTargetsEnabled] = useState(
    profile?.goal.calorieTargetsEnabled ?? true
  );

  const [showInfoModal, setShowInfoModal] = useState<'how' | 'disclaimer' | 'feedback' | 'delete' | null>(null);
  const [fbTitle, setFbTitle] = useState('');
  const [fbDetails, setFbDetails] = useState('');

  if (!profile) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      name: name.trim() || profile.name,
      weightKg: Number(weightKg) || profile.weightKg,
      heightCm: Number(heightCm) || profile.heightCm,
      activityLevel,
      goal: {
        ...profile.goal,
        primaryGoal,
        calorieTargetsEnabled,
      },
    });
    setEditing(false);
  };

  const handleExport = async () => {
    const json = await exportDataJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chopwell-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbTitle.trim()) return;
    await submitFeedback('general_feedback', fbTitle.trim(), fbDetails.trim());
    setFbTitle('');
    setFbDetails('');
    setShowInfoModal(null);
  };

  return (
    <div className="px-6 pt-6 pb-8 space-y-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label="Back to Home"
            className="w-10 h-10 rounded-full bg-[var(--cw-surface)] border border-[var(--cw-border)] flex items-center justify-center shrink-0 hover:bg-[var(--cw-surface-muted)] transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-[var(--cw-ink)]" />
          </button>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-[var(--cw-ink)] truncate">Profile</h1>
            <p className="text-xs text-[var(--cw-ink-muted)]">Goals, units, and privacy</p>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle light or dark theme"
          className="w-10 h-10 rounded-full bg-[var(--cw-surface)] border border-[var(--cw-border)] flex items-center justify-center shrink-0"
        >
          {profile.theme === 'dark' ? (
            <Sun className="w-4 h-4 text-[#FACC15]" />
          ) : (
            <Moon className="w-4 h-4 text-[#144D36]" />
          )}
        </button>
      </header>

      {/* Profile Summary & Editor */}
      <section className="rounded-3xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-full bg-[#144D36] text-[#FACC15] flex items-center justify-center font-bold text-lg shrink-0">
              {profile.name.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[var(--cw-ink)] truncate">{profile.name}</h2>
              <p className="text-xs text-[var(--cw-ink-muted)] tabular-nums">
                {profile.age} yrs · {profile.weightKg} kg · {profile.heightCm} cm
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="min-h-[36px] px-4 rounded-full bg-[#FACC15] hover:bg-[#EAB308] text-[#112A1F] text-xs font-bold shrink-0"
          >
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {!editing ? (
          <div className="rounded-2xl bg-[var(--cw-bg)] p-4 text-xs space-y-1 text-[var(--cw-ink-muted)]">
            <p className="font-bold text-[var(--cw-ink)] capitalize">
              Goal: {profile.goal.primaryGoal.replace('_', ' ')}
            </p>
            <p className="tabular-nums">
              {profile.goal.dailyCalorieTarget
                ? `Daily Energy: ${profile.goal.dailyCalorieTarget} kcal · Protein: ${profile.goal.proteinTargetG}g`
                : `General tracking mode · Protein ref: ${profile.goal.proteinTargetG}g`}
            </p>
            <p>{profile.goal.isEstimateLabel}</p>
          </div>
        ) : (
          <form onSubmit={handleSaveProfile} className="space-y-3 pt-3 border-t border-[var(--cw-border)]">
            <div>
              <label className="block text-xs font-semibold text-[var(--cw-ink-muted)] mb-1">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[var(--cw-ink-muted)] mb-1">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--cw-ink-muted)] mb-1">
                  Height (cm)
                </label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm tabular-nums"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[var(--cw-ink-muted)] mb-1">
                  Goal
                </label>
                <select
                  value={primaryGoal}
                  onChange={(e) => setPrimaryGoal(e.target.value as PrimaryGoalType)}
                  className="w-full min-h-[42px] px-2.5 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-xs"
                >
                  <option value="eat_healthier">Eat healthier</option>
                  <option value="maintain_weight">Maintain weight</option>
                  <option value="lose_weight">Lose weight</option>
                  <option value="gain_weight">Gain weight</option>
                  <option value="build_muscle">Build muscle</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--cw-ink-muted)] mb-1">
                  Activity
                </label>
                <select
                  value={activityLevel}
                  onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                  className="w-full min-h-[42px] px-2.5 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-xs"
                >
                  <option value="sedentary">Sedentary</option>
                  <option value="lightly_active">Lightly active</option>
                  <option value="moderately_active">Moderately active</option>
                  <option value="very_active">Very active</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-[var(--cw-ink)]">
              <input
                type="checkbox"
                checked={calorieTargetsEnabled}
                onChange={(e) => setCalorieTargetsEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#144D36]"
              />
              <span>Enable estimated daily calorie target</span>
            </label>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#144D36] text-white text-xs font-bold"
            >
              Save Changes
            </button>
          </form>
        )}
      </section>

      {/* PWA Install */}
      <PWAInstallButton />

      {/* Preferences & Reminders */}
      <section className="rounded-3xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-5 space-y-3.5">
        <h2 className="text-sm font-bold text-[var(--cw-ink)] flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#144D36] dark:text-[#4ADE80]" />
          <span>Reminders & Units</span>
        </h2>
        <div className="divide-y divide-[var(--cw-border)]">
          {reminders.map((rem) => (
            <div key={rem.id} className="flex items-center justify-between py-2.5">
              <div>
                <p className="text-xs font-semibold text-[var(--cw-ink)]">{rem.label}</p>
                <p className="text-[11px] text-[var(--cw-ink-muted)] tabular-nums">{rem.time}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={rem.enabled}
                onClick={() => toggleReminder(rem.id)}
                className={`w-12 h-7 rounded-full p-1 transition-colors ${
                  rem.enabled ? 'bg-[#144D36]' : 'bg-[var(--cw-surface-muted)]'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    rem.enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-[var(--cw-border)] flex items-center justify-between text-xs">
          <span className="font-semibold text-[var(--cw-ink)]">Food Units</span>
          <div className="flex gap-1 p-0.5 rounded-full bg-[var(--cw-bg)] border border-[var(--cw-border)]">
            {(['local', 'metric'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => updateProfile({ unitPreference: u })}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  profile.unitPreference === u
                    ? 'bg-[#FACC15] text-[#112A1F]'
                    : 'text-[var(--cw-ink-muted)]'
                }`}
              >
                {u === 'local' ? 'Nigerian Units' : 'Grams'}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Trust, Consent & Data Controls */}
      <section className="rounded-3xl bg-[var(--cw-surface)] border border-[var(--cw-border)] divide-y divide-[var(--cw-border)] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowInfoModal('how')}
          className="w-full min-h-[54px] px-5 flex items-center justify-between text-left hover:bg-[var(--cw-surface-muted)]/40 transition-colors"
        >
          <span className="flex items-center gap-3 text-sm font-semibold">
            <HelpCircle className="w-4 h-4 text-[#144D36] dark:text-[#4ADE80]" />
            How Chopwell Works
          </span>
          <ChevronRight className="w-4 h-4 text-[var(--cw-ink-muted)]" />
        </button>

        <button
          type="button"
          onClick={() => setShowInfoModal('disclaimer')}
          className="w-full min-h-[54px] px-5 flex items-center justify-between text-left hover:bg-[var(--cw-surface-muted)]/40 transition-colors"
        >
          <span className="flex items-center gap-3 text-sm font-semibold">
            <ShieldCheck className="w-4 h-4 text-[#144D36] dark:text-[#4ADE80]" />
            Medical Disclaimer & Privacy
          </span>
          <ChevronRight className="w-4 h-4 text-[var(--cw-ink-muted)]" />
        </button>

        <button
          type="button"
          onClick={() => setShowInfoModal('feedback')}
          className="w-full min-h-[54px] px-5 flex items-center justify-between text-left hover:bg-[var(--cw-surface-muted)]/40 transition-colors"
        >
          <span className="flex items-center gap-3 text-sm font-semibold">
            <MessageSquare className="w-4 h-4 text-[#144D36] dark:text-[#4ADE80]" />
            Send Feedback or Food Request
          </span>
          <ChevronRight className="w-4 h-4 text-[var(--cw-ink-muted)]" />
        </button>

        <button
          type="button"
          onClick={handleExport}
          className="w-full min-h-[54px] px-5 flex items-center justify-between text-left hover:bg-[var(--cw-surface-muted)]/40 transition-colors"
        >
          <span className="flex items-center gap-3 text-sm font-semibold">
            <Download className="w-4 h-4 text-[#144D36] dark:text-[#4ADE80]" />
            Export My Data (JSON)
          </span>
          <span className="text-xs text-[var(--cw-ink-muted)] tabular-nums">
            {analyticsEvents.length} events
          </span>
        </button>

        <button
          type="button"
          onClick={() => setShowInfoModal('delete')}
          className="w-full min-h-[54px] px-5 flex items-center justify-between text-left text-red-600 hover:bg-red-50/50 dark:hover:bg-red-950/30 transition-colors"
        >
          <span className="flex items-center gap-3 text-sm font-semibold">
            <Trash2 className="w-4 h-4" />
            Delete All Local Data & Reset
          </span>
        </button>
      </section>

      {consent && (
        <p className="text-[11px] text-center text-[var(--cw-ink-muted)] flex items-center justify-center gap-1.5">
          <UserCheck className="w-3.5 h-3.5" />
          <span>Consent recorded locally on {consent.acceptedAt.slice(0, 10)}</span>
        </p>
      )}

      {/* Info & Confirmation Modals */}
      {showInfoModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-5 space-y-4 shadow-2xl">
            {showInfoModal === 'how' && (
              <>
                <h3 className="text-lg font-bold text-[var(--cw-ink)]">How Chopwell Works</h3>
                <p className="text-xs text-[var(--cw-ink-muted)] leading-relaxed">
                  Chopwell combines West African Food Composition references with realistic Nigerian household measurements (wraps, dericas, serving spoons, pure water sachets). Energy targets use the deterministic Mifflin-St Jeor equation and automatically apply safety safeguards for minors and pregnancy.
                </p>
                <button
                  type="button"
                  onClick={() => setShowInfoModal(null)}
                  className="w-full min-h-[44px] rounded-xl bg-[#144D36] text-white text-xs font-bold"
                >
                  Close
                </button>
              </>
            )}

            {showInfoModal === 'disclaimer' && (
              <>
                <h3 className="text-lg font-bold text-[var(--cw-ink)]">Medical & Data Disclaimer</h3>
                <p className="text-xs text-[var(--cw-ink-muted)] leading-relaxed">
                  Chopwell is strictly an educational and personal self-tracking application. It does not diagnose, treat, cure, or prescribe diets for medical conditions. Please consult a qualified physician or registered dietitian for clinical nutrition guidance.
                </p>
                <button
                  type="button"
                  onClick={() => setShowInfoModal(null)}
                  className="w-full min-h-[44px] rounded-xl bg-[#144D36] text-white text-xs font-bold"
                >
                  Understood
                </button>
              </>
            )}

            {showInfoModal === 'feedback' && (
              <form onSubmit={handleFeedbackSubmit} className="space-y-3">
                <h3 className="text-lg font-bold text-[var(--cw-ink)]">Share Feedback</h3>
                <input
                  type="text"
                  value={fbTitle}
                  onChange={(e) => setFbTitle(e.target.value)}
                  placeholder="Topic or missing food name"
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm"
                />
                <textarea
                  rows={3}
                  value={fbDetails}
                  onChange={(e) => setFbDetails(e.target.value)}
                  placeholder="Tell us how we can make Chopwell better..."
                  className="w-full p-3 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowInfoModal(null)}
                    className="flex-1 min-h-[44px] rounded-xl bg-[var(--cw-bg)] text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 min-h-[44px] rounded-xl bg-[#FACC15] text-[#112A1F] text-xs font-bold"
                  >
                    Save Feedback
                  </button>
                </div>
              </form>
            )}

            {showInfoModal === 'delete' && (
              <>
                <h3 className="text-lg font-bold text-red-600">Delete All Local Data?</h3>
                <p className="text-xs text-[var(--cw-ink-muted)] leading-relaxed">
                  This permanently removes your profile, food logs, custom foods, water history, XP, and progress from this device.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowInfoModal(null)}
                    className="flex-1 min-h-[44px] rounded-xl bg-[var(--cw-bg)] text-xs font-semibold"
                  >
                    Keep Data
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await resetAllData();
                      setShowInfoModal(null);
                    }}
                    className="flex-1 min-h-[44px] rounded-xl bg-red-600 text-white text-xs font-bold"
                  >
                    Delete Everything
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
