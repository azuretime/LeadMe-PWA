export type RoutineBlock = 'morning' | 'daytime' | 'project50' | 'night';

export type TaskCategory =
  | 'mindfulness'
  | 'movement'
  | 'focus'
  | 'learning'
  | 'nourish'
  | 'rest'
  | 'personal';

export type TaskStatus = 'pending' | 'completed' | 'released';

export interface DailyTask {
  id: string;
  title: string;
  /** 24h HH:MM format, e.g. "07:00" */
  time: string;
  durationMinutes: number;
  routine: RoutineBlock;
  category: TaskCategory;
  isProject50?: boolean;
  /** Optional 1..7 rule number when part of Project 50 */
  project50RuleNumber?: number;
  /** Short reminder cue spoken/shown before motivational message */
  reminderPrompt: string;
  /** First-person motivational message (spoken via Web Speech if no custom recording) */
  voiceScript: string;
  /** Linked VoiceNote id from IndexedDB vault (takes priority over Web Speech) */
  voiceNoteId?: string;
  /** Autoplay reminder + voice message when task time arrives (when Companion is active) */
  autoplay: boolean;
  status: TaskStatus;
  completedAt?: string;
  /** Gentle spark points awarded upon completion */
  sparks: number;
  notes?: string;
}

export type Project50DayStatus = 'completed' | 'grace' | 'in-progress';

export interface Project50DayEntry {
  day: number;
  status: Project50DayStatus;
  rulesCompleted: number;
  date?: string;
}

export type VoiceMood =
  | 'morning-boost'
  | 'project-50'
  | 'gentle-reset'
  | 'celebration'
  | 'night-winddown';

export interface VoiceNoteMeta {
  id: string;
  title: string;
  mood: VoiceMood;
  durationSeconds: number;
  createdAt: string;
  mimeType: string;
  /** Optional first-person transcript or intention written by the user */
  transcript?: string;
  /** Whether this audio actually has a recorded blob stored in IndexedDB */
  hasAudioBlob: boolean;
  /** Optional task id this voice note was recorded/imported for */
  taskId?: string;
}

export type DopamineTier = 'appetizer' | 'main' | 'side' | 'treat';

export interface DopamineItem {
  id: string;
  title: string;
  description: string;
  tier: DopamineTier;
  durationMinutes: number;
  sparkCost: number;
  voiceEncouragement: string;
  emoji: string;
  timesEnjoyed: number;
}

export interface DayHistoryRecord {
  /** YYYY-MM-DD */
  date: string;
  completedCount: number;
  totalCount: number;
  sparksEarned: number;
  usedGraceRest?: boolean;
}

export type CompactOutcomeStatus = 'completed' | 'released' | 'pending';

export interface HabitDayOutcome {
  /** Compact status of this habit on that date */
  s: CompactOutcomeStatus;
  /** How many times this task was shifted/rescheduled that day */
  shifts: number;
  /** Whether voice guidance was played for this task that day */
  voice: boolean;
}

export interface CompactDailyHabitLog {
  /** YYYY-MM-DD */
  date: string;
  /** Keyed by stable taskId so renames preserve history */
  tasks: Record<string, HabitDayOutcome>;
}

export interface MonthlyHabitStats {
  daysTracked: number;
  completed: number;
  released: number;
  shifts: number;
  voicePlays: number;
}

export interface MonthlyHabitSummary {
  /** YYYY-MM */
  month: string;
  /** Keyed by stable taskId */
  tasks: Record<string, MonthlyHabitStats>;
}

export interface AchievementBadge {
  id: string;
  title: string;
  subtitle: string;
  unlocked: boolean;
  icon: string;
}

export type AppLanguage = 'en' | 'zh-CN' | 'zh-TW';

export interface UserPreferences {
  name: string;
  language: AppLanguage;
  project50Enabled: boolean;
  project50Day: number;
  companionActive: boolean;
  chimeEnabled: boolean;
  notificationsEnabled: boolean;
  preferredSpeechRate: number;
  preferredVoiceURI?: string;
}

export interface LeadMeState {
  version: number;
  activeDate: string;
  preferences: UserPreferences;
  tasks: DailyTask[];
  voiceNotes: VoiceNoteMeta[];
  dopamineMenu: DopamineItem[];
  sparkBalance: number;
  totalSparksEarned: number;
  history: DayHistoryRecord[];
  /** Compact per-task daily outcomes kept for the last 90 days */
  dailyHabitLogs: CompactDailyHabitLog[];
  /** Rolled-up monthly per-task summaries for logs older than 90 days */
  monthlyHabitSummaries: MonthlyHabitSummary[];
  /** Per-day progress log for the 50-day Project 50 journey */
  project50Log: Project50DayEntry[];
  /** Task IDs whose scheduled reminder already fired today */
  triggeredReminderIds: string[];
}

export type ActiveTab = 'today' | 'voice' | 'dopamine' | 'progress';
export type TimelineFilter = 'all' | 'morning' | 'project50' | 'night';
