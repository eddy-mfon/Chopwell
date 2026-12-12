import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChefHat,
  Compass,
  Droplets,
  Flame,
  Lock,
  Scale,
  Trash2,
  Trophy,
  Utensils,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useSearchParams } from 'react-router-dom';
import { TopBarAvatar } from '../components/TopBarAvatar';
import { computeLevelFromXP } from '../engine/gamification/gamificationEngine';
import { buildWeeklyReview, generateFoodBalanceInsights } from '../engine/insights';
import { useChopwellStore } from '../store/useChopwellStore';
import { formatDisplayDate, getLagosDateString, getRecentLagosDates } from '../utils/date';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Utensils,
  Compass,
  Droplets,
  Flame,
  Award,
  ChefHat,
  BookOpen,
  Trophy,
};

export const ProgressScreen: React.FC = () => {
  const profile = useChopwellStore((s) => s.profile);
  const selectedDate = useChopwellStore((s) => s.selectedDate);
  const foodLogs = useChopwellStore((s) => s.foodLogs);
  const waterLogs = useChopwellStore((s) => s.waterLogs);
  const weightLogs = useChopwellStore((s) => s.weightLogs);
  const dailyMissions = useChopwellStore((s) => s.dailyMissions);
  const weeklyChallenges = useChopwellStore((s) => s.weeklyChallenges);
  const achievements = useChopwellStore((s) => s.achievements);
  const userXP = useChopwellStore((s) => s.userXP);
  const userStreak = useChopwellStore((s) => s.userStreak);
  const logWater = useChopwellStore((s) => s.logWater);
  const deleteWaterEntry = useChopwellStore((s) => s.deleteWaterEntry);
  const logWeight = useChopwellStore((s) => s.logWeight);
  const updateProfile = useChopwellStore((s) => s.updateProfile);

  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'habits' ? 'habits' : 'overview';
  const [tab, setTab] = useState<'overview' | 'habits'>(initialTab);
  const [weightInput, setWeightInput] = useState(String(profile?.weightKg ?? 68));
  const [waterGoalInput, setWaterGoalInput] = useState(String(profile?.goal.waterTargetMl ?? 2250));
  const [editingWaterGoal, setEditingWaterGoal] = useState(false);

  const today = getLagosDateString();
  const weekDates = useMemo(() => getRecentLagosDates(7, today), [today]);

  const todayFoodLogs = useMemo(
    () => foodLogs.filter((f) => f.date === selectedDate),
    [foodLogs, selectedDate]
  );
  const todayWaterLogs = useMemo(
    () => waterLogs.filter((w) => w.date === selectedDate),
    [waterLogs, selectedDate]
  );
  const weekFoodLogs = useMemo(
    () => foodLogs.filter((f) => weekDates.includes(f.date)),
    [foodLogs, weekDates]
  );
  const weekWaterLogs = useMemo(
    () => waterLogs.filter((w) => weekDates.includes(w.date)),
    [waterLogs, weekDates]
  );

  const goal = profile?.goal;
  const insights = useMemo(
    () =>
      generateFoodBalanceInsights({
        todayEntries: todayFoodLogs,
        weekEntries: weekFoodLogs,
        todayWater: todayWaterLogs,
        goal: goal!,
      }).slice(0, 3),
    [todayFoodLogs, weekFoodLogs, todayWaterLogs, goal]
  );

  const weeklyReview = useMemo(
    () =>
      buildWeeklyReview({
        weekDates,
        weekFoodEntries: weekFoodLogs,
        weekWaterEntries: weekWaterLogs,
        weightHistory: weightLogs,
        goal: goal!,
      }),
    [weekDates, weekFoodLogs, weekWaterLogs, weightLogs, goal]
  );

  const weeklyChartData = useMemo(() => {
    return weekDates.map((d) => {
      const dayItems = foodLogs.filter((f) => f.date === d);
      const calories = dayItems.reduce((s, e) => s + e.calories, 0);
      return {
        label: formatDisplayDate(d).split(',')[0],
        calories,
      };
    });
  }, [weekDates, foodLogs]);

  const weightChartData = useMemo(() => {
    return [...weightLogs]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-10)
      .map((w) => ({
        label: formatDisplayDate(w.date).replace(/^[A-Za-z]+,\s*/, ''),
        kg: w.weightKg,
      }));
  }, [weightLogs]);

  const totalWaterMl = todayWaterLogs.reduce((s, w) => s + w.amountMl, 0);
  const waterGoalMl = goal?.waterTargetMl ?? 2250;
  const waterPct = Math.min(100, Math.round((totalWaterMl / waterGoalMl) * 100));
  const levelInfo = computeLevelFromXP(userXP.totalXP);

  const handleSaveWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(weightInput);
    if (val >= 25 && val <= 250) {
      await logWeight(val);
    }
  };

  const handleSaveWaterGoal = async () => {
    const val = Math.max(500, Math.min(6000, Number(waterGoalInput) || 2250));
    if (profile) {
      await updateProfile({
        goal: { ...profile.goal, waterTargetMl: val },
      });
    }
    setEditingWaterGoal(false);
  };

  return (
    <div className="px-6 pt-6 pb-8 space-y-6">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--cw-ink)]">Progress</h1>
          <p className="text-xs text-[var(--cw-ink-muted)] mt-0.5">
            Hydration, energy trends, and daily habits
          </p>
        </div>
        <TopBarAvatar />
      </header>

      {/* Clean 2-tab Segmented Control */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[var(--cw-surface-muted)]">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'habits', label: 'Habits & XP' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`min-h-[38px] rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === t.id
                ? 'bg-[var(--cw-surface)] text-[var(--cw-ink)] shadow-xs'
                : 'text-[var(--cw-ink-muted)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          {/* Hydration Tracker */}
          <section className="rounded-3xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[var(--cw-ink)] flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-[#144D36] dark:text-[#4ADE80]" />
                  <span>Hydration</span>
                </h2>
                <p className="text-xs text-[var(--cw-ink-muted)] tabular-nums mt-0.5">
                  {totalWaterMl} of {waterGoalMl} ml ({waterPct}%)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingWaterGoal((v) => !v)}
                className="text-xs font-semibold text-[#144D36] dark:text-[#4ADE80] hover:underline"
              >
                {editingWaterGoal ? 'Cancel' : 'Edit goal'}
              </button>
            </div>

            {editingWaterGoal && (
              <div className="flex gap-2">
                <input
                  type="number"
                  min={500}
                  max={6000}
                  step={250}
                  value={waterGoalInput}
                  onChange={(e) => setWaterGoalInput(e.target.value)}
                  className="flex-1 min-h-[42px] px-3 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm tabular-nums"
                />
                <button
                  type="button"
                  onClick={handleSaveWaterGoal}
                  className="min-h-[42px] px-4 rounded-xl bg-[#144D36] text-white text-xs font-bold"
                >
                  Save ml
                </button>
              </div>
            )}

            <div className="h-2.5 rounded-full bg-[var(--cw-primary-soft)] overflow-hidden">
              <div
                className="h-full bg-[#144D36] dark:bg-[#4ADE80] rounded-full transition-all"
                style={{ width: `${waterPct}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => logWater('Cup (250ml)', 250)}
                className="min-h-[48px] rounded-2xl bg-[var(--cw-bg)] border border-[var(--cw-border)] px-2 py-2 text-center hover:bg-[var(--cw-primary-soft)] transition-colors"
              >
                <p className="text-xs font-bold text-[var(--cw-ink)]">+Cup</p>
                <p className="text-[11px] text-[var(--cw-ink-muted)] tabular-nums">250 ml</p>
              </button>
              <button
                type="button"
                onClick={() => logWater('Pure water sachet', 500)}
                className="min-h-[48px] rounded-2xl bg-[#FACC15] text-[#112A1F] px-2 py-2 text-center hover:bg-[#EAB308] transition-colors"
              >
                <p className="text-xs font-bold">+Sachet</p>
                <p className="text-[11px] font-medium tabular-nums">500 ml</p>
              </button>
              <button
                type="button"
                onClick={() => logWater('75cl Bottle', 750)}
                className="min-h-[48px] rounded-2xl bg-[var(--cw-bg)] border border-[var(--cw-border)] px-2 py-2 text-center hover:bg-[var(--cw-primary-soft)] transition-colors"
              >
                <p className="text-xs font-bold text-[var(--cw-ink)]">+Bottle</p>
                <p className="text-[11px] text-[var(--cw-ink-muted)] tabular-nums">750 ml</p>
              </button>
            </div>

            {todayWaterLogs.length > 0 && (
              <div className="space-y-1 pt-2 border-t border-[var(--cw-border)]">
                {todayWaterLogs.map((w) => (
                  <div key={w.id} className="flex items-center justify-between text-xs">
                    <span className="text-[var(--cw-ink-muted)]">
                      {w.containerLabel} ·{' '}
                      <strong className="text-[var(--cw-ink)] tabular-nums">{w.amountMl} ml</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteWaterEntry(w.id)}
                      aria-label="Remove water entry"
                      className="p-1.5 text-[var(--cw-ink-muted)] hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 7-Day Energy Summary */}
          <section className="rounded-3xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--cw-ink)]">7-Day Energy</h2>
              <span className="text-xs text-[var(--cw-ink-muted)] tabular-nums">
                Avg {weeklyReview.avgDailyCalories} kcal
              </span>
            </div>
            <div className="h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid rgba(0,0,0,0.08)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="calories" name="Calories (kcal)" fill="#144D36" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--cw-border)] text-center tabular-nums">
              <div>
                <p className="text-sm font-bold text-[var(--cw-ink)]">{weeklyReview.daysLogged}/7</p>
                <p className="text-[11px] text-[var(--cw-ink-muted)]">Days logged</p>
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--cw-ink)]">{weeklyReview.uniqueFoodCount}</p>
                <p className="text-[11px] text-[var(--cw-ink-muted)]">Dishes</p>
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--cw-ink)]">{weeklyReview.avgDailyProtein}g</p>
                <p className="text-[11px] text-[var(--cw-ink-muted)]">Avg protein</p>
              </div>
            </div>
          </section>

          {/* Food Balance Insights */}
          {insights.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-bold text-[var(--cw-ink)] px-1">Food Balance</h2>
              <div className="rounded-3xl bg-[var(--cw-surface)] border border-[var(--cw-border)] divide-y divide-[var(--cw-border)] overflow-hidden">
                {insights.map((ins) => (
                  <div key={ins.id} className="p-4 space-y-1">
                    <p className="text-sm font-bold text-[var(--cw-ink)]">{ins.title}</p>
                    <p className="text-xs text-[var(--cw-ink-muted)] leading-relaxed">{ins.message}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Optional Weight Check-In */}
          <section className="rounded-3xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--cw-ink)] flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#144D36] dark:text-[#4ADE80]" />
                <span>Weight Check-In</span>
              </h2>
              <span className="text-xs text-[var(--cw-ink-muted)] tabular-nums">
                {profile?.weightKg} kg
              </span>
            </div>

            <form onSubmit={handleSaveWeight} className="flex gap-2">
              <input
                type="number"
                min={25}
                max={250}
                step="0.1"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm tabular-nums"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 rounded-xl bg-[#144D36] text-white text-xs font-bold whitespace-nowrap"
              >
                Log kg
              </button>
            </form>

            {weightChartData.length >= 2 && (
              <div className="h-32 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weightChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10 }} width={30} axisLine={false} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="kg"
                      stroke="#144D36"
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: '#FACC15', stroke: '#144D36' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
        </div>
      )}

      {tab === 'habits' && (
        <div className="space-y-6">
          {/* XP Level Card */}
          <section className="rounded-[28px] bg-[#144D36] text-white p-6 space-y-3 shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[#FACC15] font-semibold">
                  Level {levelInfo.levelIndex}
                </p>
                <h2 className="text-xl font-bold">{levelInfo.levelTitle}</h2>
              </div>
              <span className="text-lg font-bold tabular-nums text-[#FACC15]">
                {userXP.totalXP} XP
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full bg-[#FACC15] rounded-full transition-all"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
            <p className="text-xs text-white/80 tabular-nums">
              {levelInfo.nextLevelMinXP
                ? `${levelInfo.nextLevelMinXP - userXP.totalXP} XP to next level`
                : 'Top level reached!'}
            </p>
          </section>

          {/* Streaks */}
          <section className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-3.5 text-center">
              <p className="text-xl font-bold tabular-nums text-[#144D36] dark:text-[#4ADE80]">
                {userStreak.mealLoggingStreak}d
              </p>
              <p className="text-[11px] font-semibold text-[var(--cw-ink-muted)] mt-0.5">Meal Streak</p>
            </div>
            <div className="rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-3.5 text-center">
              <p className="text-xl font-bold tabular-nums text-[#144D36] dark:text-[#4ADE80]">
                {userStreak.waterStreak}d
              </p>
              <p className="text-[11px] font-semibold text-[var(--cw-ink-muted)] mt-0.5">Water Streak</p>
            </div>
            <div className="rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-3.5 text-center">
              <p className="text-xl font-bold tabular-nums text-[#144D36] dark:text-[#4ADE80]">
                {weeklyReview.waterDaysCount}/7
              </p>
              <p className="text-[11px] font-semibold text-[var(--cw-ink-muted)] mt-0.5">Water Days</p>
            </div>
          </section>

          {/* Daily Missions */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-[var(--cw-ink)] px-1">Daily Missions</h2>
            <div className="rounded-3xl bg-[var(--cw-surface)] border border-[var(--cw-border)] divide-y divide-[var(--cw-border)] overflow-hidden">
              {dailyMissions.map((m) => (
                <div key={m.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--cw-ink)]">{m.title}</p>
                    <p className="text-xs text-[var(--cw-ink-muted)] mt-0.5">{m.description}</p>
                  </div>
                  <div className="text-right shrink-0">
                    {m.completed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#144D36] dark:text-[#4ADE80]">
                        <CheckCircle2 className="w-4 h-4" /> Done
                      </span>
                    ) : (
                      <span className="text-xs font-bold tabular-nums text-[var(--cw-ink)]">
                        {m.currentCount}/{m.targetCount} · +{m.xpReward} XP
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Weekly Challenges */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-[var(--cw-ink)] px-1">Weekly Challenges</h2>
            <div className="rounded-3xl bg-[var(--cw-surface)] border border-[var(--cw-border)] divide-y divide-[var(--cw-border)] overflow-hidden">
              {weeklyChallenges.map((c) => (
                <div key={c.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[var(--cw-ink)]">{c.title}</p>
                    <span className="text-xs font-bold tabular-nums text-[#144D36] dark:text-[#4ADE80]">
                      {c.completed ? 'Completed' : `+${c.xpReward} XP`}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--cw-surface-muted)] overflow-hidden">
                    <div
                      className="h-full bg-[#FACC15] rounded-full"
                      style={{ width: `${Math.round((c.currentCount / c.targetCount) * 100)}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[var(--cw-ink-muted)] tabular-nums">
                    {c.currentCount} of {c.targetCount} · {c.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Achievements */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-[var(--cw-ink)] px-1">Achievements</h2>
            <div className="grid grid-cols-2 gap-3">
              {achievements.map((ach) => {
                const Icon = ICON_MAP[ach.iconName] ?? Award;
                return (
                  <div
                    key={ach.id}
                    className={`rounded-2xl p-4 border space-y-2.5 ${
                      ach.unlocked
                        ? 'bg-[#E5F2EA] dark:bg-[#1A3829] border-[#144D36]/25'
                        : 'bg-[var(--cw-surface)] border-[var(--cw-border)] opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                          ach.unlocked
                            ? 'bg-[#FACC15] text-[#112A1F]'
                            : 'bg-[var(--cw-surface-muted)] text-[var(--cw-ink-muted)]'
                        }`}
                      >
                        {ach.unlocked ? <Icon className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      </div>
                      <span className="text-[11px] font-bold tabular-nums text-[var(--cw-ink-muted)]">
                        +{ach.xpReward} XP
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[var(--cw-ink)]">{ach.name}</p>
                      <p className="text-[11px] text-[var(--cw-ink-muted)] mt-0.5 leading-snug">
                        {ach.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
