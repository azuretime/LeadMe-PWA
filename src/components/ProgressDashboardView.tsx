import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Anchor,
  Award,
  Bell,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Edit3,
  Flame,
  Globe,
  Heart,
  Mic,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import type {
  AchievementBadge,
  AppLanguage,
  CompactDailyHabitLog,
  DailyTask,
  DayHistoryRecord,
  DopamineItem,
  MonthlyHabitSummary,
  Project50DayEntry,
  UserPreferences,
  VoiceNoteMeta,
} from '../types/leadme';
import { computeCompassionateStreak, formatShortWeekday, formatTime12h } from '../utils/time';
import { analyzeHabitEffort } from '../utils/habitInsights';
import { formatMessage, getTranslations, LANGUAGE_OPTIONS } from '../i18n/translations';

interface ProgressDashboardViewProps {
  tasks: DailyTask[];
  history: DayHistoryRecord[];
  dailyHabitLogs: CompactDailyHabitLog[];
  monthlyHabitSummaries: MonthlyHabitSummary[];
  activeDate: string;
  project50Log: Project50DayEntry[];
  voiceNotes: VoiceNoteMeta[];
  dopamineMenu: DopamineItem[];
  sparkBalance: number;
  totalSparksEarned: number;
  preferences: UserPreferences;
  onToggleTaskComplete: (task: DailyTask) => void;
  onCompleteProject50Day: () => void;
  onRestartProject50: () => void;
  onEditHabitTask: (task: DailyTask) => void;
  onOpenVoiceStudio: () => void;
  onChangeLanguage: (lang: AppLanguage) => void;
  onToggleChime: () => void;
  onToggleNotifications: () => void;
  onResetSampleData: () => void;
  onResetAllData: () => Promise<void> | void;
}

export const ProgressDashboardView: React.FC<ProgressDashboardViewProps> = ({
  tasks,
  history,
  dailyHabitLogs,
  monthlyHabitSummaries,
  activeDate,
  project50Log,
  voiceNotes,
  dopamineMenu,
  sparkBalance,
  totalSparksEarned,
  preferences,
  onToggleTaskComplete,
  onCompleteProject50Day,
  onRestartProject50,
  onEditHabitTask,
  onOpenVoiceStudio,
  onChangeLanguage,
  onToggleChime,
  onToggleNotifications,
  onResetSampleData,
  onResetAllData,
}) => {
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [isResettingAll, setIsResettingAll] = useState(false);
  const language = preferences.language ?? 'en';
  const t = getTranslations(language);
  const activeTasks = tasks.filter((t) =>
    preferences.project50Enabled ? true : t.routine !== 'project50'
  );
  const completedToday = activeTasks.filter((t) => t.status === 'completed').length;
  const eligibleToday = Math.max(
    1,
    activeTasks.filter((t) => t.status !== 'released').length
  );
  const completionPct = Math.round((completedToday / eligibleToday) * 100);

  const habitReport = useMemo(
    () =>
      analyzeHabitEffort(activeTasks, dailyHabitLogs, monthlyHabitSummaries, activeDate, language),
    [activeTasks, dailyHabitLogs, monthlyHabitSummaries, activeDate, language]
  );

  const project50Rules = useMemo(() => {
    return tasks
      .filter((t) => Boolean(t.isProject50))
      .sort(
        (a, b) =>
          (a.project50RuleNumber ?? 99) - (b.project50RuleNumber ?? 99) ||
          a.time.localeCompare(b.time)
      );
  }, [tasks]);

  const p50CompletedToday = project50Rules.filter((t) => t.status === 'completed').length;
  const allStrictRulesDoneToday =
    project50Rules.length > 0 && p50CompletedToday >= project50Rules.length;

  const p50LogByDay = useMemo(() => {
    const map = new Map<number, Project50DayEntry>();
    project50Log.forEach((entry) => map.set(entry.day, entry));
    return map;
  }, [project50Log]);

  const p50CompletedDaysCount = useMemo(() => {
    const loggedDone = project50Log.filter(
      (e) => e.status === 'completed' && e.day !== preferences.project50Day
    ).length;
    const todayCounts = allStrictRulesDoneToday ? 1 : 0;
    return Math.min(50, loggedDone + todayCounts);
  }, [project50Log, preferences.project50Day, allStrictRulesDoneToday]);

  const p50JourneyPct = Math.round((p50CompletedDaysCount / 50) * 100);

  const streakStats = useMemo(
    () => computeCompassionateStreak(history, completedToday),
    [history, completedToday]
  );

  const last7Days = useMemo(() => {
    const past6 = history.slice(-6).map((d) => ({
      label: formatShortWeekday(d.date, language),
      pct: d.totalCount > 0 ? Math.round((d.completedCount / d.totalCount) * 100) : 0,
      completed: d.completedCount,
      usedGraceRest: Boolean(d.usedGraceRest && d.completedCount === 0),
      isToday: false,
      isPlaceholder: false,
    }));

    const missingCount = Math.max(0, 6 - past6.length);
    const placeholders = Array.from({ length: missingCount }, (_, idx) => {
      const daysAgo = 6 - idx;
      const base = new Date(`${activeDate}T12:00:00`);
      const d = Number.isNaN(base.getTime()) ? new Date() : base;
      d.setDate(d.getDate() - daysAgo);
      const iso = d.toISOString().slice(0, 10);
      return {
        label: formatShortWeekday(iso, language),
        pct: 0,
        completed: 0,
        usedGraceRest: false,
        isToday: false,
        isPlaceholder: true,
      };
    });

    return [
      ...placeholders,
      ...past6,
      {
        label: t.progress.todayShort,
        pct: completionPct,
        completed: completedToday,
        usedGraceRest: false,
        isToday: true,
        isPlaceholder: false,
      },
    ];
  }, [history, activeDate, completionPct, completedToday, language, t.progress.todayShort]);

  const totalBreaksTaken = dopamineMenu.reduce((sum, i) => sum + i.timesEnjoyed, 0);

  const badges: AchievementBadge[] = [
    {
      id: 'first-step',
      title: t.progress.badges.firstStep.title,
      subtitle: t.progress.badges.firstStep.subtitle,
      unlocked: completedToday >= 1,
      icon: '🌱',
    },
    {
      id: 'morning-anchor',
      title: t.progress.badges.morningAnchor.title,
      subtitle: t.progress.badges.morningAnchor.subtitle,
      unlocked: activeTasks.some((t) => t.routine === 'morning' && t.status === 'completed'),
      icon: '🌅',
    },
    {
      id: 'own-voice',
      title: t.progress.badges.ownVoice.title,
      subtitle: t.progress.badges.ownVoice.subtitle,
      unlocked: voiceNotes.length >= 1,
      icon: '🎙️',
    },
    {
      id: 'steady-week',
      title: t.progress.badges.steadyWeek.title,
      subtitle: t.progress.badges.steadyWeek.subtitle,
      unlocked: streakStats.activeDaysLast7 >= 5,
      icon: '✨',
    },
    {
      id: 'project50-momentum',
      title: t.progress.badges.project50Momentum.title,
      subtitle: t.progress.badges.project50Momentum.subtitle,
      unlocked:
        preferences.project50Enabled &&
        activeTasks.some((t) => t.isProject50 && t.status === 'completed'),
      icon: '🕊️',
    },
    {
      id: 'guilt-free-joy',
      title: t.progress.badges.guiltFreeJoy.title,
      subtitle: t.progress.badges.guiltFreeJoy.subtitle,
      unlocked: totalBreaksTaken >= 1,
      icon: '🍵',
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="glass-card rounded-[30px] p-5 sm:p-7 relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-12 -right-12 w-52 h-52 rounded-full bg-[#EAF2EC]/80 blur-3xl"
        />

        <div className="relative z-10 space-y-1.5">
          <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#9E6C7D]">
            {t.progress.eyebrow}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E2742]">
            {formatMessage(t.progress.title, { name: preferences.name })}
          </h1>
          <p className="text-sm text-[#39466A]/85 max-w-xl leading-relaxed">
            {t.progress.subtitle}
          </p>
        </div>

        {/* Key Metric Cards */}
        <div className="relative z-10 mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-3xl bg-white/85 border border-[#E6D8CC] p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#825364]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#5F8B72]" /> {t.progress.todaysRhythm}
            </div>
            <p className="font-display text-3xl font-semibold text-[#1E2742]">
              {completionPct}%
            </p>
            <p className="text-[11px] text-[#683F4E]/80">
              {formatMessage(t.progress.stepsHeld, {
                completed: completedToday,
                total: eligibleToday,
              })}
            </p>
          </div>

          <div className="rounded-3xl bg-[#FCF4F6] border border-[#EED4DB] p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#825364]">
              <Flame className="w-3.5 h-3.5 text-[#9E6C7D]" /> {t.progress.compassionateStreak}
            </div>
            <p className="font-display text-3xl font-semibold text-[#1E2742]">
              {formatMessage(t.progress.daysCount, { count: streakStats.currentStreak })}
            </p>
            <p className="text-[11px] text-[#683F4E]/80">
              {streakStats.graceDaysUsed > 0
                ? t.progress.includesGraceRest
                : t.progress.graceBufferReady}
            </p>
          </div>

          <div className="rounded-3xl bg-white/85 border border-[#E6D8CC] p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#825364]">
              <Heart className="w-3.5 h-3.5 text-[#9E6C7D]" /> {t.progress.stepsCelebrated}
            </div>
            <p className="font-display text-3xl font-semibold text-[#1E2742]">
              {streakStats.totalCompletedHistory}
            </p>
            <p className="text-[11px] text-[#683F4E]/80">
              {formatMessage(t.progress.activeDaysWeek, { count: streakStats.activeDaysLast7 })}
            </p>
          </div>

          <div className="rounded-3xl bg-white/85 border border-[#E6D8CC] p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#825364]">
              <Sparkles className="w-3.5 h-3.5 text-[#9E6C7D]" /> {t.progress.totalSparks}
            </div>
            <p className="font-display text-3xl font-semibold text-[#1E2742]">
              {totalSparksEarned}
            </p>
            <p className="text-[11px] text-[#683F4E]/80">
              {formatMessage(t.progress.readyForBreaks, { count: sparkBalance })}
            </p>
          </div>
        </div>
      </section>

      {/* Project 50 — 50-Day Journey Tracker (Strict Rule) */}
      <section className="glass-card rounded-[30px] p-5 sm:p-6 space-y-5 border border-[#DFB5C1]/80">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#1E2742] text-[#FAF6F2] px-3 py-0.5 text-[11px] font-semibold">
                <Sparkles className="w-3 h-3 text-[#DFB5C1]" /> {t.progress.p50TrackerBadge}
              </span>
              <span className="text-xs font-semibold text-[#825364]">
                {formatMessage(t.progress.p50DayStrict, { day: preferences.project50Day })}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E2742] mt-1">
              {t.progress.p50Heading}
            </h2>
            <p className="text-xs text-[#683F4E]/85 max-w-xl leading-relaxed mt-0.5">
              {t.progress.p50RuleDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start shrink-0">
            {allStrictRulesDoneToday && (
              <button
                type="button"
                onClick={onCompleteProject50Day}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1E2742] hover:bg-[#293452] text-[#FAF6F2] px-4 py-2 text-xs font-semibold shadow-md transition"
              >
                <Check className="w-3.5 h-3.5 text-[#DFB5C1]" />
                {preferences.project50Day < 50
                  ? formatMessage(t.progress.p50CompleteDayBtn, {
                      day: preferences.project50Day,
                      nextDay: preferences.project50Day + 1,
                    })
                  : t.progress.p50CelebrateDay50Btn}
              </button>
            )}

            <button
              type="button"
              onClick={onRestartProject50}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FCF4F6] border border-[#EED4DB] hover:bg-[#F7E6EA] px-3.5 py-2 text-xs font-semibold text-[#683F4E] transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {t.progress.p50RestartBtn}
            </button>
          </div>
        </div>

        {/* 50-Day Overall Journey Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#683F4E]">
            <span>
              {formatMessage(t.progress.p50FullDaysCompleted, {
                count: p50CompletedDaysCount,
              })}
            </span>
            <span>
              {formatMessage(t.progress.p50TodaysRules, {
                done: p50CompletedToday,
                total: project50Rules.length,
              })}
              {allStrictRulesDoneToday
                ? formatMessage(t.progress.p50AllCompleteBadge, {
                    total: project50Rules.length,
                  })
                : ''}
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[#F3EAE2] overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#DFB5C1] via-[#9E6C7D] to-[#1E2742]"
              animate={{ width: `${Math.max(2, p50JourneyPct)}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-[#825364]/80 px-0.5">
            <span>{t.progress.p50Milestones.day1}</span>
            <span>{t.progress.p50Milestones.milestone10}</span>
            <span>{t.progress.p50Milestones.halfway25}</span>
            <span>{t.progress.p50Milestones.milestone40}</span>
            <span>{t.progress.p50Milestones.day50}</span>
          </div>
        </div>

        {/* 50-Day Visual Tile Grid */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#683F4E]">
            <span className="font-semibold">{t.progress.p50GridTitle}</span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#9E6C7D]" /> {t.progress.p50LegendDone}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#1E2742]" />{' '}
                {t.progress.p50LegendCurrent}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-white border border-[#E6D8CC]" />{' '}
                {t.progress.p50LegendUpcoming}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-10 gap-1.5 sm:gap-2">
            {Array.from({ length: 50 }, (_, idx) => {
              const dayNum = idx + 1;
              const entry = p50LogByDay.get(dayNum);
              const isCurrent = dayNum === preferences.project50Day;
              const isCompleted =
                entry?.status === 'completed' || (isCurrent && allStrictRulesDoneToday);

              return (
                <div
                  key={dayNum}
                  title={
                    isCurrent
                      ? formatMessage(t.progress.p50TileTodayTitle, {
                          day: dayNum,
                          done: p50CompletedToday,
                          total: project50Rules.length,
                        })
                      : isCompleted
                        ? formatMessage(t.progress.p50TileDoneTitle, { day: dayNum })
                        : formatMessage(t.progress.p50TileUpcomingTitle, { day: dayNum })
                  }
                  className={`aspect-square rounded-xl text-[10px] sm:text-[11px] font-semibold flex items-center justify-center transition ${
                    isCurrent && isCompleted
                      ? 'bg-[#5F8B72] text-white ring-2 ring-[#DFB5C1] ring-offset-2 ring-offset-[#FAF6F2] shadow-sm'
                      : isCurrent
                        ? 'bg-[#1E2742] text-[#FAF6F2] ring-2 ring-[#DFB5C1] ring-offset-2 ring-offset-[#FAF6F2] shadow-sm'
                        : isCompleted
                          ? 'bg-gradient-to-br from-[#9E6C7D] to-[#825364] text-white'
                          : 'bg-white/75 text-[#825364]/65 border border-[#E6D8CC]/80'
                  }`}
                >
                  {dayNum}
                </div>
              );
            })}
          </div>
        </div>

        {/* Live-Synced 7 Project 50 Rules Checklist */}
        <div className="pt-2 border-t border-[#9E6C7D]/15 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs uppercase tracking-[0.16em] font-semibold text-[#825364]">
              {t.progress.p50LiveRulesHeading}
            </h3>
            <span className="text-xs font-semibold text-[#1E2742]">
              {formatMessage(t.progress.p50RulesHeld, {
                done: p50CompletedToday,
                total: project50Rules.length,
              })}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {project50Rules.map((rule, idx) => {
              const done = rule.status === 'completed';
              return (
                <button
                  key={rule.id}
                  type="button"
                  onClick={() => onToggleTaskComplete(rule)}
                  className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left border transition ${
                    done
                      ? 'bg-[#EAF2EC]/70 border-[#5F8B72]/30'
                      : 'bg-white/85 border-[#E6D8CC] hover:border-[#DFB5C1]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition ${
                      done
                        ? 'bg-[#5F8B72] border-[#5F8B72] text-white'
                        : 'border-[#B98796] bg-white'
                    }`}
                  >
                    {done && <Check className="w-3 h-3 stroke-[2.8]" />}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#825364]">
                      <span>
                        {formatMessage(t.progress.p50RuleLabel, {
                          num: rule.project50RuleNumber ?? idx + 1,
                        })}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Clock className="w-2.5 h-2.5" />
                        {formatTime12h(rule.time, language)}
                      </span>
                    </div>
                    <p
                      className={`text-xs font-semibold truncate ${
                        done ? 'line-through text-[#3E6650]/75' : 'text-[#1E2742]'
                      }`}
                    >
                      {rule.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7-Day Warm Rhythm Chart */}
      <section className="glass-card rounded-[28px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1E2742]">
              {t.progress.rhythm7DayTitle}
            </h2>
            <p className="text-xs text-[#825364]">{t.progress.rhythm7DaySubtitle}</p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#683F4E]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#9E6C7D]" /> {t.progress.activeDay}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#EED4DB] border border-[#B98796]" />{' '}
              {t.progress.graceRest}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-44 pt-4">
          {last7Days.map((day, idx) => (
            <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-semibold text-[#683F4E]">
                {day.isPlaceholder
                  ? '—'
                  : day.usedGraceRest
                    ? t.progress.restLabel
                    : `${day.pct}%`}
              </span>
              <div className="w-full max-w-[44px] h-28 rounded-2xl bg-[#F3EAE2]/80 flex items-end overflow-hidden p-1">
                {day.isPlaceholder ? (
                  <div className="w-full h-1.5 rounded-full bg-[#E6D8CC]/70" />
                ) : day.usedGraceRest ? (
                  <div className="w-full h-1/3 rounded-xl bg-[#F7E6EA] border border-dashed border-[#B98796] flex items-center justify-center text-[10px] text-[#825364]">
                    🕊️
                  </div>
                ) : (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(10, day.pct)}%` }}
                    transition={{ duration: 0.65, delay: idx * 0.05 }}
                    className={`w-full rounded-xl ${
                      day.isToday
                        ? 'bg-gradient-to-t from-[#1E2742] to-[#39466A]'
                        : 'bg-gradient-to-t from-[#9E6C7D] to-[#DFB5C1]'
                    }`}
                  />
                )}
              </div>
              <span
                className={`text-[11px] font-semibold ${
                  day.isToday
                    ? 'text-[#1E2742]'
                    : day.isPlaceholder
                      ? 'text-[#825364]/60'
                      : 'text-[#825364]'
                }`}
              >
                {day.label}
              </span>
            </div>
          ))}
        </div>

        {history.length === 0 && (
          <p className="text-xs text-[#825364] text-center pt-1">{t.progress.day1RhythmNote}</p>
        )}
      </section>

      {/* Habit Effort & Friction Insights (Compact 90-day log + Monthly Rollup) */}
      <section className="glass-card rounded-[30px] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#9E6C7D]" />
              <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#9E6C7D]">
                {t.progress.insightsEyebrow}
              </p>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E2742] mt-0.5">
              {t.progress.insightsTitle}
            </h2>
            <p className="text-xs text-[#683F4E]/85 max-w-xl leading-relaxed mt-0.5">
              {t.progress.insightsSubtitle}
            </p>
          </div>

          <span className="self-start shrink-0 rounded-full bg-[#FAF6F2] border border-[#E6D8CC] px-3 py-1 text-[11px] font-medium text-[#683F4E]">
            {formatMessage(t.progress.logBadge, { days: habitReport.daysAnalyzed })}
            {habitReport.monthsArchived > 0
              ? formatMessage(t.progress.archiveBadge, { months: habitReport.monthsArchived })
              : ''}{' '}
            · {habitReport.storageSizeKb} KB
          </span>
        </div>

        {habitReport.daysAnalyzed === 0 ? (
          <div className="rounded-[24px] bg-[#FCF4F6]/85 border border-[#EED4DB] p-5 sm:p-6 text-center space-y-2">
            <Sparkles className="w-5 h-5 text-[#9E6C7D] mx-auto" />
            <p className="font-display text-xl font-semibold text-[#1E2742]">
              {t.progress.insightsDay1Title}
            </p>
            <p className="text-xs text-[#683F4E]/85 max-w-lg mx-auto leading-relaxed">
              {t.progress.insightsDay1Body}
            </p>
          </div>
        ) : (
          <>
            {/* Voice Cue Lift Callout */}
        {habitReport.voiceLift.hasEnoughData && habitReport.voiceLift.liftPoints > 0 && (
          <div className="rounded-2xl bg-[#1E2742] text-[#FAF6F2] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-[#C28B9A]/25 text-[#DFB5C1] flex items-center justify-center shrink-0">
                <Volume2 className="w-4 h-4" />
              </span>
              <p className="text-xs leading-relaxed text-[#F7E6EA]">
                <strong className="text-white">{t.progress.voiceLiftPrefix}</strong>{' '}
                {formatMessage(t.progress.voiceLiftBody, {
                  withPct: habitReport.voiceLift.withVoicePct,
                  withoutPct: habitReport.voiceLift.withoutVoicePct,
                  lift: habitReport.voiceLift.liftPoints,
                })}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenVoiceStudio}
              className="self-start sm:self-center shrink-0 rounded-full bg-[#FAF6F2] text-[#1E2742] hover:bg-[#F7E6EA] px-3.5 py-1.5 text-[11px] font-semibold transition"
            >
              {t.progress.recordCueBtn}
            </button>
          </div>
        )}

        {/* Anchor vs Needs Extra Care Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Strongest Anchor */}
          {habitReport.strongestAnchor && (
            <div className="rounded-[24px] bg-[#EAF2EC]/65 border border-[#5F8B72]/25 p-4 sm:p-5 space-y-2.5 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#3E6650]">
                    <Anchor className="w-3.5 h-3.5" /> {t.progress.easiestAnchor}
                  </span>
                  <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-bold text-[#3E6650]">
                    {habitReport.strongestAnchor.completionRate}%
                  </span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#1E2742]">
                  {habitReport.strongestAnchor.task.title}
                </h3>
                <p className="text-xs text-[#3E6650]/90 leading-relaxed">
                  {habitReport.strongestAnchor.gentleSuggestion}
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-[#3E6650]/80 pt-1">
                <span>
                  {formatMessage(t.progress.daysHeld, {
                    done: habitReport.strongestAnchor.completedDays,
                    tracked: habitReport.strongestAnchor.trackedDays,
                  })}
                </span>
                <span>·</span>
                <span>{formatTime12h(habitReport.strongestAnchor.task.time, language)}</span>
              </div>
            </div>
          )}

          {/* Needs Extra Gentleness */}
          <div className="rounded-[24px] bg-[#FCF4F6] border border-[#EED4DB] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#825364]">
                <Sparkles className="w-3.5 h-3.5" /> {t.progress.needsGentlerSetup}
              </span>
              <span className="text-[11px] text-[#825364]">
                {t.progress.highestActivationEffort}
              </span>
            </div>

            {habitReport.needsExtraCare.length === 0 ? (
              <p className="text-xs text-[#683F4E]/85 leading-relaxed">
                {t.progress.noFrictionDetected}
              </p>
            ) : (
              <div className="space-y-2.5">
                {habitReport.needsExtraCare.map((item) => (
                  <div
                    key={item.task.id}
                    className="rounded-2xl bg-white/90 border border-[#EED4DB] p-3 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#1E2742] truncate">
                          {item.task.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[10px] text-[#825364] font-medium">
                          <span>
                            {formatMessage(t.progress.followThroughPct, {
                              pct: item.completionRate,
                            })}
                          </span>
                          {item.totalShifts > 0 && (
                            <>
                              <span>·</span>
                              <span>
                                {formatMessage(t.progress.shiftedCount, {
                                  count: item.totalShifts,
                                })}
                              </span>
                            </>
                          )}
                          <span>·</span>
                          <span>{formatTime12h(item.task.time, language)}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onEditHabitTask(item.task)}
                        className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#FCF4F6] border border-[#DFB5C1] hover:bg-[#F7E6EA] px-2.5 py-1 text-[10px] font-semibold text-[#1E2742] transition"
                      >
                        <Edit3 className="w-3 h-3" /> {t.progress.adjustBtn}
                      </button>
                    </div>
                    <p className="text-[11px] text-[#39466A]/85 leading-relaxed">
                      {item.gentleSuggestion}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* All Tracked Habits Effort Bar Overview */}
        {habitReport.allHabits.length > 0 && (
          <div className="pt-2 border-t border-[#9E6C7D]/12 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#825364]">
              <span>{t.progress.allHabitsOrder}</span>
              <span>{t.progress.consistencyFriction}</span>
            </div>

            <div className="space-y-2">
              {habitReport.allHabits.map((row) => (
                <div
                  key={row.task.id}
                  className="flex items-center gap-3 rounded-2xl bg-white/75 border border-[#E6D8CC]/70 px-3.5 py-2.5"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1E2742] truncate">
                        {row.task.title}
                      </span>
                      <div className="flex items-center gap-2 text-[10px] font-semibold shrink-0">
                        {row.totalShifts > 0 && (
                          <span className="rounded-full bg-[#FCF4F6] border border-[#EED4DB] text-[#825364] px-2 py-0.5">
                            {formatMessage(t.progress.shiftedCount, { count: row.totalShifts })}
                          </span>
                        )}
                        {row.voicePlays > 0 && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#F3EAE2] text-[#683F4E] px-2 py-0.5">
                            <Volume2 className="w-2.5 h-2.5" /> {row.voicePlays}
                          </span>
                        )}
                        <span className="text-[#1E2742] w-8 text-right">{row.completionRate}%</span>
                      </div>
                    </div>

                    <div className="h-1.5 w-full rounded-full bg-[#F3EAE2] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          row.effortLevel === 'anchor'
                            ? 'bg-[#5F8B72]'
                            : row.effortLevel === 'needs-care'
                              ? 'bg-[#C28B9A]'
                              : 'bg-[#39466A]'
                        }`}
                        style={{ width: `${Math.max(6, row.completionRate)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
          </>
        )}
      </section>

      {/* Small Achievements Celebrated */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#9E6C7D]" />
            <h2 className="font-display text-2xl font-semibold text-[#1E2742]">
              {t.progress.smallWinsTitle}
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#825364]">
            {formatMessage(t.progress.badgesGlowing, {
              unlocked: unlockedCount,
              total: badges.length,
            })}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`rounded-[24px] p-4 border flex items-start gap-3 transition ${
                badge.unlocked
                  ? 'glass-card border-[#DFB5C1]'
                  : 'bg-white/45 border-[#E6D8CC]/70 opacity-65'
              }`}
            >
              <span
                className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg shrink-0 ${
                  badge.unlocked ? 'bg-[#FCF4F6] border border-[#EED4DB]' : 'bg-[#F3EAE2]'
                }`}
              >
                {badge.icon}
              </span>
              <div>
                <p className="text-sm font-semibold text-[#1E2742]">{badge.title}</p>
                <p className="text-xs text-[#683F4E]/80 mt-0.5 leading-snug">
                  {badge.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Companion Audio & Settings */}
      <section className="glass-card rounded-[26px] p-5 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#1E2742]">{t.settings.title}</h2>

        {/* Language Segmented Selector (EN | 简 | 繁) */}
        <div className="rounded-2xl bg-white/85 border border-[#E6D8CC] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-[#9E6C7D] shrink-0" />
            <div>
              <p className="text-xs font-semibold text-[#1E2742]">{t.settings.languageTitle}</p>
              <p className="text-[11px] text-[#825364]">{t.settings.languageSubtitle}</p>
            </div>
          </div>

          <div
            className="inline-flex items-center rounded-full bg-[#FCF4F6] border border-[#EED4DB] p-1 self-start sm:self-center"
            role="group"
            aria-label={t.settings.languageTitle}
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onChangeLanguage(opt.code)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#1E2742] text-[#FAF6F2] shadow-sm'
                      : 'text-[#683F4E] hover:bg-white/75'
                  }`}
                >
                  <span>{opt.shortLabel}</span>
                  <span className={`text-[10px] ${active ? 'text-[#DFB5C1]' : 'text-[#825364]'}`}>
                    {opt.nativeLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onToggleChime}
            className="flex items-center justify-between gap-3 rounded-2xl bg-white/85 border border-[#E6D8CC] px-4 py-3 text-left hover:bg-[#FCF4F6] transition"
          >
            <div className="flex items-center gap-2.5">
              <Volume2 className="w-4 h-4 text-[#9E6C7D]" />
              <div>
                <p className="text-xs font-semibold text-[#1E2742]">{t.settings.chimesTitle}</p>
                <p className="text-[11px] text-[#825364]">{t.settings.chimesSubtitle}</p>
              </div>
            </div>
            <span
              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                preferences.chimeEnabled
                  ? 'bg-[#EAF2EC] text-[#3E6650]'
                  : 'bg-[#F3EAE2] text-[#825364]'
              }`}
            >
              {preferences.chimeEnabled ? t.common.on : t.common.off}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleNotifications}
            className="flex items-center justify-between gap-3 rounded-2xl bg-white/85 border border-[#E6D8CC] px-4 py-3 text-left hover:bg-[#FCF4F6] transition"
          >
            <div className="flex items-center gap-2.5">
              <Bell className="w-4 h-4 text-[#9E6C7D]" />
              <div>
                <p className="text-xs font-semibold text-[#1E2742]">
                  {t.settings.notificationsTitle}
                </p>
                <p className="text-[11px] text-[#825364]">{t.settings.notificationsSubtitle}</p>
              </div>
            </div>
            <span
              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                preferences.notificationsEnabled
                  ? 'bg-[#EAF2EC] text-[#3E6650]'
                  : 'bg-[#F3EAE2] text-[#825364]'
              }`}
            >
              {preferences.notificationsEnabled ? t.common.on : t.common.off}
            </span>
          </button>
        </div>

        <div className="pt-2 border-t border-[#9E6C7D]/12 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#683F4E]">
              <Mic className="w-4 h-4 text-[#9E6C7D] shrink-0" />
              <span>
                {t.settings.storageNotePrefix} <strong>localStorage</strong>{' '}
                {t.settings.storageNoteMiddle} <strong>IndexedDB</strong>
                {t.settings.storageNoteSuffix}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onResetSampleData}
                className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E6D8CC] hover:bg-[#FCF4F6] px-3.5 py-1.5 text-xs font-semibold text-[#825364] transition"
              >
                <RotateCcw className="w-3.5 h-3.5" /> {t.settings.restoreSampleDay}
              </button>

              {!confirmResetAll && (
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FCF4F6] border border-[#DFB5C1] hover:bg-[#F7E6EA] px-3.5 py-1.5 text-xs font-semibold text-[#825364] transition"
                >
                  <Trash2 className="w-3.5 h-3.5" /> {t.settings.resetAllDataBtn}
                </button>
              )}
            </div>
          </div>

          {confirmResetAll && (
            <div className="rounded-2xl bg-[#FCF4F6] border border-[#DFB5C1] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#683F4E] leading-relaxed">
                {t.settings.resetAllConfirmPrompt}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={isResettingAll}
                  onClick={() => setConfirmResetAll(false)}
                  className="rounded-full bg-white border border-[#E6D8CC] hover:bg-[#FAF6F2] px-3.5 py-1.5 text-xs font-semibold text-[#683F4E] transition"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="button"
                  disabled={isResettingAll}
                  onClick={async () => {
                    setIsResettingAll(true);
                    try {
                      await onResetAllData();
                      setConfirmResetAll(false);
                    } finally {
                      setIsResettingAll(false);
                    }
                  }}
                  className="rounded-full bg-[#825364] hover:bg-[#683F4E] disabled:opacity-60 text-white px-4 py-1.5 text-xs font-semibold transition"
                >
                  {t.settings.resetAllConfirmBtn}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
