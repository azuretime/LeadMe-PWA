import type {
  CompactDailyHabitLog,
  DailyTask,
  DayHistoryRecord,
  DopamineItem,
  LeadMeState,
  Project50DayEntry,
} from '../types/leadme';

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getPastDateString(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Default tasks across Morning, Project 50 (all 7 rules), and Night routines.
 * Every task has a single source of truth by `id` and merges chronologically in All Day.
 */
export const SAMPLE_TASKS: DailyTask[] = [
  // --- MORNING ROUTINE (includes Project 50 Rules 1 & 2) ---
  {
    id: 'p50-wake',
    title: 'Wake up before 8 AM & drink water',
    time: '07:00',
    durationMinutes: 15,
    routine: 'morning',
    category: 'nourish',
    isProject50: true,
    project50RuleNumber: 1,
    reminderPrompt: 'Good morning. It is 7:00 AM — time to wake gently and drink a tall glass of water.',
    voiceScript:
      'I am waking up on purpose today. One glass of water, one deep breath, and I am already keeping my first promise to myself.',
    autoplay: true,
    status: 'completed',
    completedAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    sparks: 10,
    notes: 'Project 50 Rule 1 of 7 — Rise gently before 8:00 AM.',
  },
  {
    id: 'p50-morning-routine',
    title: '1-hour morning routine without distractions',
    time: '07:20',
    durationMinutes: 60,
    routine: 'morning',
    category: 'mindfulness',
    isProject50: true,
    project50RuleNumber: 2,
    reminderPrompt: 'It is 7:20 AM — your peaceful, phone-free morning hour begins now.',
    voiceScript:
      'I protect my morning peace before the world asks anything of me. Warm tea, quiet breathing, and presence set my tone.',
    autoplay: true,
    status: 'completed',
    completedAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    sparks: 15,
    notes: 'Project 50 Rule 2 of 7 — Screen-free hour just for you.',
  },
  {
    id: 'morning-sunlight',
    title: 'Morning sunlight, gentle stretch & breathwork',
    time: '08:25',
    durationMinutes: 15,
    routine: 'morning',
    category: 'mindfulness',
    isProject50: false,
    reminderPrompt: 'It is 8:25 AM — open the curtains, stretch your shoulders, and welcome the day.',
    voiceScript:
      'I let morning light wake up my energy gently. Three slow stretches remind my body that today is safe and manageable.',
    autoplay: true,
    status: 'completed',
    completedAt: new Date(Date.now() - 1000 * 60 * 80).toISOString(),
    sparks: 10,
    notes: 'Morning Routine — Open a window or step outside for natural light.',
  },
  {
    id: 'morning-intentions',
    title: 'Set top 3 calm intentions & sip warm beverage',
    time: '08:45',
    durationMinutes: 15,
    routine: 'morning',
    category: 'focus',
    isProject50: false,
    reminderPrompt: 'It is 8:45 AM — choose your three kindest, clearest priorities for today.',
    voiceScript:
      'I do not have to do everything today. Choosing three clear intentions frees me from overwhelm and lets me move with calm focus.',
    autoplay: false,
    status: 'pending',
    sparks: 10,
    notes: 'Morning Routine — Keep the list realistic and kind.',
  },

  // --- PROJECT 50 CORE HABITS (Rules 3, 4, 5, 6) ---
  {
    id: 'p50-movement',
    title: 'Exercise for 1 hour (joyful movement)',
    time: '09:15',
    durationMinutes: 60,
    routine: 'project50',
    category: 'movement',
    isProject50: true,
    project50RuleNumber: 3,
    reminderPrompt: 'It is 9:15 AM — time to move your body and wake up your energy.',
    voiceScript:
      'I do not need perfection to move my body. Stepping into my shoes and starting the first five minutes is already a huge win for me.',
    autoplay: true,
    status: 'completed',
    completedAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    sparks: 20,
    notes: 'Project 50 Rule 3 of 7 — Walk, Pilates, yoga, cycling, or strength.',
  },
  {
    id: 'p50-nourish',
    title: 'Follow a healthy, nourishing diet today',
    time: '12:45',
    durationMinutes: 35,
    routine: 'project50',
    category: 'nourish',
    isProject50: true,
    project50RuleNumber: 6,
    reminderPrompt: 'It is 12:45 PM — pause and fuel yourself with a colorful, nourishing meal.',
    voiceScript:
      'I deserve real nourishment and a real pause. Choosing whole, balanced food is how I care for my afternoon focus and mood.',
    autoplay: true,
    status: 'pending',
    sparks: 15,
    notes: 'Project 50 Rule 6 of 7 — Mindful balanced meals + plenty of water.',
  },
  {
    id: 'p50-skill',
    title: 'Dedicate 1 hour to learning a new skill',
    time: '15:30',
    durationMinutes: 60,
    routine: 'project50',
    category: 'learning',
    isProject50: true,
    project50RuleNumber: 5,
    reminderPrompt: 'It is 3:30 PM — time to invest one curious hour in your new skill.',
    voiceScript:
      'I am allowed to be a beginner. Every clumsy, curious hour I spend learning compounds into someone I am deeply proud of.',
    autoplay: true,
    status: 'pending',
    sparks: 20,
    notes: 'Project 50 Rule 5 of 7 — Language, design, coding, writing, or music.',
  },
  {
    id: 'p50-reading',
    title: 'Read 10 pages of a grounding book',
    time: '19:30',
    durationMinutes: 25,
    routine: 'project50',
    category: 'learning',
    isProject50: true,
    project50RuleNumber: 4,
    reminderPrompt: 'It is 7:30 PM — slow down with ten quiet pages of reading.',
    voiceScript:
      'I trade endless scrolling for quiet inspiration. Ten pages tonight feeds my mind and softens the edges of my day.',
    autoplay: true,
    status: 'pending',
    sparks: 15,
    notes: 'Project 50 Rule 4 of 7 — Non-fiction or comforting personal growth.',
  },

  // --- NIGHT ROUTINE (includes Project 50 Rule 7) ---
  {
    id: 'night-reset',
    title: '5-minute calm space tidy & prep tomorrow',
    time: '20:45',
    durationMinutes: 15,
    routine: 'night',
    category: 'personal',
    isProject50: false,
    reminderPrompt: 'It is 8:45 PM — gift tomorrow morning a calm, uncluttered space.',
    voiceScript:
      'Five gentle minutes right now is a love letter to tomorrow morning me. Clear desk, set out water, breathe out.',
    autoplay: false,
    status: 'pending',
    sparks: 10,
    notes: 'Night Routine — Lay out clothes or fill your water carafe.',
  },
  {
    id: 'p50-journal',
    title: 'Track daily progress & gratitude in journal',
    time: '21:15',
    durationMinutes: 15,
    routine: 'night',
    category: 'mindfulness',
    isProject50: true,
    project50RuleNumber: 7,
    reminderPrompt: 'It is 9:15 PM — time to note your Project 50 progress and celebrate small wins.',
    voiceScript:
      'I am proud of every small step I took today, even the imperfect ones. Writing down my progress builds quiet self-trust.',
    autoplay: true,
    status: 'pending',
    sparks: 15,
    notes: 'Project 50 Rule 7 of 7 — Log today’s wins and one gentle lesson.',
  },
  {
    id: 'night-unwind',
    title: 'Skincare, gentle meditation & screen-free wind-down',
    time: '21:45',
    durationMinutes: 30,
    routine: 'night',
    category: 'rest',
    isProject50: false,
    reminderPrompt: 'It is 9:45 PM — let your nervous system soften with a calm evening meditation.',
    voiceScript:
      'I put down the noise of the day. Warm water, soft skincare, and a few quiet minutes of meditation tell my body it is time to rest.',
    autoplay: true,
    status: 'pending',
    sparks: 10,
    notes: 'Night Routine — 5–10 minutes of quiet breathing, phone across the room.',
  },
  {
    id: 'night-sleep',
    title: 'Dim lights & compassionate sleep check-in',
    time: '22:20',
    durationMinutes: 15,
    routine: 'night',
    category: 'rest',
    isProject50: false,
    reminderPrompt: 'It is 10:20 PM — dim the lamps and welcome deep, restorative rest.',
    voiceScript:
      'My day is complete. Anything unfinished can wait peacefully until tomorrow. I drop my shoulders and welcome deep sleep.',
    autoplay: true,
    status: 'pending',
    sparks: 10,
    notes: 'Night Routine — Warm lamp off, slow exhale.',
  },
];

export const SAMPLE_PROJECT50_LOG: Project50DayEntry[] = [];

export const SAMPLE_DOPAMINE_MENU: DopamineItem[] = [
  {
    id: 'dop-1',
    title: 'Sunlight & 3 Deep Breaths',
    description: 'Step by a window, drop your shoulders, and feel the air for two quiet minutes.',
    tier: 'appetizer',
    durationMinutes: 3,
    sparkCost: 5,
    voiceEncouragement:
      'I earned this gentle pause. Three slow breaths reset my mind better than scrolling ever could.',
    emoji: '🌤️',
    timesEnjoyed: 4,
  },
  {
    id: 'dop-2',
    title: 'Favorite Upbeat Song Dance Break',
    description: 'Put on one track that makes you smile and shake off mental fog.',
    tier: 'appetizer',
    durationMinutes: 4,
    sparkCost: 10,
    voiceEncouragement:
      'Movement shifts my mood fast. I let myself enjoy this whole song with zero guilt.',
    emoji: '🎵',
    timesEnjoyed: 3,
  },
  {
    id: 'dop-3',
    title: 'Iced Matcha or Spiced Tea Ritual',
    description: 'Make a comforting drink slowly and savor the first five sips.',
    tier: 'appetizer',
    durationMinutes: 5,
    sparkCost: 10,
    voiceEncouragement:
      'Small rituals turn an ordinary afternoon into a sanctuary. I savor this moment fully.',
    emoji: '🍵',
    timesEnjoyed: 6,
  },
  {
    id: 'dop-4',
    title: 'Golden Hour Walk + Podcast',
    description: 'A 20-minute unhurried neighborhood stroll with your favorite story or playlist.',
    tier: 'main',
    durationMinutes: 20,
    sparkCost: 25,
    voiceEncouragement:
      'I showed up for my tasks, and now I give my brain open sky and unhurried joy.',
    emoji: '🌿',
    timesEnjoyed: 2,
  },
  {
    id: 'dop-5',
    title: 'Cozy Café Reading or Sketching',
    description: 'Unplug with a notebook, doodle, or enjoy a chapter in a cozy spot.',
    tier: 'main',
    durationMinutes: 25,
    sparkCost: 30,
    voiceEncouragement:
      'Rest is part of the rhythm, not a detour from it. I enjoy this creative recharge completely.',
    emoji: '📖',
    timesEnjoyed: 2,
  },
  {
    id: 'dop-6',
    title: 'Lo-Fi Café Rain + Candle',
    description: 'Pair with a boring task: light a warm candle and turn on gentle ambient sound.',
    tier: 'side',
    durationMinutes: 15,
    sparkCost: 5,
    voiceEncouragement:
      'I can make mundane tasks feel soft and inviting. Cozy atmosphere makes starting effortless.',
    emoji: '🕯️',
    timesEnjoyed: 5,
  },
  {
    id: 'dop-7',
    title: 'Guilt-Free Episode or Cozy Game',
    description: 'A dedicated 30-minute unwind session after your main intentions are complete.',
    tier: 'treat',
    durationMinutes: 30,
    sparkCost: 35,
    voiceEncouragement:
      'I followed through today, and now I enjoy pure, guilt-free relaxation without a single lingering worry.',
    emoji: '✨',
    timesEnjoyed: 1,
  },
];

export const SAMPLE_HISTORY: DayHistoryRecord[] = [
  { date: getPastDateString(6), completedCount: 8, totalCount: 12, sparksEarned: 105 },
  { date: getPastDateString(5), completedCount: 10, totalCount: 12, sparksEarned: 135 },
  { date: getPastDateString(4), completedCount: 7, totalCount: 12, sparksEarned: 95 },
  { date: getPastDateString(3), completedCount: 0, totalCount: 12, sparksEarned: 0, usedGraceRest: true },
  { date: getPastDateString(2), completedCount: 11, totalCount: 12, sparksEarned: 145 },
  { date: getPastDateString(1), completedCount: 9, totalCount: 12, sparksEarned: 120 },
];

/**
 * Compact 6-day sample per-habit outcomes (keyed by stable taskId, ~250 bytes/day).
 * Realistic mix: strong morning anchors, moderate midday habits, and higher-friction
 * afternoon/evening habits so Habit Effort & Friction Insights looks rich right away.
 */
export const SAMPLE_DAILY_HABIT_LOGS: CompactDailyHabitLog[] = [
  {
    date: getPastDateString(6),
    tasks: {
      'p50-wake': { s: 'completed', shifts: 0, voice: true },
      'p50-morning-routine': { s: 'completed', shifts: 0, voice: true },
      'morning-sunlight': { s: 'completed', shifts: 0, voice: false },
      'morning-intentions': { s: 'completed', shifts: 0, voice: false },
      'p50-movement': { s: 'completed', shifts: 1, voice: true },
      'p50-nourish': { s: 'completed', shifts: 0, voice: false },
      'p50-skill': { s: 'released', shifts: 2, voice: false },
      'p50-reading': { s: 'completed', shifts: 1, voice: true },
      'night-reset': { s: 'pending', shifts: 1, voice: false },
      'p50-journal': { s: 'completed', shifts: 0, voice: true },
      'night-unwind': { s: 'pending', shifts: 1, voice: false },
      'night-sleep': { s: 'pending', shifts: 0, voice: false },
    },
  },
  {
    date: getPastDateString(5),
    tasks: {
      'p50-wake': { s: 'completed', shifts: 0, voice: true },
      'p50-morning-routine': { s: 'completed', shifts: 0, voice: true },
      'morning-sunlight': { s: 'completed', shifts: 0, voice: false },
      'morning-intentions': { s: 'completed', shifts: 0, voice: false },
      'p50-movement': { s: 'completed', shifts: 0, voice: true },
      'p50-nourish': { s: 'completed', shifts: 0, voice: false },
      'p50-skill': { s: 'completed', shifts: 1, voice: true },
      'p50-reading': { s: 'completed', shifts: 0, voice: true },
      'night-reset': { s: 'completed', shifts: 0, voice: false },
      'p50-journal': { s: 'completed', shifts: 0, voice: true },
      'night-unwind': { s: 'released', shifts: 1, voice: false },
      'night-sleep': { s: 'pending', shifts: 0, voice: false },
    },
  },
  {
    date: getPastDateString(4),
    tasks: {
      'p50-wake': { s: 'completed', shifts: 0, voice: true },
      'p50-morning-routine': { s: 'completed', shifts: 0, voice: true },
      'morning-sunlight': { s: 'completed', shifts: 0, voice: false },
      'morning-intentions': { s: 'pending', shifts: 1, voice: false },
      'p50-movement': { s: 'released', shifts: 2, voice: false },
      'p50-nourish': { s: 'completed', shifts: 0, voice: false },
      'p50-skill': { s: 'released', shifts: 2, voice: false },
      'p50-reading': { s: 'completed', shifts: 0, voice: true },
      'night-reset': { s: 'pending', shifts: 1, voice: false },
      'p50-journal': { s: 'completed', shifts: 0, voice: true },
      'night-unwind': { s: 'completed', shifts: 0, voice: true },
      'night-sleep': { s: 'pending', shifts: 0, voice: false },
    },
  },
  {
    date: getPastDateString(2),
    tasks: {
      'p50-wake': { s: 'completed', shifts: 0, voice: true },
      'p50-morning-routine': { s: 'completed', shifts: 0, voice: true },
      'morning-sunlight': { s: 'completed', shifts: 0, voice: false },
      'morning-intentions': { s: 'completed', shifts: 0, voice: false },
      'p50-movement': { s: 'completed', shifts: 0, voice: true },
      'p50-nourish': { s: 'completed', shifts: 0, voice: false },
      'p50-skill': { s: 'completed', shifts: 1, voice: true },
      'p50-reading': { s: 'completed', shifts: 0, voice: true },
      'night-reset': { s: 'completed', shifts: 0, voice: false },
      'p50-journal': { s: 'completed', shifts: 0, voice: true },
      'night-unwind': { s: 'completed', shifts: 0, voice: true },
      'night-sleep': { s: 'pending', shifts: 1, voice: false },
    },
  },
  {
    date: getPastDateString(1),
    tasks: {
      'p50-wake': { s: 'completed', shifts: 0, voice: true },
      'p50-morning-routine': { s: 'completed', shifts: 0, voice: true },
      'morning-sunlight': { s: 'completed', shifts: 0, voice: false },
      'morning-intentions': { s: 'completed', shifts: 0, voice: false },
      'p50-movement': { s: 'completed', shifts: 1, voice: true },
      'p50-nourish': { s: 'completed', shifts: 0, voice: false },
      'p50-skill': { s: 'pending', shifts: 2, voice: false },
      'p50-reading': { s: 'completed', shifts: 0, voice: true },
      'night-reset': { s: 'completed', shifts: 0, voice: false },
      'p50-journal': { s: 'completed', shifts: 0, voice: true },
      'night-unwind': { s: 'pending', shifts: 1, voice: false },
      'night-sleep': { s: 'released', shifts: 1, voice: false },
    },
  },
];

export const COMPLETION_AFFIRMATIONS: string[] = [
  'Look at you keeping a promise to yourself, {name}. That momentum is real.',
  'Another quiet win banked, {name}. Small consistent steps build extraordinary days.',
  'You didn’t wait for perfection — you showed up, {name}. Be genuinely proud.',
  'That took real follow-through, {name}. Your future self is smiling right now.',
  'Gentle discipline looks wonderful on you, {name}. Enjoy those earned sparks.',
  'Every completed task rewires self-trust, {name}. You are proving you can count on yourself.',
];

export const GENTLE_RELEASE_MESSAGES: string[] = [
  'Rest and flexibility are part of consistency, {name}. Releasing this with zero guilt.',
  'Today unfolded differently than planned, and that is completely human, {name}.',
  'Letting this go makes room for what truly matters right now. You are still doing great, {name}.',
  'One shifted task never erases your progress, {name}. Breathe easy and keep moving softly.',
];

export const GENTLE_SHIFT_MESSAGES: string[] = [
  'Shifted smoothly to {time}, {name}. Your plan serves you — never the other way around.',
  'Tucked gently into {time}, {name}. Fresh timing, fresh energy.',
  'Moved to {time} with zero pressure, {name}. You get to pace your own day.',
];

export function createInitialState(): LeadMeState {
  return {
    version: 4,
    activeDate: getTodayDateString(),
    preferences: {
      name: 'Friend',
      project50Enabled: true,
      project50Day: 1,
      companionActive: false,
      chimeEnabled: true,
      notificationsEnabled: false,
      preferredSpeechRate: 1.0,
    },
    tasks: SAMPLE_TASKS,
    voiceNotes: [],
    dopamineMenu: SAMPLE_DOPAMINE_MENU,
    sparkBalance: 55,
    totalSparksEarned: 600,
    history: SAMPLE_HISTORY,
    dailyHabitLogs: SAMPLE_DAILY_HABIT_LOGS,
    monthlyHabitSummaries: [],
    project50Log: SAMPLE_PROJECT50_LOG,
    triggeredReminderIds: [],
  };
}
