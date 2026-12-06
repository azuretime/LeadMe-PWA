import {
  createInitialState,
  getTodayDateString,
  SAMPLE_DAILY_HABIT_LOGS,
  SAMPLE_TASKS,
} from '../data/sampleData';
import type {
  AppLanguage,
  CompactDailyHabitLog,
  HabitDayOutcome,
  LeadMeState,
} from '../types/leadme';
import { rollupOldHabitLogs } from '../utils/habitInsights';

const STORAGE_KEY = 'leadme_app_state_v1';

/**
 * Upgrade older v1/v2/v3 localStorage payloads cleanly to v4:
 * - Ensures all 7 Project 50 rules & Night meditation task exist
 * - Preserves user name, voice notes, sparks, Project 50 progress, and custom tasks
 * - Initializes compact 90-day daily habit logs + monthly summary rollup store
 */
function normalizeAppLanguage(lang: unknown): AppLanguage {
  return lang === 'zh-CN' || lang === 'zh-TW' || lang === 'en' ? lang : 'en';
}

function migrateStateIfNeeded(parsed: LeadMeState): LeadMeState {
  const language = normalizeAppLanguage(parsed.preferences?.language);
  if (
    parsed.version >= 4 &&
    Array.isArray(parsed.project50Log) &&
    Array.isArray(parsed.dailyHabitLogs) &&
    Array.isArray(parsed.monthlyHabitSummaries)
  ) {
    if (parsed.preferences?.language === language) {
      return parsed;
    }
    return {
      ...parsed,
      preferences: {
        ...parsed.preferences,
        language,
      },
    };
  }

  const existingById = new Map(parsed.tasks.map((t) => [t.id, t]));
  let mergedTasks = [...parsed.tasks];

  // Rename legacy night-checkin -> p50-journal smoothly if present
  const legacyJournalIdx = mergedTasks.findIndex((t) => t.id === 'night-checkin');
  if (legacyJournalIdx !== -1 && !existingById.has('p50-journal')) {
    mergedTasks[legacyJournalIdx] = {
      ...mergedTasks[legacyJournalIdx],
      id: 'p50-journal',
      isProject50: true,
      project50RuleNumber: 7,
    };
    existingById.set('p50-journal', mergedTasks[legacyJournalIdx]);
  }

  for (const sample of SAMPLE_TASKS) {
    const existing = existingById.get(sample.id);
    if (existing) {
      if (sample.project50RuleNumber && !existing.project50RuleNumber) {
        const idx = mergedTasks.findIndex((t) => t.id === sample.id);
        if (idx !== -1) {
          mergedTasks[idx] = {
            ...mergedTasks[idx],
            isProject50: sample.isProject50,
            project50RuleNumber: sample.project50RuleNumber,
          };
        }
      }
    } else {
      mergedTasks.push(sample);
    }
  }

  // Update default herbal tea Night routine item to meditation
  const meditationSample = SAMPLE_TASKS.find((t) => t.id === 'night-unwind');
  if (meditationSample) {
    mergedTasks = mergedTasks.map((t) =>
      t.id === 'night-unwind' && t.title.toLowerCase().includes('herbal tea')
        ? {
            ...t,
            title: meditationSample.title,
            reminderPrompt: meditationSample.reminderPrompt,
            voiceScript: meditationSample.voiceScript,
            notes: meditationSample.notes,
          }
        : t
    );
  }

  const needsDayOneReset = (parsed.version ?? 1) < 3;

  return {
    ...parsed,
    version: 4,
    tasks: mergedTasks,
    preferences: {
      ...parsed.preferences,
      language,
      project50Day: needsDayOneReset ? 1 : parsed.preferences.project50Day,
    },
    project50Log: needsDayOneReset
      ? []
      : Array.isArray(parsed.project50Log)
        ? parsed.project50Log
        : [],
    dailyHabitLogs: Array.isArray(parsed.dailyHabitLogs)
      ? parsed.dailyHabitLogs
      : SAMPLE_DAILY_HABIT_LOGS,
    monthlyHabitSummaries: Array.isArray(parsed.monthlyHabitSummaries)
      ? parsed.monthlyHabitSummaries
      : [],
  };
}

/**
 * Capacitor-ready storage abstraction.
 * Uses localStorage on web/PWA; can be swapped to Capacitor Preferences/SQLite later.
 */
export const storageService = {
  loadState(): LeadMeState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createInitialState();
        this.saveState(fresh);
        return fresh;
      }

      const rawParsed = JSON.parse(raw) as LeadMeState;
      if (!rawParsed || !Array.isArray(rawParsed.tasks)) {
        const fresh = createInitialState();
        this.saveState(fresh);
        return fresh;
      }

      let parsed = migrateStateIfNeeded(rawParsed);
      const today = getTodayDateString();

      if (parsed.activeDate !== today) {
        const prevCompleted = parsed.tasks.filter((t) => t.status === 'completed').length;
        const prevSparks = parsed.tasks
          .filter((t) => t.status === 'completed')
          .reduce((acc, t) => acc + t.sparks, 0);

        const prevP50Tasks = parsed.tasks.filter((t) => Boolean(t.isProject50));
        const prevP50Done = prevP50Tasks.filter((t) => t.status === 'completed').length;
        const completedAllStrictRules =
          prevP50Tasks.length > 0 && prevP50Done >= prevP50Tasks.length;

        const alreadyLogged = parsed.history.some((h) => h.date === parsed.activeDate);
        const nextHistory = alreadyLogged
          ? parsed.history
          : [
              ...parsed.history,
              {
                date: parsed.activeDate,
                completedCount: prevCompleted,
                totalCount: parsed.tasks.length,
                sparksEarned: prevSparks,
                usedGraceRest: prevCompleted === 0,
              },
            ].slice(-90);

        // Snapshot previous day's compact per-task outcomes (~250 bytes/day)
        const existingPrevDaily = parsed.dailyHabitLogs.find((l) => l.date === parsed.activeDate);
        const prevOutcomes: Record<string, HabitDayOutcome> = {};
        for (const task of parsed.tasks) {
          const liveMeta = existingPrevDaily?.tasks[task.id];
          prevOutcomes[task.id] = {
            s: task.status,
            shifts: liveMeta?.shifts ?? 0,
            voice: liveMeta?.voice ?? false,
          };
        }
        const prevCompactLog: CompactDailyHabitLog = {
          date: parsed.activeDate,
          tasks: prevOutcomes,
        };
        const mergedDailyLogs = [
          ...parsed.dailyHabitLogs.filter((l) => l.date !== parsed.activeDate),
          prevCompactLog,
        ];

        // Automatically roll logs older than 90 days into compact Monthly Summaries
        const rolledLogs = rollupOldHabitLogs(
          mergedDailyLogs,
          parsed.monthlyHabitSummaries,
          today
        );

        // Strict Project 50 rule:
        // Completing ALL 7 rules advances to the next day.
        // Missing any rule restarts cleanly at Day 1.
        const prevDayNum = parsed.preferences.project50Day;
        let nextP50Day = prevDayNum;
        let nextP50Log = parsed.project50Log;

        if (parsed.preferences.project50Enabled) {
          if (completedAllStrictRules) {
            const filtered = parsed.project50Log.filter((e) => e.day !== prevDayNum);
            nextP50Log = [
              ...filtered,
              {
                day: prevDayNum,
                status: 'completed' as const,
                rulesCompleted: prevP50Done,
                date: parsed.activeDate,
              },
            ].sort((a, b) => a.day - b.day);
            nextP50Day = Math.min(50, prevDayNum + 1);
          } else {
            nextP50Day = 1;
            nextP50Log = [];
          }
        }

        parsed = {
          ...parsed,
          activeDate: today,
          history: nextHistory,
          dailyHabitLogs: rolledLogs.dailyHabitLogs,
          monthlyHabitSummaries: rolledLogs.monthlyHabitSummaries,
          project50Log: nextP50Log,
          triggeredReminderIds: [],
          preferences: {
            ...parsed.preferences,
            project50Day: nextP50Day,
          },
          tasks: parsed.tasks.map((t) => ({
            ...t,
            status: 'pending',
            completedAt: undefined,
          })),
        };
      }

      this.saveState(parsed);
      return parsed;
    } catch {
      const fresh = createInitialState();
      this.saveState(fresh);
      return fresh;
    }
  },

  saveState(state: LeadMeState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('LeadMe: Unable to persist state to localStorage', err);
    }
  },

  resetAllData(language: AppLanguage = 'en'): LeadMeState {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage removal errors; saveState below will overwrite
    }
    const fresh = createInitialState(language);
    this.saveState(fresh);
    return fresh;
  },

  resetToSample(language: AppLanguage = 'en'): LeadMeState {
    return this.resetAllData(language);
  },
};
