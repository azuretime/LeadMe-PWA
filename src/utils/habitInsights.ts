import type {
  AppLanguage,
  CompactDailyHabitLog,
  DailyTask,
  HabitDayOutcome,
  MonthlyHabitStats,
  MonthlyHabitSummary,
} from '../types/leadme';
import { formatMessage, getTranslations } from '../i18n/translations';
import { formatTime12h } from './time';

export const DAILY_LOG_RETENTION_DAYS = 90;

/**
 * Fold any daily habit logs older than `retentionDays` (default 90) into
 * compact per-month, per-taskId summaries so localStorage stays tiny forever.
 */
export function rollupOldHabitLogs(
  logs: CompactDailyHabitLog[],
  existingSummaries: MonthlyHabitSummary[],
  todayDateStr: string,
  retentionDays = DAILY_LOG_RETENTION_DAYS
): {
  dailyHabitLogs: CompactDailyHabitLog[];
  monthlyHabitSummaries: MonthlyHabitSummary[];
} {
  const [ty, tm, td] = todayDateStr.split('-').map(Number);
  const cutoffDate = new Date(ty, (tm || 1) - 1, td || 1);
  cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

  const summaryMap = new Map<string, MonthlyHabitSummary>();
  existingSummaries.forEach((s) => {
    summaryMap.set(s.month, {
      month: s.month,
      tasks: Object.fromEntries(
        Object.entries(s.tasks).map(([tid, stats]) => [tid, { ...stats }])
      ),
    });
  });

  const keptLogs: CompactDailyHabitLog[] = [];

  for (const log of logs) {
    const [y, m, d] = log.date.split('-').map(Number);
    const logDate = new Date(y, (m || 1) - 1, d || 1);

    if (logDate < cutoffDate) {
      const monthKey = log.date.slice(0, 7); // YYYY-MM
      let summary = summaryMap.get(monthKey);
      if (!summary) {
        summary = { month: monthKey, tasks: {} };
        summaryMap.set(monthKey, summary);
      }

      for (const [taskId, outcome] of Object.entries(log.tasks)) {
        const prev: MonthlyHabitStats = summary.tasks[taskId] ?? {
          daysTracked: 0,
          completed: 0,
          released: 0,
          shifts: 0,
          voicePlays: 0,
        };
        summary.tasks[taskId] = {
          daysTracked: prev.daysTracked + 1,
          completed: prev.completed + (outcome.s === 'completed' ? 1 : 0),
          released: prev.released + (outcome.s === 'released' ? 1 : 0),
          shifts: prev.shifts + (outcome.shifts || 0),
          voicePlays: prev.voicePlays + (outcome.voice ? 1 : 0),
        };
      }
    } else {
      keptLogs.push(log);
    }
  }

  return {
    dailyHabitLogs: keptLogs.sort((a, b) => a.date.localeCompare(b.date)),
    monthlyHabitSummaries: Array.from(summaryMap.values()).sort((a, b) =>
      a.month.localeCompare(b.month)
    ),
  };
}

/**
 * Upsert a single field/event for today's live compact habit log entry.
 */
export function updateTodayHabitLog(
  logs: CompactDailyHabitLog[],
  todayDate: string,
  taskId: string,
  updater: (prev: HabitDayOutcome) => HabitDayOutcome
): CompactDailyHabitLog[] {
  const existingIdx = logs.findIndex((l) => l.date === todayDate);
  const currentLog: CompactDailyHabitLog =
    existingIdx >= 0 ? logs[existingIdx] : { date: todayDate, tasks: {} };

  const prevOutcome: HabitDayOutcome = currentLog.tasks[taskId] ?? {
    s: 'pending',
    shifts: 0,
    voice: false,
  };

  const nextLog: CompactDailyHabitLog = {
    date: todayDate,
    tasks: {
      ...currentLog.tasks,
      [taskId]: updater(prevOutcome),
    },
  };

  if (existingIdx >= 0) {
    return logs.map((l, idx) => (idx === existingIdx ? nextLog : l));
  }
  return [...logs, nextLog].sort((a, b) => a.date.localeCompare(b.date));
}

export type HabitEffortLevel = 'anchor' | 'steady' | 'needs-care';

export interface HabitEffortInsight {
  task: DailyTask;
  trackedDays: number;
  completedDays: number;
  releasedDays: number;
  completionRate: number;
  totalShifts: number;
  voicePlays: number;
  effortLevel: HabitEffortLevel;
  frictionScore: number;
  gentleSuggestion: string;
}

export interface HabitInsightsReport {
  strongestAnchor: HabitEffortInsight | null;
  needsExtraCare: HabitEffortInsight[];
  allHabits: HabitEffortInsight[];
  voiceLift: {
    hasEnoughData: boolean;
    withVoicePct: number;
    withoutVoicePct: number;
    liftPoints: number;
  };
  daysAnalyzed: number;
  monthsArchived: number;
  storageSizeKb: number;
}

export function analyzeHabitEffort(
  tasks: DailyTask[],
  dailyHabitLogs: CompactDailyHabitLog[],
  monthlyHabitSummaries: MonthlyHabitSummary[],
  activeDate: string,
  language: AppLanguage = 'en'
): HabitInsightsReport {
  // Combine past daily logs + today's live task state into per-taskId aggregates
  const statsByTask = new Map<
    string,
    {
      trackedDays: number;
      completedDays: number;
      releasedDays: number;
      totalShifts: number;
      voicePlays: number;
    }
  >();

  let voiceDone = 0;
  let voiceTotal = 0;
  let noVoiceDone = 0;
  let noVoiceTotal = 0;

  const pastLogs = dailyHabitLogs.filter((l) => l.date !== activeDate);
  const todayLog = dailyHabitLogs.find((l) => l.date === activeDate);

  // 1. Fold archived monthly summaries
  for (const summary of monthlyHabitSummaries) {
    for (const [taskId, st] of Object.entries(summary.tasks)) {
      const acc = statsByTask.get(taskId) ?? {
        trackedDays: 0,
        completedDays: 0,
        releasedDays: 0,
        totalShifts: 0,
        voicePlays: 0,
      };
      acc.trackedDays += st.daysTracked;
      acc.completedDays += st.completed;
      acc.releasedDays += st.released;
      acc.totalShifts += st.shifts;
      acc.voicePlays += st.voicePlays;
      statsByTask.set(taskId, acc);
    }
  }

  // 2. Fold recent daily logs (<90 days)
  for (const log of pastLogs) {
    for (const [taskId, outcome] of Object.entries(log.tasks)) {
      const acc = statsByTask.get(taskId) ?? {
        trackedDays: 0,
        completedDays: 0,
        releasedDays: 0,
        totalShifts: 0,
        voicePlays: 0,
      };
      acc.trackedDays += 1;
      if (outcome.s === 'completed') acc.completedDays += 1;
      if (outcome.s === 'released') acc.releasedDays += 1;
      acc.totalShifts += outcome.shifts || 0;
      if (outcome.voice) acc.voicePlays += 1;
      statsByTask.set(taskId, acc);

      if (outcome.voice) {
        voiceTotal += 1;
        if (outcome.s === 'completed') voiceDone += 1;
      } else {
        noVoiceTotal += 1;
        if (outcome.s === 'completed') noVoiceDone += 1;
      }
    }
  }

  // 3. Fold today's live state (count today if completed, released, shifted, or voice played)
  for (const task of tasks) {
    const todayOutcome = todayLog?.tasks[task.id];
    const hasTodaySignal =
      task.status !== 'pending' ||
      (todayOutcome?.shifts ?? 0) > 0 ||
      Boolean(todayOutcome?.voice);

    if (!hasTodaySignal) continue;

    const acc = statsByTask.get(task.id) ?? {
      trackedDays: 0,
      completedDays: 0,
      releasedDays: 0,
      totalShifts: 0,
      voicePlays: 0,
    };
    acc.trackedDays += 1;
    if (task.status === 'completed') acc.completedDays += 1;
    if (task.status === 'released') acc.releasedDays += 1;
    acc.totalShifts += todayOutcome?.shifts ?? 0;
    if (todayOutcome?.voice) acc.voicePlays += 1;
    statsByTask.set(task.id, acc);

    if (todayOutcome?.voice) {
      voiceTotal += 1;
      if (task.status === 'completed') voiceDone += 1;
    } else if (task.status !== 'pending') {
      noVoiceTotal += 1;
      if (task.status === 'completed') noVoiceDone += 1;
    }
  }

  const allHabits: HabitEffortInsight[] = tasks.map((task) => {
    const acc = statsByTask.get(task.id) ?? {
      trackedDays: 0,
      completedDays: 0,
      releasedDays: 0,
      totalShifts: 0,
      voicePlays: 0,
    };

    const completionRate =
      acc.trackedDays > 0 ? Math.round((acc.completedDays / acc.trackedDays) * 100) : 0;

    // Higher friction score = needs gentler support (missed rate + reschedule friction)
    const missRate = 100 - completionRate;
    const shiftPenalty = Math.min(40, acc.totalShifts * 8);
    const frictionScore = acc.trackedDays > 0 ? Math.round(missRate * 0.7 + shiftPenalty) : 0;

    const effortLevel: HabitEffortLevel =
      acc.trackedDays === 0
        ? 'steady'
        : completionRate >= 75 && acc.totalShifts <= 2
          ? 'anchor'
          : completionRate < 55 || acc.totalShifts >= 4
            ? 'needs-care'
            : 'steady';

    const t = getTranslations(language);
    const formattedTime = formatTime12h(task.time, language);
    let gentleSuggestion: string;
    if (effortLevel === 'anchor') {
      gentleSuggestion = formatMessage(t.habitInsights.anchorSuggestion, {
        pct: completionRate,
        time: formattedTime,
      });
    } else if (acc.totalShifts >= 3) {
      gentleSuggestion = formatMessage(t.habitInsights.shiftedSuggestion, {
        shifts: acc.totalShifts,
        time: formattedTime,
      });
    } else if (!task.voiceNoteId && effortLevel === 'needs-care') {
      gentleSuggestion = formatMessage(t.habitInsights.voiceNeededSuggestion, {
        pct: completionRate,
      });
    } else if (effortLevel === 'needs-care') {
      gentleSuggestion = formatMessage(t.habitInsights.lowEnergySuggestion, {
        pct: completionRate,
      });
    } else {
      gentleSuggestion = formatMessage(t.habitInsights.steadySuggestion, {
        pct: completionRate,
      });
    }

    return {
      task,
      trackedDays: acc.trackedDays,
      completedDays: acc.completedDays,
      releasedDays: acc.releasedDays,
      completionRate,
      totalShifts: acc.totalShifts,
      voicePlays: acc.voicePlays,
      effortLevel,
      frictionScore,
      gentleSuggestion,
    };
  });

  const trackedHabits = allHabits.filter((h) => h.trackedDays > 0);

  const strongestAnchor =
    [...trackedHabits].sort(
      (a, b) =>
        b.completionRate - a.completionRate ||
        a.totalShifts - b.totalShifts ||
        b.completedDays - a.completedDays
    )[0] ?? null;

  const needsExtraCare = [...trackedHabits]
    .filter((h) => h.effortLevel === 'needs-care' || h.frictionScore >= 35)
    .sort((a, b) => b.frictionScore - a.frictionScore)
    .slice(0, 3);

  const sortedAll = [...trackedHabits].sort(
    (a, b) => b.frictionScore - a.frictionScore || a.completionRate - b.completionRate
  );

  const withVoicePct = voiceTotal > 0 ? Math.round((voiceDone / voiceTotal) * 100) : 0;
  const withoutVoicePct = noVoiceTotal > 0 ? Math.round((noVoiceDone / noVoiceTotal) * 100) : 0;

  const payloadBytes = JSON.stringify({
    dailyHabitLogs,
    monthlyHabitSummaries,
  }).length;

  return {
    strongestAnchor,
    needsExtraCare,
    allHabits: sortedAll,
    voiceLift: {
      hasEnoughData: voiceTotal >= 3 && noVoiceTotal >= 3,
      withVoicePct,
      withoutVoicePct,
      liftPoints: withVoicePct - withoutVoicePct,
    },
    daysAnalyzed: dailyHabitLogs.length,
    monthsArchived: monthlyHabitSummaries.length,
    storageSizeKb: Math.max(0.1, Math.round((payloadBytes / 1024) * 10) / 10),
  };
}
