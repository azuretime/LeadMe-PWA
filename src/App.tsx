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
  getCompletionAffirmations,
  getGentleReleaseMessages,
  getGentleShiftMessages,
  getSampleDopamineMenu,
  getSampleTasks,
} from './data/sampleData';
import type {
  ActiveTab,
  AppLanguage,
  DailyTask,
  DopamineItem,
  LeadMeState,
  RoutineBlock,
  TimelineFilter,
  VoiceNoteMeta,
} from './types/leadme';
import {
  formatMessage,
  getDefaultFriendName,
  getTranslations,
  LANGUAGE_META,
  LANGUAGE_OPTIONS,
} from './i18n/translations';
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

const NAV_ICONS: Record<ActiveTab, React.ReactNode> = {
  today: <CalendarHeart className="w-5 h-5" />,
  voice: <Mic className="w-5 h-5" />,
  dopamine: <Coffee className="w-5 h-5" />,
  progress: <BarChart3 className="w-5 h-5" />,
};

export default function App() {
  const [state, setState] = useState<LeadMeState>(() => storageService.loadState());
  const language = state.preferences.language ?? 'en';
  const t = getTranslations(language);

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'today', label: t.nav.today, icon: NAV_ICONS.today },
    { id: 'voice', label: t.nav.voice, icon: NAV_ICONS.voice },
    { id: 'dopamine', label: t.nav.dopamine, icon: NAV_ICONS.dopamine },
    { id: 'progress', label: t.nav.progress, icon: NAV_ICONS.progress },
  ];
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

  // Sync audioEngine speech language and document <html lang="...">
  useEffect(() => {
    audioEngine.setLanguage(language);
    document.documentElement.lang = LANGUAGE_META[language].bcp47;
  }, [language]);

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
          title: formatMessage(
            isScheduledAutoplay ? t.toast.scheduledVoiceCue : t.toast.voiceReminderPreview,
            { time: formatTime12h(task.time, language) }
          ),
          message: `"${task.voiceScript}"`,
          actionLabel: t.toast.markStepDone,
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
        sendGentleNotification(
          `LeadMe · ${formatTime12h(task.time, language)}`,
          `${task.title} — ${task.voiceScript}`
        );
      }

      await audioEngine.playTaskGuidance(task, {
        chime: state.preferences.chimeEnabled,
        chimeVariant: 'reminder',
        includeTimeIntro: true,
        rate: state.preferences.preferredSpeechRate,
        lang: language,
      });

      setPlayingTaskId((curr) => (curr === task.id ? null : curr));
    },
    [
      language,
      showToast,
      state.preferences.chimeEnabled,
      state.preferences.notificationsEnabled,
      state.preferences.preferredSpeechRate,
      t.toast.markStepDone,
      t.toast.scheduledVoiceCue,
      t.toast.voiceReminderPreview,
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
        title: t.toast.leadMeInstalledTitle,
        message: t.toast.leadMeInstalledMessage,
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
        title: t.toast.companionActiveTitle,
        message: t.toast.companionActiveMessage,
      });
    } else {
      audioEngine.stopAllPlayback();
      showToast({
        variant: 'gentle',
        title: t.toast.companionPausedTitle,
        message: t.toast.companionPausedMessage,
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
      const message = pickPersonalizedMessage(
        getCompletionAffirmations(language),
        state.preferences.name,
        {},
        language
      );
      showToast({
        variant: 'celebrate',
        title: t.toast.gentleWinTitle,
        message,
        sparksDelta: task.sparks,
        actionLabel: t.toast.visitDopamineMenu,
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
      title: t.toast.pacedWithKindnessTitle,
      message: pickPersonalizedMessage(
        getGentleShiftMessages(language),
        state.preferences.name,
        { time: formatTime12h(newTime, language) },
        language
      ),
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
        title: t.toast.p50FreshStartTitle,
        message: formatMessage(t.toast.p50FreshStartMessage, {
          name: state.preferences.name || getDefaultFriendName(language),
        }),
      });
    } else {
      showToast({
        variant: 'gentle',
        title: t.toast.releasedWithoutGuiltTitle,
        message: pickPersonalizedMessage(
          getGentleReleaseMessages(language),
          state.preferences.name,
          {},
          language
        ),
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
      lang: language,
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
      title: t.toast.intentionSavedTitle,
      message: formatMessage(t.toast.intentionSavedMessage, {
        title: saved.title,
        time: formatTime12h(saved.time, language),
      }),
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

    const idsToDelete: string[] = [];
    if (meta.taskId) {
      const targetTask = state.tasks.find((t) => t.id === meta.taskId);
      const taskTitle = targetTask?.title.trim();

      const isForTask = (vn: VoiceNoteMeta): boolean => {
        if (vn.taskId === meta.taskId) return true;
        if (!vn.taskId && taskTitle) {
          return (
            vn.title.startsWith(`For: ${taskTitle}`) ||
            vn.title.startsWith(`为：${taskTitle}`) ||
            vn.title.startsWith(`為：${taskTitle}`)
          );
        }
        return false;
      };

      const matching = [meta, ...state.voiceNotes].filter(isForTask);
      for (const oldNote of matching.slice(2)) {
        idsToDelete.push(oldNote.id);
      }
    }

    const obsoleteSet = new Set(idsToDelete);

    setState((prev) => ({
      ...prev,
      voiceNotes: [meta, ...prev.voiceNotes].filter((vn) => !obsoleteSet.has(vn.id)),
      tasks:
        obsoleteSet.size > 0
          ? prev.tasks.map((t) =>
              t.voiceNoteId && obsoleteSet.has(t.voiceNoteId)
                ? { ...t, voiceNoteId: undefined }
                : t
            )
          : prev.tasks,
    }));

    for (const oldId of idsToDelete) {
      await voiceVaultService.deleteBlob(oldId).catch(() => {});
    }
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
        title: t.toast.personalVoiceLinkedTitle,
        message: formatMessage(t.toast.personalVoiceLinkedMessage, { title: target.title }),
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
      title: formatMessage(t.toast.enjoyingDopamineTitle, {
        emoji: item.emoji,
        title: item.title,
      }),
      message: formatMessage(t.toast.enjoyingDopamineMessage, {
        name: state.preferences.name || getDefaultFriendName(language),
      }),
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
      reminderPrompt: formatMessage(t.toast.dopamineTaskReminder, {
        time: formatTime12h(nextSlot, language),
      }),
      voiceScript: item.voiceEncouragement,
      autoplay: true,
      status: 'pending',
      sparks: 5,
      notes: t.toast.dopamineTaskNote,
    };
    setState((prev) => ({ ...prev, tasks: [...prev.tasks, newTask] }));
    showToast({
      variant: 'celebrate',
      title: t.toast.rechargeScheduledTitle,
      message: formatMessage(t.toast.rechargeScheduledMessage, {
        title: item.title,
        time: formatTime12h(nextSlot, language),
      }),
      actionLabel: t.toast.viewTimeline,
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
        title: granted ? t.toast.gentleAlertsReadyTitle : t.toast.browserNotificationsOffTitle,
        message: granted
          ? t.toast.gentleAlertsReadyMessage
          : t.toast.browserNotificationsOffMessage,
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
      title: formatMessage(t.toast.p50DayCompleteTitle, { day: completedDay }),
      message:
        completedDay >= 50
          ? formatMessage(t.toast.p50Day50CompleteMessage, {
              name: state.preferences.name || getDefaultFriendName(language),
            })
          : formatMessage(t.toast.p50DayNextMessage, {
              name: state.preferences.name || getDefaultFriendName(language),
              nextDay: completedDay + 1,
            }),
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
      title: t.toast.p50RestartTitle,
      message: formatMessage(t.toast.p50RestartMessage, {
        name: state.preferences.name || getDefaultFriendName(language),
      }),
    });
  };

  const handleChangeLanguage = (nextLang: AppLanguage) => {
    if (nextLang === language) return;
    audioEngine.stopAllPlayback();
    audioEngine.setLanguage(nextLang);
    document.documentElement.lang = LANGUAGE_META[nextLang].bcp47;

    setState((prev) => {
      const prevLang = prev.preferences.language ?? 'en';
      const prevTaskMap = new Map(getSampleTasks(prevLang).map((item) => [item.id, item]));
      const nextTaskMap = new Map(getSampleTasks(nextLang).map((item) => [item.id, item]));
      const prevDopamineMap = new Map(
        getSampleDopamineMenu(prevLang).map((item) => [item.id, item])
      );
      const nextDopamineMap = new Map(
        getSampleDopamineMenu(nextLang).map((item) => [item.id, item])
      );

      const defaultNames = new Set([
        getDefaultFriendName('en'),
        getDefaultFriendName('zh-CN'),
        getDefaultFriendName('zh-TW'),
      ]);
      const nextName = defaultNames.has(prev.preferences.name.trim())
        ? getDefaultFriendName(nextLang)
        : prev.preferences.name;

      const localizedTasks = prev.tasks.map((task) => {
        const prevSample = prevTaskMap.get(task.id);
        const nextSample = nextTaskMap.get(task.id);
        if (!prevSample || !nextSample) return task;
        return {
          ...task,
          title: task.title === prevSample.title ? nextSample.title : task.title,
          reminderPrompt:
            task.reminderPrompt === prevSample.reminderPrompt
              ? nextSample.reminderPrompt
              : task.reminderPrompt,
          voiceScript:
            task.voiceScript === prevSample.voiceScript ? nextSample.voiceScript : task.voiceScript,
          notes:
            (task.notes ?? '') === (prevSample.notes ?? '') ? nextSample.notes : task.notes,
        };
      });

      const localizedDopamine = prev.dopamineMenu.map((item) => {
        const prevSample = prevDopamineMap.get(item.id);
        const nextSample = nextDopamineMap.get(item.id);
        if (!prevSample || !nextSample) return item;
        return {
          ...item,
          title: item.title === prevSample.title ? nextSample.title : item.title,
          description:
            item.description === prevSample.description
              ? nextSample.description
              : item.description,
          voiceEncouragement:
            item.voiceEncouragement === prevSample.voiceEncouragement
              ? nextSample.voiceEncouragement
              : item.voiceEncouragement,
        };
      });

      return {
        ...prev,
        preferences: {
          ...prev.preferences,
          name: nextName,
          language: nextLang,
        },
        tasks: localizedTasks,
        dopamineMenu: localizedDopamine,
      };
    });
  };

  const handleResetSample = () => {
    audioEngine.stopAllPlayback();
    const fresh = storageService.resetToSample(language);
    setState(fresh);
    showToast({
      variant: 'gentle',
      title: t.toast.sampleRestoredTitle,
      message: t.toast.sampleRestoredMessage,
    });
  };

  const handleResetAllData = async () => {
    audioEngine.stopAllPlayback();
    await voiceVaultService.clearAll();
    const fresh = storageService.resetAllData(language);
    setState(fresh);
    showToast({
      variant: 'gentle',
      title: t.toast.resetAllDoneTitle,
      message: t.toast.resetAllDoneMessage,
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
              <p className="text-[11px] text-[#825364] mt-0.5">{t.nav.brandSubtitle}</p>
            </div>
          </div>

          {/* Primary Nav */}
          <nav className="space-y-1.5" aria-label={t.nav.mainNavAria}>
            {navItems.map((item) => {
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
              {t.nav.quickActionsTitle}
            </p>
            <button
              type="button"
              onClick={() => {
                audioEngine.unlockAudio();
                setIsCinemaOpen(true);
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1E2742] hover:bg-[#293452] text-[#FAF6F2] px-4 py-2.5 text-xs font-semibold transition"
            >
              <Film className="w-3.5 h-3.5 text-[#DFB5C1]" /> {t.nav.playMyDay}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingTask(null);
                setIsTaskModalOpen(true);
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white border border-[#DFB5C1] hover:bg-[#F7E6EA] text-[#1E2742] px-4 py-2.5 text-xs font-semibold transition"
            >
              <Plus className="w-3.5 h-3.5 text-[#9E6C7D]" /> {t.nav.newDailyIntention}
            </button>
          </div>
        </div>

        {/* Bottom Language Pill, Companion & Install Status */}
        <div className="space-y-2.5">
          <div
            className="grid grid-cols-3 gap-1 rounded-2xl bg-[#FCF4F6] border border-[#EED4DB] p-1"
            role="group"
            aria-label={t.settings.languageTitle}
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => handleChangeLanguage(opt.code)}
                  className={`rounded-xl py-1.5 text-[11px] font-semibold transition ${
                    active
                      ? 'bg-[#1E2742] text-[#FAF6F2] shadow-sm'
                      : 'text-[#683F4E] hover:bg-white/70'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              );
            })}
          </div>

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
                ? t.nav.autoplayCompanionOn
                : t.nav.enableVoiceAutoplay}
            </span>
          </button>

          {installPrompt && (
            <button
              type="button"
              onClick={handleInstallPwa}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#F7E6EA] hover:bg-[#EED4DB] text-[#683F4E] px-3.5 py-2.5 text-xs font-semibold transition"
            >
              <Download className="w-3.5 h-3.5" /> {t.nav.installLeadMeApp}
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-30 pt-safe pb-3 px-4 bg-[#FDFBF9]/95 backdrop-blur-xl border-b border-[#9E6C7D]/16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img src="/icons/icon.svg" alt="LeadMe" className="w-8 h-8 rounded-xl" />
          <div>
            <p className="font-display text-xl font-bold text-[#1E2742] leading-none">LeadMe</p>
            <p className="text-[10px] text-[#825364]">{t.nav.mobileBrandSubtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div
            className="inline-flex items-center rounded-full bg-[#FCF4F6] border border-[#EED4DB] p-0.5"
            role="group"
            aria-label={t.settings.languageTitle}
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => handleChangeLanguage(opt.code)}
                  className={`rounded-full px-2 py-1 text-[10px] font-bold transition ${
                    active ? 'bg-[#1E2742] text-[#FAF6F2]' : 'text-[#683F4E]'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              );
            })}
          </div>

          {installPrompt && (
            <button
              type="button"
              onClick={handleInstallPwa}
              className="inline-flex items-center gap-1 rounded-full bg-[#F7E6EA] text-[#683F4E] px-3 py-1.5 text-[11px] font-semibold"
            >
              <Download className="w-3 h-3" /> {t.nav.installShort}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setIsTaskModalOpen(true);
            }}
            aria-label={t.nav.addTaskAria}
            className="w-9 h-9 rounded-full bg-[#1E2742] text-[#FAF6F2] flex items-center justify-center shadow-sm"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 pt-[4.5rem] lg:pt-0 lg:pl-72">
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
                  language={language}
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
                  language={language}
                  onEnjoyItem={handleEnjoyDopamineItem}
                  onAddItem={(item) =>
                    setState((prev) => ({
                      ...prev,
                      dopamineMenu: [item, ...prev.dopamineMenu],
                    }))
                  }
                  onUpdateItem={(updatedItem) =>
                    setState((prev) => ({
                      ...prev,
                      dopamineMenu: prev.dopamineMenu.map((d) =>
                        d.id === updatedItem.id ? updatedItem : d
                      ),
                    }))
                  }
                  onDeleteItem={(itemId) =>
                    setState((prev) => ({
                      ...prev,
                      dopamineMenu: prev.dopamineMenu.filter((d) => d.id !== itemId),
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
                  onChangeLanguage={handleChangeLanguage}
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
                  onResetAllData={handleResetAllData}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile Bottom Glass Nav */}
      <nav
        aria-label={t.nav.mobileNavAria}
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 glass-nav border-t px-2 pt-2 pb-safe"
      >
        <div className="max-w-md mx-auto grid grid-cols-4 gap-1">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-w-0 flex flex-col items-center justify-center gap-1 px-2 py-1.5 rounded-2xl transition ${
                  active ? 'bg-[#1E2742] text-[#FAF6F2]' : 'text-[#825364]'
                }`}
              >
                <span className={active ? 'text-[#DFB5C1]' : ''}>{item.icon}</span>
                <span className="text-[10px] font-semibold truncate max-w-full leading-tight">
                  {item.label}
                </span>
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
        language={language}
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
        language={language}
        onClose={() => setIsCinemaOpen(false)}
      />

      {/* Gentle Positive Reinforcement & Scheduled Reminder Toast */}
      <ReinforcementToast notice={notice} language={language} onDismiss={() => setNotice(null)} />
    </div>
  );
}
