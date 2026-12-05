import type { DailyTask, DayHistoryRecord } from '../types/leadme';

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const clamped = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTime12h(hhmm: string): string {
  const [hRaw, mRaw] = hhmm.split(':').map((n) => parseInt(n, 10));
  if (Number.isNaN(hRaw) || Number.isNaN(mRaw)) return hhmm;
  const suffix = hRaw >= 12 ? 'PM' : 'AM';
  const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
  return `${h12}:${String(mRaw).padStart(2, '0')} ${suffix}`;
}

export function formatSpokenTime(hhmm: string): string {
  const [hRaw, mRaw] = hhmm.split(':').map((n) => parseInt(n, 10));
  if (Number.isNaN(hRaw) || Number.isNaN(mRaw)) return hhmm;
  const suffix = hRaw >= 12 ? 'PM' : 'AM';
  const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
  if (mRaw === 0) return `${h12} ${suffix}`;
  return `${h12} ${mRaw < 10 ? 'oh ' : ''}${mRaw} ${suffix}`;
}

export function formatDurationSeconds(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export function getNowMinutes(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

export function getGreetingByHour(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 21) return 'Good evening';
  return 'Soft night';
}

export function isTaskTimePassed(task: DailyTask, nowMinutes: number): boolean {
  if (task.status !== 'pending') return false;
  return timeToMinutes(task.time) + Math.min(task.durationMinutes, 30) < nowMinutes;
}

export function sortTasksChronologically(tasks: DailyTask[]): DailyTask[] {
  return [...tasks].sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));
}

export function suggestShiftedTime(currentTaskTime: string): string {
  const nowMins = getNowMinutes();
  const taskMins = timeToMinutes(currentTaskTime);
  const base = Math.max(nowMins + 20, taskMins + 30);
  // Round up to nearest 15-minute slot, capped before 23:15
  const rounded = Math.min(Math.ceil(base / 15) * 15, 23 * 60 + 15);
  return minutesToTime(rounded);
}

export interface CompassionateStreakStats {
  currentStreak: number;
  graceDaysUsed: number;
  activeDaysLast7: number;
  totalCompletedHistory: number;
}

/**
 * Compassionate streak:
 * - Any day with >= 1 completed step counts toward the rhythm.
 * - Up to 1 consecutive rest/grace day is held softly without resetting the streak.
 */
export function computeCompassionateStreak(
  history: DayHistoryRecord[],
  todayCompleted: number
): CompassionateStreakStats {
  const ordered = [...history].sort((a, b) => a.date.localeCompare(b.date));
  let streak = todayCompleted > 0 ? 1 : 0;
  let graceDaysUsed = 0;
  let consecutiveRest = 0;

  for (let i = ordered.length - 1; i >= 0; i--) {
    const day = ordered[i];
    if (day.completedCount > 0) {
      streak += 1;
      consecutiveRest = 0;
    } else if (consecutiveRest === 0) {
      // 1-day compassionate grace rest buffer
      consecutiveRest += 1;
      graceDaysUsed += 1;
    } else {
      break;
    }
  }

  const last6 = ordered.slice(-6);
  const activeDaysLast7 =
    last6.filter((d) => d.completedCount > 0).length + (todayCompleted > 0 ? 1 : 0);

  const totalCompletedHistory =
    ordered.reduce((sum, d) => sum + d.completedCount, 0) + todayCompleted;

  return {
    currentStreak: streak,
    graceDaysUsed,
    activeDaysLast7,
    totalCompletedHistory,
  };
}

export function formatShortWeekday(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString(undefined, { weekday: 'short' });
}

export function pickPersonalizedMessage(
  templates: string[],
  name: string,
  extra?: Record<string, string>
): string {
  const idx = Math.floor(Math.random() * templates.length);
  let msg = templates[idx].replace(/\{name\}/g, name.trim() || 'friend');
  if (extra) {
    for (const [key, value] of Object.entries(extra)) {
      msg = msg.replace(new RegExp(`\\{${key}\\}`, 'g'), value);
    }
  }
  return msg;
}
