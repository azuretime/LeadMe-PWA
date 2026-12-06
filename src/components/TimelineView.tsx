import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  BellOff,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Edit3,
  Feather,
  Film,
  Mic,
  Moon,
  Pencil,
  Play,
  Plus,
  Radio,
  Sparkles,
  Square,
  Sun,
  Sunrise,
  Volume2,
} from 'lucide-react';
import type {
  DailyTask,
  TimelineFilter,
  UserPreferences,
  VoiceNoteMeta,
} from '../types/leadme';
import {
  formatFullDate,
  formatTime12h,
  getGreetingByHour,
  getNowMinutes,
  isTaskTimePassed,
  sortTasksChronologically,
  suggestShiftedTime,
  timeToMinutes,
} from '../utils/time';
import { formatMessage, getTranslations } from '../i18n/translations';

interface TimelineViewProps {
  tasks: DailyTask[];
  voiceNotes: VoiceNoteMeta[];
  preferences: UserPreferences;
  sparkBalance: number;
  playingTaskId: string | null;
  nowTick: number;
  onUpdateName: (name: string) => void;
  onToggleCompanion: () => void;
  onToggleProject50: () => void;
  onOpenCinema: () => void;
  onOpenNewTask: (contextFilter?: TimelineFilter) => void;
  onEditTask: (task: DailyTask) => void;
  onToggleComplete: (task: DailyTask) => void;
  onShiftTaskTime: (task: DailyTask, newTime: string) => void;
  onReleaseTask: (task: DailyTask) => void;
  onRestoreTask: (task: DailyTask) => void;
  onPlayTaskVoice: (task: DailyTask) => void;
  onPreviewReminder: (task: DailyTask) => void;
  onToggleTaskAutoplay: (taskId: string) => void;
  onGoToDopamine: () => void;
  onGoToProgress: () => void;
}

const FILTER_IDS: TimelineFilter[] = ['all', 'morning', 'project50', 'night'];

const BLOCK_ICONS: Record<'morning' | 'afternoon' | 'night' | 'project50', React.ReactNode> = {
  morning: <Sunrise className="w-4 h-4 text-[#9E6C7D]" />,
  afternoon: <Sun className="w-4 h-4 text-[#9E6C7D]" />,
  night: <Moon className="w-4 h-4 text-[#9E6C7D]" />,
  project50: <Sparkles className="w-4 h-4 text-[#9E6C7D]" />,
};

function timeBucketForAllDay(hhmm: string): 'morning' | 'afternoon' | 'night' {
  const mins = timeToMinutes(hhmm);
  if (mins < 12 * 60) return 'morning';
  if (mins < 18 * 60) return 'afternoon';
  return 'night';
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  tasks,
  voiceNotes,
  preferences,
  sparkBalance,
  playingTaskId,
  nowTick,
  onUpdateName,
  onToggleCompanion,
  onToggleProject50,
  onOpenCinema,
  onOpenNewTask,
  onEditTask,
  onToggleComplete,
  onShiftTaskTime,
  onReleaseTask,
  onRestoreTask,
  onPlayTaskVoice,
  onPreviewReminder,
  onToggleTaskAutoplay,
  onGoToDopamine,
  onGoToProgress,
}) => {
  const language = preferences.language ?? 'en';
  const t = getTranslations(language);

  const [filter, setFilter] = useState<TimelineFilter>('all');
  const [collapsedBlocks, setCollapsedBlocks] = useState<Record<string, boolean>>({});
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(preferences.name);

  const nowMinutes = useMemo(() => {
    void nowTick;
    return getNowMinutes();
  }, [nowTick]);

  const activeTasks = useMemo(
    () =>
      tasks.filter((t) =>
        preferences.project50Enabled ? true : t.routine !== 'project50'
      ),
    [tasks, preferences.project50Enabled]
  );

  const tabCounts = useMemo(
    () => ({
      all: activeTasks.length,
      morning: activeTasks.filter((t) => t.routine === 'morning').length,
      project50: tasks.filter((t) => Boolean(t.isProject50)).length,
      night: activeTasks.filter((t) => t.routine === 'night').length,
    }),
    [activeTasks, tasks]
  );

  const visibleTasks = useMemo(() => {
    const filtered =
      filter === 'project50'
        ? tasks.filter((t) => Boolean(t.isProject50))
        : activeTasks.filter((t) => {
            if (filter === 'morning') return t.routine === 'morning';
            if (filter === 'night') return t.routine === 'night';
            return true;
          });
    return sortTasksChronologically(filtered);
  }, [activeTasks, tasks, filter]);

  const project50Tasks = useMemo(
    () => sortTasksChronologically(tasks.filter((t) => Boolean(t.isProject50))),
    [tasks]
  );
  const project50CompletedToday = project50Tasks.filter((t) => t.status === 'completed').length;

  const completedCount = activeTasks.filter((t) => t.status === 'completed').length;
  const activeDenominator = Math.max(
    1,
    activeTasks.filter((t) => t.status !== 'released').length
  );
  const completionPct = Math.round((completedCount / activeDenominator) * 100);

  const nextAutoplayTask = useMemo(() => {
    const sorted = sortTasksChronologically(activeTasks);
    return (
      sorted.find(
        (t) =>
          t.status === 'pending' &&
          t.autoplay &&
          timeToMinutes(t.time) >= nowMinutes
      ) ?? sorted.find((t) => t.status === 'pending' && t.autoplay)
    );
  }, [activeTasks, nowMinutes]);

  const groupedSections = useMemo(() => {
    if (filter === 'morning') {
      return visibleTasks.length > 0 ? [{ key: 'morning' as const, items: visibleTasks }] : [];
    }
    if (filter === 'night') {
      return visibleTasks.length > 0 ? [{ key: 'night' as const, items: visibleTasks }] : [];
    }
    if (filter === 'project50') {
      return visibleTasks.length > 0 ? [{ key: 'project50' as const, items: visibleTasks }] : [];
    }

    // All Day: strictly merge all tasks chronologically by actual scheduled time
    const map: Record<'morning' | 'afternoon' | 'night', DailyTask[]> = {
      morning: [],
      afternoon: [],
      night: [],
    };
    visibleTasks.forEach((task) => {
      map[timeBucketForAllDay(task.time)].push(task);
    });
    return (['morning', 'afternoon', 'night'] as const)
      .filter((k) => map[k].length > 0)
      .map((k) => ({
        key: k,
        items: map[k],
      }));
  }, [visibleTasks, filter]);

  const voiceMap = useMemo(() => {
    const m = new Map<string, VoiceNoteMeta>();
    voiceNotes.forEach((v) => m.set(v.id, v));
    return m;
  }, [voiceNotes]);

  const toggleBlock = (key: string) => {
    setCollapsedBlocks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const commitName = () => {
    const cleaned = draftName.trim();
    if (cleaned) onUpdateName(cleaned);
    else setDraftName(preferences.name);
    setIsEditingName(false);
  };

  const todayLabel = formatFullDate(new Date(), language);

  // SVG progress circle math
  const ringRadius = 29;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (completionPct / 100) * ringCirc;

  return (
    <div className="space-y-6">
      {/* Hero Warmth Card */}
      <section className="glass-card rounded-[30px] p-5 sm:p-7 relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-14 -right-14 w-52 h-52 rounded-full bg-[#F7E6EA]/75 blur-2xl"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#825364] font-medium">
              <span>{todayLabel}</span>
              {preferences.project50Enabled && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F7E6EA] border border-[#EED4DB] px-2.5 py-0.5 text-[11px] font-semibold text-[#683F4E]">
                  <Sparkles className="w-3 h-3" />{' '}
                  {formatMessage(t.timeline.project50DayBadge, {
                    day: preferences.project50Day,
                  })}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E2742] leading-tight">
                {getGreetingByHour(language)},{' '}
                {isEditingName ? (
                  <input
                    autoFocus
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onBlur={commitName}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitName();
                      if (e.key === 'Escape') {
                        setDraftName(preferences.name);
                        setIsEditingName(false);
                      }
                    }}
                    className="inline-block w-36 bg-white/90 border-b-2 border-[#9E6C7D] px-1.5 py-0.5 text-[#1E2742] focus:outline-none rounded-t-lg"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(preferences.name);
                      setIsEditingName(true);
                    }}
                    title={t.timeline.tapToPersonalizeName}
                    className="inline-flex items-center gap-1.5 underline decoration-[#DFB5C1] decoration-2 underline-offset-4 hover:text-[#683F4E] transition"
                  >
                    {preferences.name}
                    <Pencil className="w-3.5 h-3.5 text-[#9E6C7D]/80" />
                  </button>
                )}
              </h1>
            </div>

            <p className="text-sm text-[#39466A]/85 max-w-lg leading-relaxed">
              {t.timeline.heroSubtitle}
            </p>
          </div>

          {/* Daily Completion Ring + Spark Pill */}
          <div className="flex items-center gap-4 self-start sm:self-center shrink-0">
            <div className="relative w-[72px] h-[72px] flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 72 72">
                <circle
                  cx="36"
                  cy="36"
                  r={ringRadius}
                  fill="none"
                  stroke="#F3EAE2"
                  strokeWidth="6"
                />
                <motion.circle
                  cx="36"
                  cy="36"
                  r={ringRadius}
                  fill="none"
                  stroke="#9E6C7D"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-sm font-bold text-[#1E2742]">{completionPct}%</span>
                <span className="text-[9px] uppercase tracking-wider text-[#825364] font-semibold">
                  {t.timeline.ringTodayLabel}
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#1E2742]">
                {formatMessage(t.timeline.stepsHeld, {
                  completed: completedCount,
                  total: activeDenominator,
                })}
              </p>
              <button
                type="button"
                onClick={onGoToDopamine}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FCF4F6] border border-[#EED4DB] hover:bg-[#F7E6EA] px-3 py-1 text-xs font-semibold text-[#683F4E] transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#9E6C7D]" />
                {formatMessage(t.timeline.sparksForBreaks, { count: sparkBalance })}
              </button>
            </div>
          </div>
        </div>

        {/* Hero Action Bar: Play My Day + Voice Companion Toggle */}
        <div className="relative z-10 mt-5 pt-4 border-t border-[#9E6C7D]/12 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="button"
            onClick={onOpenCinema}
            className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1E2742] hover:bg-[#293452] text-[#FAF6F2] px-5 py-3 text-sm font-semibold shadow-[0_12px_28px_-10px_rgba(30,39,66,0.55)] transition"
          >
            <Film className="w-4 h-4 text-[#DFB5C1]" />
            {t.timeline.playMyDayWalkthrough}
          </button>

          <button
            type="button"
            onClick={onToggleCompanion}
            className={`inline-flex items-center justify-center sm:justify-start gap-2.5 rounded-full px-4 py-3 text-xs font-semibold border transition ${
              preferences.companionActive
                ? 'bg-[#EAF2EC] border-[#5F8B72]/35 text-[#3E6650]'
                : 'bg-white/85 border-[#E6D8CC] text-[#1E2742] hover:bg-[#FCF4F6]'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                preferences.companionActive ? 'bg-[#5F8B72] animate-pulse' : 'bg-[#DFB5C1]'
              }`}
            />
            <Radio className="w-3.5 h-3.5" />
            {preferences.companionActive ? (
              <span>
                {t.timeline.voiceCompanionOn}
                {nextAutoplayTask
                  ? formatMessage(t.timeline.nextAt, {
                      time: formatTime12h(nextAutoplayTask.time, language),
                    })
                  : ''}
              </span>
            ) : (
              <span>{t.timeline.activateScheduledAutoplay}</span>
            )}
          </button>
        </div>
      </section>

      {/* Filter & Routine Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {FILTER_IDS.map((pillId) => {
            const active = filter === pillId;
            const count = tabCounts[pillId];
            return (
              <button
                key={pillId}
                type="button"
                onClick={() => setFilter(pillId)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#1E2742] text-[#FAF6F2] shadow-sm'
                    : 'bg-white/75 border border-[#E6D8CC] text-[#683F4E] hover:bg-[#FCF4F6]'
                }`}
              >
                <span>{t.timeline.filters[pillId]}</span>
                <span
                  className={`text-[10px] rounded-full px-1.5 py-0.5 ${
                    active ? 'bg-white/15 text-[#F7E6EA]' : 'bg-[#F7E6EA] text-[#825364]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleProject50}
            className={`rounded-full px-3.5 py-2 text-xs font-semibold border transition ${
              preferences.project50Enabled
                ? 'bg-[#F7E6EA] border-[#DFB5C1] text-[#683F4E]'
                : 'bg-white/70 border-[#E6D8CC] text-[#825364]'
            }`}
          >
            {preferences.project50Enabled
              ? t.timeline.project50ToggleOn
              : t.timeline.project50ToggleOff}
          </button>

          <button
            type="button"
            onClick={() => onOpenNewTask(filter)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#9E6C7D] hover:bg-[#825364] text-white px-4 py-2 text-xs font-semibold shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" /> {t.timeline.addTask}
          </button>
        </div>
      </div>

      {/* Contextual Project 50 Summary Ribbon when viewing Project 50 tab */}
      {filter === 'project50' && (
        <div className="glass-card rounded-[24px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[#DFB5C1]">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#1E2742] text-[#FAF6F2] px-2.5 py-0.5 text-[11px] font-semibold">
                <Sparkles className="w-3 h-3 text-[#DFB5C1]" />{' '}
                {formatMessage(t.timeline.p50SummaryDayOf50, {
                  day: preferences.project50Day,
                })}
              </span>
              <span className="text-xs font-semibold text-[#683F4E]">
                {formatMessage(t.timeline.p50SummaryRulesToday, {
                  done: project50CompletedToday,
                  total: project50Tasks.length,
                })}
              </span>
            </div>
            <p className="text-xs text-[#39466A]/85">{t.timeline.p50SummaryStrictDesc}</p>
          </div>
          <button
            type="button"
            onClick={onGoToProgress}
            className="shrink-0 rounded-full bg-[#FCF4F6] border border-[#DFB5C1] hover:bg-[#F7E6EA] px-4 py-2 text-xs font-semibold text-[#1E2742] transition"
          >
            {t.timeline.open50DayTracker}
          </button>
        </div>
      )}

      {/* Unified Chronological Timeline */}
      {groupedSections.length === 0 ? (
        <div className="glass-card rounded-[28px] p-10 text-center space-y-3">
          <Feather className="w-7 h-7 text-[#9E6C7D] mx-auto" />
          <p className="font-display text-2xl text-[#1E2742]">{t.timeline.emptyTitle}</p>
          <p className="text-sm text-[#683F4E]/80 max-w-md mx-auto">{t.timeline.emptySubtitle}</p>
          <button
            type="button"
            onClick={() => onOpenNewTask(filter)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1E2742] text-[#FAF6F2] px-5 py-2.5 text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> {t.timeline.createFirstStep}
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedSections.map(({ key, items }) => {
            const meta = t.timeline.blocks[key];
            const blockIcon = BLOCK_ICONS[key];
            const isCollapsed = Boolean(collapsedBlocks[key]);
            const blockDone = items.filter((t) => t.status === 'completed').length;

            return (
              <div key={key} className="space-y-3">
                {/* Collapsible Routine Block Header */}
                <button
                  type="button"
                  onClick={() => toggleBlock(key)}
                  className="w-full flex items-center justify-between gap-3 px-2 py-1 text-left group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#F7E6EA] border border-[#EED4DB] flex items-center justify-center">
                      {blockIcon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1E2742]">
                          {meta.title}
                        </h2>
                        <span className="text-[11px] font-semibold rounded-full bg-white/80 border border-[#E6D8CC] px-2.5 py-0.5 text-[#825364]">
                          {blockDone}/{items.length}
                        </span>
                      </div>
                      <p className="text-xs text-[#825364]/80">{meta.subtitle}</p>
                    </div>
                  </div>
                  <span className="w-8 h-8 rounded-full bg-white/60 group-hover:bg-[#F7E6EA] flex items-center justify-center text-[#683F4E] transition">
                    {isCollapsed ? (
                      <ChevronRight className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </button>

                {/* Timeline Items */}
                <AnimatePresence initial={false}>
                  {!isCollapsed && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="relative pl-6 sm:pl-8 space-y-3.5 overflow-hidden"
                    >
                      {/* Continuous mauve vertical timeline line */}
                      <div
                        aria-hidden
                        className="absolute left-2.5 sm:left-3.5 top-4 bottom-4 w-[2px] bg-gradient-to-b from-[#DFB5C1] via-[#E6D8CC] to-transparent"
                      />

                      {items.map((task) => {
                        const isCompleted = task.status === 'completed';
                        const isReleased = task.status === 'released';
                        const isPassed = isTaskTimePassed(task, nowMinutes);
                        const isPlaying = playingTaskId === task.id;
                        const linkedVoice = task.voiceNoteId
                          ? voiceMap.get(task.voiceNoteId)
                          : undefined;
                        const suggestedTime = suggestShiftedTime(task.time);

                        return (
                          <motion.article
                            layout
                            key={task.id}
                            className={`relative rounded-[24px] p-4 sm:p-5 border transition-all ${
                              isPlaying
                                ? 'bg-[#FCF4F6] border-[#9E6C7D] shadow-[0_14px_34px_-14px_rgba(130,83,100,0.38)]'
                                : isCompleted
                                  ? 'bg-white/65 border-[#E6D8CC]/80'
                                  : isReleased
                                    ? 'bg-[#FAF6F2]/70 border-dashed border-[#DFB5C1]'
                                    : 'glass-card hover:border-[#DFB5C1]'
                            }`}
                          >
                            {/* Timeline Spine Marker */}
                            <span
                              className={`absolute -left-[22px] sm:-left-[26px] top-6 w-3.5 h-3.5 rounded-full border-2 transition-all ${
                                isPlaying
                                  ? 'bg-[#9E6C7D] border-[#FAF6F2] scale-125 shadow-[0_0_0_5px_rgba(158,108,125,0.25)]'
                                  : isCompleted
                                    ? 'bg-[#5F8B72] border-[#FAF6F2]'
                                    : isReleased
                                      ? 'bg-[#E6D8CC] border-[#FAF6F2]'
                                      : 'bg-[#FAF6F2] border-[#9E6C7D]'
                              }`}
                            />

                            <div className="flex items-start gap-3.5">
                              {/* Soft Check Circle */}
                              <button
                                type="button"
                                onClick={() =>
                                  isReleased ? onRestoreTask(task) : onToggleComplete(task)
                                }
                                aria-label={formatMessage(
                                  isCompleted
                                    ? t.timeline.markPendingAria
                                    : t.timeline.completeTaskAria,
                                  { title: task.title }
                                )}
                                className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                                  isCompleted
                                    ? 'bg-[#5F8B72] border-[#5F8B72] text-white scale-105'
                                    : isReleased
                                      ? 'bg-[#F3EAE2] border-[#DFB5C1] text-[#825364]'
                                      : 'border-[#B98796] bg-white hover:bg-[#FCF4F6]'
                                }`}
                              >
                                {isCompleted && <Check className="w-3.5 h-3.5 stroke-[2.6]" />}
                                {isReleased && <Feather className="w-3 h-3" />}
                              </button>

                              {/* Task Main Content */}
                              <div className="flex-1 min-w-0 space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F7E6EA] text-[#683F4E] px-2.5 py-0.5 text-[11px] font-bold">
                                      <Clock className="w-3 h-3" />
                                      {formatTime12h(task.time, language)}
                                    </span>
                                    <span className="text-[11px] font-medium text-[#825364]/80">
                                      {task.durationMinutes}
                                      {t.common.minutesShort}
                                    </span>
                                    <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-[#F3EAE2] text-[#683F4E]">
                                      {t.timeline.categories[task.category]}
                                    </span>
                                    {task.isProject50 && (
                                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#1E2742]/8 text-[#1E2742]">
                                        {task.project50RuleNumber
                                          ? formatMessage(t.timeline.p50RuleBadge, {
                                              num: task.project50RuleNumber,
                                            })
                                          : t.timeline.project50Label}
                                      </span>
                                    )}
                                    {filter === 'all' &&
                                      (task.routine === 'morning' || task.routine === 'night') && (
                                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FCF4F6] border border-[#EED4DB] text-[#825364]">
                                          {task.routine === 'morning'
                                            ? t.timeline.routineTagMorning
                                            : t.timeline.routineTagNight}
                                        </span>
                                      )}
                                    <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#9E6C7D]">
                                      <Sparkles className="w-3 h-3" />+{task.sparks}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => onToggleTaskAutoplay(task.id)}
                                      title={
                                        task.autoplay
                                          ? t.timeline.autoplayOnTitle
                                          : t.timeline.autoplayOffTitle
                                      }
                                      className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                                        task.autoplay
                                          ? 'bg-[#FCF4F6] text-[#825364] border border-[#EED4DB]'
                                          : 'text-[#B98796]/60 hover:bg-[#F3EAE2]'
                                      }`}
                                    >
                                      {task.autoplay ? (
                                        <Bell className="w-3.5 h-3.5" />
                                      ) : (
                                        <BellOff className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onEditTask(task)}
                                      aria-label={formatMessage(t.timeline.editTaskAria, {
                                        title: task.title,
                                      })}
                                      className="w-7 h-7 rounded-full text-[#825364] hover:bg-[#F7E6EA] flex items-center justify-center transition"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>

                                <div>
                                  <h3
                                    className={`text-base font-semibold leading-snug ${
                                      isCompleted
                                        ? 'line-through text-[#39466A]/55'
                                        : isReleased
                                          ? 'text-[#825364]/75 italic'
                                          : 'text-[#1E2742]'
                                    }`}
                                  >
                                    {task.title}
                                  </h3>
                                  {task.notes && (
                                    <p className="text-xs text-[#683F4E]/75 mt-0.5">{task.notes}</p>
                                  )}
                                </div>

                                {/* First-person motivational message card */}
                                {!isReleased && (
                                  <div className="rounded-2xl bg-[#FAF6F2]/90 border border-[#E6D8CC]/70 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                    <div className="space-y-0.5 min-w-0">
                                      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] font-semibold text-[#9E6C7D]">
                                        {linkedVoice ? (
                                          <>
                                            <Mic className="w-3 h-3" />
                                            {formatMessage(t.timeline.yourRecordedVoice, {
                                              title: linkedVoice.title,
                                            })}
                                          </>
                                        ) : (
                                          <>
                                            <Volume2 className="w-3 h-3" />
                                            {t.timeline.firstPersonEncouragement}
                                          </>
                                        )}
                                      </div>
                                      <p className="text-xs text-[#39466A] italic leading-relaxed">
                                        &ldquo;{task.voiceScript}&rdquo;
                                      </p>
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => onPlayTaskVoice(task)}
                                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                                          isPlaying
                                            ? 'bg-[#825364] text-white'
                                            : 'bg-[#1E2742] text-[#FAF6F2] hover:bg-[#293452]'
                                        }`}
                                      >
                                        {isPlaying ? (
                                          <>
                                            <Square className="w-3 h-3 fill-current" />{' '}
                                            {t.common.stop}
                                          </>
                                        ) : (
                                          <>
                                            <Play className="w-3 h-3 fill-current" />{' '}
                                            {t.timeline.playVoice}
                                          </>
                                        )}
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => onPreviewReminder(task)}
                                        title={t.timeline.testCueTitle}
                                        className="rounded-full bg-white border border-[#DFB5C1] hover:bg-[#F7E6EA] px-2.5 py-1.5 text-[11px] font-medium text-[#683F4E] transition"
                                      >
                                        {t.timeline.testCue}
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {/* Compassionate Gentle Care for Passed-Time Tasks (Never red / never guilt) */}
                                {isPassed && (
                                  <div className="rounded-2xl bg-[#FCF4F6] border border-[#EED4DB] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-xs text-[#683F4E]">
                                      {t.timeline.stillOpenPrompt}
                                    </p>
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => onShiftTaskTime(task, suggestedTime)}
                                        className="rounded-full bg-white border border-[#DFB5C1] hover:bg-[#F7E6EA] px-3 py-1 text-[11px] font-semibold text-[#1E2742] transition"
                                      >
                                        {formatMessage(t.timeline.shiftTo, {
                                          time: formatTime12h(suggestedTime, language),
                                        })}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => onReleaseTask(task)}
                                        className="rounded-full px-2.5 py-1 text-[11px] font-medium text-[#825364] hover:bg-[#F7E6EA] transition"
                                      >
                                        {t.timeline.releaseGently}
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {isReleased && (
                                  <div className="flex items-center justify-between gap-2 text-xs text-[#825364]">
                                    <span>{t.timeline.releasedWithKindness}</span>
                                    <button
                                      type="button"
                                      onClick={() => onRestoreTask(task)}
                                      className="underline font-semibold hover:text-[#1E2742]"
                                    >
                                      {t.timeline.bringBack}
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </motion.article>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
