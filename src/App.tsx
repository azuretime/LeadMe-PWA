import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  CalendarHeart,
  Coffee,
  Download,
  Film,
  Mic,
  Plus,
  Radio,
  Sparkles,
} from 'lucide-react';
import {
  COMPLETION_AFFIRMATIONS,
  GENTLE_RELEASE_MESSAGES,
  GENTLE_SHIFT_MESSAGES,
} from './data/sampleData';
import type {
  ActiveTab,
  DailyTask,
  DopamineItem,
  LeadMeState,
  RoutineBlock,
  TimelineFilter,
  VoiceNoteMeta,
} from './types/leadme';
import { storageService } from './services/storageService';
import { voiceVaultService } from './services/voiceVaultService';
import { audioEngine } from './services/audioEngine';
import {
  type BeforeInstallPromptEvent,
  requestNotificationPermission,
  sendGentleNotification,
} from './services/pwaService';
import {
  formatTime12h,
  getNowMinutes,
  pickPersonalizedMessage,
  suggestShiftedTime,
  timeToMinutes,
} from './utils/time';
import { updateTodayHabitLog } from './utils/habitInsights';
import { TimelineView } from './components/TimelineView';
import { VoiceStudioView } from './components/VoiceStudioView';
import { DopamineMenuView } from './components/DopamineMenuView';
import { ProgressDashboardView } from './components/ProgressDashboardView';
import { TaskEditorModal } from './components/TaskEditorModal';
import { GuidedDayReplay } from './components/GuidedDayReplay';
import { ReinforcementToast, type ToastNotice } from './components/ReinforcementToast';

const NAV_ITEMS: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
  { id: 'today', label: 'Today', icon: <CalendarHeart className="w-5 h-5" /> },
  { id: 'voice', label: 'My Voice', icon: <Mic className="w-5 h-5" /> },
  { id: 'dopamine', label: 'Dopamine', icon: <Coffee className="w-5 h-5" /> },
  { id: 'progress', label: 'Progress', icon: <BarChart3 className="w-5 h-5" /> },
];

export default function App() {
  const [state, setState] = useState<LeadMeState>(() => storageService.loadState());
  const [activeTab, setActiveTab] = useState<ActiveTab>('today');
  const [editingTask, setEditingTask] = useState<DailyTask | null>(null);
  const [newTaskContext, setNewTaskContext] = useState<{
    routine: RoutineBlock;
    isProject50: boolean;
  }>({ routine: 'daytime', isProject50: false });
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isCinemaOpen, setIsCinemaOpen] = useState(false);
  const [playingTaskId, setPlayingTaskId] = useState<string | null>(null);
  const [notice, setNotice] = useState<ToastNotice | null>(null);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const toastTimerRef = useRef<number | null>(null);

  // Persist planner state to localStorage on every update
  useEffect(() => {
    storageService.saveState(state);
  }, [state]);

  // Capture PWA install prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const showToast = useCallback((next: Omit<ToastNotice, 'id'>, durationMs = 6500) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setNotice({ ...next, id: `toast-${Date.now()}` });
    toastTimerRef.current = window.setTimeout(() => {
      setNotice(null);
    }, durationMs);
  }, []);

  const triggerTaskReminder = useCallback(
    async (task: DailyTask, isScheduledAutoplay = false) => {
      setPlayingTaskId(task.id);
      setState((prev) => ({
        ...prev,
        dailyHabitLogs: updateTodayHabitLog(
          prev.dailyHabitLogs,
          prev.activeDate,
          task.id,
          (o) => ({ ...o, voice: true })
        ),
      }));
      showToast(
        {
          variant: 'reminder',
          title: isScheduledAutoplay
            ? `Scheduled Voice Cue · ${formatTime12h(task.time)}`
            : `Voice Reminder Preview · ${formatTime12h(task.time)}`,
          message: `"${task.voiceScript}"`,
          actionLabel: 'Mark Step Done',
          onAction: () => {
            setState((prev) => {
              const target = prev.tasks.find((t) => t.id === task.id);
              if (!target || target.status === 'completed') return prev;
              return {
                ...prev,
                sparkBalance: prev.sparkBalance + target.sparks,
                totalSparksEarned: prev.totalSparksEarned + target.sparks,
                tasks: prev.tasks.map((t) =>
                  t.id === task.id
                    ? { ...t, status: 'completed', completedAt: new Date().toISOString() }
                    : t
                ),
              };
            });
          },
        },
        9500
      );

      if (isScheduledAutoplay && state.preferences.notificationsEnabled && document.hidden) {
        sendGentleNotification(`LeadMe · ${formatTime12h(task.time)}`, `${task.title} — ${task.voiceScript}`);
      }

      await audioEngine.playTaskGuidance(task, {
        chime: state.preferences.chimeEnabled,
        chimeVariant: 'reminder',
        includeTimeIntro: true,
        rate: state.preferences.preferredSpeechRate,
      });

      setPlayingTaskId((curr) => (curr === task.id ? null : curr));
    },
    [
      showToast,
      state.preferences.chimeEnabled,
      state.preferences.notificationsEnabled,
      state.preferences.preferredSpeechRate,
    ]
  );

  // Live minute ticker & scheduled voice autoplay engine
  useEffect(() => {
    const checkSchedule = () => {
      setNowTick(Date.now());
      if (!state.preferences.companionActive || isCinemaOpen) return;

      const nowMins = getNowMinutes();
      const dueTask = state.tasks.find((t) => {
        if (t.status !== 'pending' || !t.autoplay) return false;
        if (!state.preferences.project50Enabled && t.routine === 'project50') return false;
        if (state.triggeredReminderIds.includes(t.id)) return false;
        const diff = nowMins - timeToMinutes(t.time);
        return diff >= 0 && diff <= 1;
      });

      if (dueTask) {
        setState((prev) => ({
          ...prev,
          triggeredReminderIds: [...prev.triggeredReminderIds, dueTask.id],
        }));
        void triggerTaskReminder(dueTask, true);
      }
    };

    const interval = window.setInterval(checkSchedule, 15000);
    return () => window.clearInterval(interval);
  }, [
    state.preferences.companionActive,
    state.preferences.project50Enabled,
    state.tasks,
    state.triggeredReminderIds,
    isCinemaOpen,
    triggerTaskReminder,
  ]);

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
      showToast({
        variant: 'celebrate',
        title: 'LeadMe Installed',
        message: 'Your calm voice companion is now ready right from your home screen or desktop.',
      });
    }
  };

  const handleToggleCompanion = async () => {
    const nextActive = !state.preferences.companionActive;
    if (nextActive) {
      await audioEngine.unlockAudio();
      if (state.preferences.chimeEnabled) {
        await audioEngine.playGentleChime('reminder');
      }
      showToast({
        variant: 'celebrate',
        title: 'Voice Companion Active',
        message:
          'Audio is unlocked for this session. Scheduled tasks with the bell icon will play your reminder and voice message right on time.',
      });
    } else {
      audioEngine.stopAllPlayback();
      showToast({
        variant: 'gentle',
        title: 'Voice Companion Paused',
        message: 'Autoplay reminders are resting quietly. You can still tap Play Voice anytime.',
      });
    }

    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, companionActive: nextActive },
    }));
  };

  const handleToggleComplete = async (task: DailyTask) => {
    const completing = task.status !== 'completed';
    setState((prev) => ({
      ...prev,
      sparkBalance: Math.max(0, prev.sparkBalance + (completing ? task.sparks : -task.sparks)),
      totalSparksEarned: Math.max(
        0,
        prev.totalSparksEarned + (completing ? task.sparks : -task.sparks)
      ),
      dailyHabitLogs: updateTodayHabitLog(
        prev.dailyHabitLogs,
        prev.activeDate,
        task.id,
        (o) => ({ ...o, s: completing ? 'completed' : 'pending' })
      ),
      tasks: prev.tasks.map((t) =>
        t.id === task.id
          ? {
              ...t,
              status: completing ? 'completed' : 'pending',
              completedAt: completing ? new Date().toISOString() : undefined,
            }
          : t
      ),
    }));

    if (completing) {
      if (state.preferences.chimeEnabled) {
        void audioEngine.playGentleChime('complete');
      }
      const message = pickPersonalizedMessage(COMPLETION_AFFIRMATIONS, state.preferences.name);
      showToast({
        variant: 'celebrate',
        title: 'Gentle Win Celebrated',
        message,
        sparksDelta: task.sparks,
        actionLabel: 'Visit Dopamine Menu',
        onAction: () => setActiveTab('dopamine'),
      });
    }
  };

  const handleShiftTaskTime = (task: DailyTask, newTime: string) => {
    setState((prev) => ({
      ...prev,
      triggeredReminderIds: prev.triggeredReminderIds.filter((id) => id !== task.id),
      dailyHabitLogs: updateTodayHabitLog(
        prev.dailyHabitLogs,
        prev.activeDate,
        task.id,
        (o) => ({ ...o, shifts: o.shifts + 1 })
      ),
      tasks: prev.tasks.map((t) => (t.id === task.id ? { ...t, time: newTime } : t)),
    }));
    showToast({
      variant: 'gentle',
      title: 'Paced With Kindness',
      message: pickPersonalizedMessage(GENTLE_SHIFT_MESSAGES, state.preferences.name, {
        time: formatTime12h(newTime),
      }),
    });
  };

  const handleReleaseTask = (task: DailyTask) => {
    const resetsStrictProject50 = Boolean(task.isProject50 && state.preferences.project50Enabled);
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === task.id ? { ...t, status: 'released' } : t)),
      dailyHabitLogs: updateTodayHabitLog(
        prev.dailyHabitLogs,
        prev.activeDate,
        task.id,
        (o) => ({ ...o, s: 'released' })
      ),
      preferences: resetsStrictProject50
        ? { ...prev.preferences, project50Day: 1 }
        : prev.preferences,
      project50Log: resetsStrictProject50 ? [] : prev.project50Log,
    }));

    if (resetsStrictProject50) {
      showToast({
        variant: 'gentle',
        title: 'Fresh Start at Day 1 · Zero Guilt',
        message: `Released gently, ${state.preferences.name}. Under Project 50’s strict rule, your tracker restarts cleanly at Day 1—every fresh start builds deeper self-trust.`,
      });
    } else {
      showToast({
        variant: 'gentle',
        title: 'Released Without Guilt',
        message: pickPersonalizedMessage(GENTLE_RELEASE_MESSAGES, state.preferences.name),
      });
    }
  };

  const handleRestoreTask = (task: DailyTask) => {
    setState((prev) => ({
      ...prev,
      dailyHabitLogs: updateTodayHabitLog(
        prev.dailyHabitLogs,
        prev.activeDate,
        task.id,
        (o) => ({ ...o, s: 'pending' })
      ),
      tasks: prev.tasks.map((t) => (t.id === task.id ? { ...t, status: 'pending' } : t)),
    }));
  };

  const handlePlayTaskVoice = async (task: DailyTask) => {
    if (playingTaskId === task.id) {
      audioEngine.stopAllPlayback();
      setPlayingTaskId(null);
      return;
    }
    setPlayingTaskId(task.id);
    setState((prev) => ({
      ...prev,
      dailyHabitLogs: updateTodayHabitLog(
        prev.dailyHabitLogs,
        prev.activeDate,
        task.id,
        (o) => ({ ...o, voice: true })
      ),
    }));
    await audioEngine.playTaskGuidance(task, {
      chime: state.preferences.chimeEnabled,
      chimeVariant: 'reminder',
      includeTimeIntro: false,
      rate: state.preferences.preferredSpeechRate,
    });
    setPlayingTaskId((curr) => (curr === task.id ? null : curr));
  };

  const handleSaveTask = (saved: DailyTask) => {
    setState((prev) => {
      const exists = prev.tasks.some((t) => t.id === saved.id);
      return {
        ...prev,
        tasks: exists
          ? prev.tasks.map((t) => (t.id === saved.id ? saved : t))
          : [...prev.tasks, saved],
      };
    });
    showToast({
      variant: 'celebrate',
      title: 'Intention Saved',
      message: `"${saved.title}" is softly scheduled for ${formatTime12h(saved.time)}.`,
    });
  };

  const handleDeleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  };

  const handleSaveVoiceNote = async (meta: VoiceNoteMeta, blob: Blob) => {
    await voiceVaultService.saveBlob(meta.id, blob);
    setState((prev) => ({
      ...prev,
      voiceNotes: [meta, ...prev.voiceNotes],
    }));
  };

  const handleDeleteVoiceNote = async (voiceId: string) => {
    await voiceVaultService.deleteBlob(voiceId);
    setState((prev) => ({
      ...prev,
      voiceNotes: prev.voiceNotes.filter((v) => v.id !== voiceId),
      tasks: prev.tasks.map((t) =>
        t.voiceNoteId === voiceId ? { ...t, voiceNoteId: undefined } : t
      ),
    }));
  };

  const handleAssignVoiceToTask = (taskId: string, voiceId: string | undefined) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, voiceNoteId: voiceId } : t)),
    }));
    const target = state.tasks.find((t) => t.id === taskId);
    if (target && voiceId) {
      showToast({
        variant: 'celebrate',
        title: 'Personal Voice Linked',
        message: `Your own voice will now guide "${target.title}".`,
      });
    }
  };

  const handleEnjoyDopamineItem = (item: DopamineItem) => {
    setState((prev) => {
      const spend = prev.sparkBalance >= item.sparkCost ? item.sparkCost : 0;
      return {
        ...prev,
        sparkBalance: prev.sparkBalance - spend,
        dopamineMenu: prev.dopamineMenu.map((d) =>
          d.id === item.id ? { ...d, timesEnjoyed: d.timesEnjoyed + 1 } : d
        ),
      };
    });
    showToast({
      variant: 'celebrate',
      title: `${item.emoji} Enjoying ${item.title}`,
      message: `Guilt-free recharge started, ${state.preferences.name}. Let yourself soak in every minute.`,
    });
  };

  const handleScheduleDopamineToday = (item: DopamineItem) => {
    const nextSlot = suggestShiftedTime('09:00');
    const newTask: DailyTask = {
      id: `dop-task-${Date.now()}`,
      title: `${item.emoji} ${item.title}`,
      time: nextSlot,
      durationMinutes: item.durationMinutes,
      routine: 'daytime',
      category: 'rest',
      reminderPrompt: `It is ${formatTime12h(nextSlot)} — time for your planned recharge break.`,
      voiceScript: item.voiceEncouragement,
      autoplay: true,
      status: 'pending',
      sparks: 5,
      notes: 'Added from your Dopamine Menu',
    };
    setState((prev) => ({ ...prev, tasks: [...prev.tasks, newTask] }));
    showToast({
      variant: 'celebrate',
      title: 'Recharge Scheduled',
      message: `Tucked "${item.title}" onto today’s timeline at ${formatTime12h(nextSlot)}.`,
      actionLabel: 'View Timeline',
      onAction: () => setActiveTab('today'),
    });
  };

  const handleToggleNotifications = async () => {
    if (!state.preferences.notificationsEnabled) {
      const granted = await requestNotificationPermission();
      setState((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, notificationsEnabled: granted },
      }));
      showToast({
        variant: granted ? 'celebrate' : 'gentle',
        title: granted ? 'Gentle Alerts Ready' : 'Browser Notifications Off',
        message: granted
          ? 'LeadMe can softly nudge you when the tab is minimized.'
          : 'Your browser blocked notifications — in-app voice reminders still work beautifully.',
      });
    } else {
      setState((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, notificationsEnabled: false },
      }));
    }
  };

  const handleOpenNewTask = (contextFilter?: TimelineFilter) => {
    setEditingTask(null);
    if (contextFilter === 'morning') {
      setNewTaskContext({ routine: 'morning', isProject50: false });
    } else if (contextFilter === 'night') {
      setNewTaskContext({ routine: 'night', isProject50: false });
    } else if (contextFilter === 'project50') {
      setNewTaskContext({ routine: 'project50', isProject50: true });
    } else {
      setNewTaskContext({ routine: 'daytime', isProject50: false });
    }
    setIsTaskModalOpen(true);
  };

  const handleCompleteProject50Day = () => {
    const completedDay = state.preferences.project50Day;
    const p50Count = state.tasks.filter((t) => Boolean(t.isProject50)).length;
    setState((prev) => {
      const nextLog = [
        ...prev.project50Log.filter((e) => e.day !== completedDay),
        {
          day: completedDay,
          status: 'completed' as const,
          rulesCompleted: p50Count,
          date: prev.activeDate,
        },
      ].sort((a, b) => a.day - b.day);

      return {
        ...prev,
        project50Log: nextLog,
        preferences: {
          ...prev.preferences,
          project50Day: Math.min(50, completedDay + 1),
        },
      };
    });

    if (state.preferences.chimeEnabled) {
      void audioEngine.playGentleChime('complete');
    }
    showToast({
      variant: 'celebrate',
      title: `Project 50 · Day ${completedDay} Complete!`,
      message:
        completedDay >= 50
          ? `You kept all 7 promises for 50 straight days, ${state.preferences.name}. Truly extraordinary self-trust.`
          : `All 7 rules kept, ${state.preferences.name}! You’ve unlocked Day ${completedDay + 1} of 50.`,
    });
  };

  const handleRestartProject50 = () => {
    setState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        project50Day: 1,
      },
      project50Log: [],
    }));
    showToast({
      variant: 'gentle',
      title: 'Project 50 · Fresh Day 1',
      message: `Restarting at Day 1 isn’t failure, ${state.preferences.name}—it’s choosing to keep showing up with honesty and kindness.`,
    });
  };

  const handleResetSample = () => {
    audioEngine.stopAllPlayback();
    const fresh = storageService.resetToSample();
    setState(fresh);
    showToast({
      variant: 'gentle',
      title: 'Fresh Sample Day Restored',
      message: 'Project 50, Morning & Night routines, and your Dopamine Menu are ready to explore.',
    });
  };

  return (
    <div className="min-h-dvh flex flex-col lg:flex-row">
      {/* Desktop PC Left Sanctuary Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:fixed lg:inset-y-0 lg:left-0 glass-nav border-r px-5 py-7 justify-between z-30">
        <div className="space-y-8">
          {/* Brand Mark */}
          <div className="flex items-center gap-3 px-2">
            <img
              src="/icons/icon.svg"
              alt="LeadMe logo"
              className="w-11 h-11 rounded-2xl shadow-sm"
            />
            <div>
              <p className="font-display text-2xl font-bold text-[#1E2742] leading-none">
                LeadMe
              </p>
              <p className="text-[11px] text-[#825364] mt-0.5">Your Voice Companion</p>
            </div>
          </div>

          {/* Primary Nav */}
          <nav className="space-y-1.5" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? 'bg-[#1E2742] text-[#FAF6F2] shadow-md'
                      : 'text-[#683F4E] hover:bg-[#FCF4F6]'
                  }`}
                >
                  <span className={active ? 'text-[#DFB5C1]' : 'text-[#9E6C7D]'}>
                    {item.icon}
                  </span>
                  {item.label}
                  {item.id === 'dopamine' && (
                    <span
                      className={`ml-auto inline-flex items-center gap-0.5 text-[11px] rounded-full px-2 py-0.5 ${
                        active ? 'bg-white/15 text-[#F7E6EA]' : 'bg-[#F7E6EA] text-[#683F4E]'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      {state.sparkBalance}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Desktop Quick Actions */}
          <div className="rounded-3xl bg-[#FCF4F6] border border-[#EED4DB] p-4 space-y-2.5">
            <p className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#9E6C7D]">
              Quick Sanctuary Actions
            </p>
            <button
              type="button"
              onClick={() => {
                audioEngine.unlockAudio();
                setIsCinemaOpen(true);
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1E2742] hover:bg-[#293452] text-[#FAF6F2] px-4 py-2.5 text-xs font-semibold transition"
            >
              <Film className="w-3.5 h-3.5 text-[#DFB5C1]" /> Play My Day (1–2m)
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingTask(null);
                setIsTaskModalOpen(true);
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white border border-[#DFB5C1] hover:bg-[#F7E6EA] text-[#1E2742] px-4 py-2.5 text-xs font-semibold transition"
            >
              <Plus className="w-3.5 h-3.5 text-[#9E6C7D]" /> New Daily Intention
            </button>
          </div>
        </div>

        {/* Bottom Companion & Install Status */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleToggleCompanion}
            className={`w-full flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs font-semibold border transition ${
              state.preferences.companionActive
                ? 'bg-[#EAF2EC] border-[#5F8B72]/35 text-[#3E6650]'
                : 'bg-white/75 border-[#E6D8CC] text-[#683F4E] hover:bg-[#FCF4F6]'
            }`}
          >
            <Radio className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {state.preferences.companionActive
                ? 'Autoplay Companion On'
                : 'Enable Voice Autoplay'}
            </span>
          </button>

          {installPrompt && (
            <button
              type="button"
              onClick={handleInstallPwa}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#F7E6EA] hover:bg-[#EED4DB] text-[#683F4E] px-3.5 py-2.5 text-xs font-semibold transition"
            >
              <Download className="w-3.5 h-3.5" /> Install LeadMe App
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 glass-nav border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img src="/icons/icon.svg" alt="LeadMe" className="w-8 h-8 rounded-xl" />
          <div>
            <p className="font-display text-xl font-bold text-[#1E2742] leading-none">LeadMe</p>
            <p className="text-[10px] text-[#825364]">Powered by your voice</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {installPrompt && (
            <button
              type="button"
              onClick={handleInstallPwa}
              className="inline-flex items-center gap-1 rounded-full bg-[#F7E6EA] text-[#683F4E] px-3 py-1.5 text-[11px] font-semibold"
            >
              <Download className="w-3 h-3" /> Install
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setIsTaskModalOpen(true);
            }}
            aria-label="Add task"
            className="w-9 h-9 rounded-full bg-[#1E2742] text-[#FAF6F2] flex items-center justify-center shadow-sm"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 lg:pl-72">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 pt-5 sm:pt-8 pb-28 lg:pb-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              {activeTab === 'today' && (
                <TimelineView
                  tasks={state.tasks}
                  voiceNotes={state.voiceNotes}
                  preferences={state.preferences}
                  sparkBalance={state.sparkBalance}
                  playingTaskId={playingTaskId}
                  nowTick={nowTick}
                  onUpdateName={(name) =>
                    setState((prev) => ({
                      ...prev,
                      preferences: { ...prev.preferences, name },
                    }))
                  }
                  onToggleCompanion={handleToggleCompanion}
                  onToggleProject50={() =>
                    setState((prev) => ({
                      ...prev,
                      preferences: {
                        ...prev.preferences,
                        project50Enabled: !prev.preferences.project50Enabled,
                      },
                    }))
                  }
                  onOpenCinema={() => {
                    audioEngine.unlockAudio();
                    setIsCinemaOpen(true);
                  }}
                  onOpenNewTask={handleOpenNewTask}
                  onEditTask={(task) => {
                    setEditingTask(task);
                    setIsTaskModalOpen(true);
                  }}
                  onToggleComplete={handleToggleComplete}
                  onShiftTaskTime={handleShiftTaskTime}
                  onReleaseTask={handleReleaseTask}
                  onRestoreTask={handleRestoreTask}
                  onPlayTaskVoice={handlePlayTaskVoice}
                  onPreviewReminder={(task) => void triggerTaskReminder(task, false)}
                  onToggleTaskAutoplay={(taskId) =>
                    setState((prev) => ({
                      ...prev,
                      tasks: prev.tasks.map((t) =>
                        t.id === taskId ? { ...t, autoplay: !t.autoplay } : t
                      ),
                    }))
                  }
                  onGoToDopamine={() => setActiveTab('dopamine')}
                  onGoToProgress={() => setActiveTab('progress')}
                />
              )}

              {activeTab === 'voice' && (
                <VoiceStudioView
                  voiceNotes={state.voiceNotes}
                  tasks={state.tasks}
                  userName={state.preferences.name}
                  onSaveVoiceNote={handleSaveVoiceNote}
                  onDeleteVoiceNote={handleDeleteVoiceNote}
                  onAssignVoiceToTask={handleAssignVoiceToTask}
                />
              )}

              {activeTab === 'dopamine' && (
                <DopamineMenuView
                  items={state.dopamineMenu}
                  sparkBalance={state.sparkBalance}
                  userName={state.preferences.name}
                  onEnjoyItem={handleEnjoyDopamineItem}
                  onAddItem={(item) =>
                    setState((prev) => ({
                      ...prev,
                      dopamineMenu: [item, ...prev.dopamineMenu],
                    }))
                  }
                  onScheduleItemToday={handleScheduleDopamineToday}
                />
              )}

              {activeTab === 'progress' && (
                <ProgressDashboardView
                  tasks={state.tasks}
                  history={state.history}
                  dailyHabitLogs={state.dailyHabitLogs}
                  monthlyHabitSummaries={state.monthlyHabitSummaries}
                  activeDate={state.activeDate}
                  project50Log={state.project50Log}
                  voiceNotes={state.voiceNotes}
                  dopamineMenu={state.dopamineMenu}
                  sparkBalance={state.sparkBalance}
                  totalSparksEarned={state.totalSparksEarned}
                  preferences={state.preferences}
                  onToggleTaskComplete={handleToggleComplete}
                  onCompleteProject50Day={handleCompleteProject50Day}
                  onRestartProject50={handleRestartProject50}
                  onEditHabitTask={(task) => {
                    setEditingTask(task);
                    setIsTaskModalOpen(true);
                  }}
                  onOpenVoiceStudio={() => setActiveTab('voice')}
                  onToggleChime={() =>
                    setState((prev) => ({
                      ...prev,
                      preferences: {
                        ...prev.preferences,
                        chimeEnabled: !prev.preferences.chimeEnabled,
                      },
                    }))
                  }
                  onToggleNotifications={handleToggleNotifications}
                  onResetSampleData={handleResetSample}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile Bottom Glass Nav */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 glass-nav border-t px-3 pt-2 pb-safe"
      >
        <div className="max-w-md mx-auto grid grid-cols-4 gap-1">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-2xl transition ${
                  active ? 'bg-[#1E2742] text-[#FAF6F2]' : 'text-[#825364]'
                }`}
              >
                <span className={active ? 'text-[#DFB5C1]' : ''}>{item.icon}</span>
                <span className="text-[10px] font-semibold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Task Create / Edit + Inline Voice Recording Modal */}
      <TaskEditorModal
        isOpen={isTaskModalOpen}
        task={editingTask}
        defaultRoutine={newTaskContext.routine}
        defaultIsProject50={newTaskContext.isProject50}
        voiceNotes={state.voiceNotes}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
        onQuickRecordSaved={handleSaveVoiceNote}
      />

      {/* 1–2 Minute Guided Cinema Day Walkthrough */}
      <GuidedDayReplay
        isOpen={isCinemaOpen}
        tasks={state.tasks.filter((t) =>
          state.preferences.project50Enabled ? true : t.routine !== 'project50'
        )}
        userName={state.preferences.name}
        chimeEnabled={state.preferences.chimeEnabled}
        onClose={() => setIsCinemaOpen(false)}
      />

      {/* Gentle Positive Reinforcement & Scheduled Reminder Toast */}
      <ReinforcementToast notice={notice} onDismiss={() => setNotice(null)} />
    </div>
  );
}
