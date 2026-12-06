import type {
  AppLanguage,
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
    status: 'pending',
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
    status: 'pending',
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
    status: 'pending',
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
    status: 'pending',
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
    timesEnjoyed: 0,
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
    timesEnjoyed: 0,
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
    timesEnjoyed: 0,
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
    timesEnjoyed: 0,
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
    timesEnjoyed: 0,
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
    timesEnjoyed: 0,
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
    timesEnjoyed: 0,
  },
];

export const SAMPLE_HISTORY: DayHistoryRecord[] = [];

export const SAMPLE_DAILY_HABIT_LOGS: CompactDailyHabitLog[] = [];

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

interface LocalizedTaskText {
  title: string;
  reminderPrompt: string;
  voiceScript: string;
  notes: string;
}

const TASK_TEXT_BY_LANG: Record<'zh-CN' | 'zh-TW', Record<string, LocalizedTaskText>> = {
  'zh-CN': {
    'p50-wake': {
      title: '早上 8 点前起床并喝一杯温水',
      reminderPrompt: '早安，现在是早上 7:00——轻轻醒来，先喝一大杯温水唤醒身体吧。',
      voiceScript:
        '今天我是有意识地醒来的。喝下一杯水，做一次深呼吸，我已经兑现了今天对自己的第一个小承诺。',
      notes: 'Project 50 规则 1/7 — 早上 8:00 前温柔起床。',
    },
    'p50-morning-routine': {
      title: '1 小时不被打扰的专注晨间时光',
      reminderPrompt: '现在是早上 7:20——属于你的安静、无手机晨间一小时开始啦。',
      voiceScript:
        '在外界向我提出任何要求之前，我先守护好自己的清晨宁静。一杯热茶、安静呼吸与当下同在，会定下我今天的基调。',
      notes: 'Project 50 规则 2/7 — 留给自己的无屏幕一小时。',
    },
    'morning-sunlight': {
      title: '晒晒晨光、轻柔拉伸与深呼吸',
      reminderPrompt: '现在是早上 8:25——拉开窗帘，舒展一下肩膀，欢迎新的一天吧。',
      voiceScript:
        '我让清晨的光线轻轻唤醒活力。三次缓慢的拉伸都在提醒我的身体：今天是安全且从容可控的。',
      notes: '晨间仪式 — 打开窗户或走到户外感受自然光。',
    },
    'morning-intentions': {
      title: '定下今日最重要的 3 件小事并喝杯热饮',
      reminderPrompt: '现在是早上 8:45——选出今天最清晰、最善待自己的三件优先事项。',
      voiceScript:
        '我不需要今天把所有事都做完。选定三个清晰的意向，能帮我卸下焦虑，带着安稳的专注往前走。',
      notes: '晨间仪式 — 清单保持现实且温柔。',
    },
    'p50-movement': {
      title: '运动 1 小时（享受身体的律动）',
      reminderPrompt: '现在是上午 9:15——动一动身体，把沉睡的能量唤醒吧。',
      voiceScript:
        '运动不需要完美才算开始。只要换上鞋、动起来前五分钟，对我来说就已经是很大的胜利了。',
      notes: 'Project 50 规则 3/7 — 散步、普拉提、瑜伽、骑行或力量训练都可以。',
    },
    'p50-nourish': {
      title: '吃一顿健康、滋养身心的均衡餐食',
      reminderPrompt: '现在是中午 12:45——停下来，用一顿色彩丰富、营养均衡的餐食好好滋养自己。',
      voiceScript:
        '我值得一份真正有营养的午餐和一段真正的休息。选择天然均衡的食物，是在照顾下午的专注力与好心情。',
      notes: 'Project 50 规则 6/7 — 专注地吃均衡餐食并多喝水。',
    },
    'p50-skill': {
      title: '投入 1 小时学习一项新技能',
      reminderPrompt: '现在是下午 3:30——把充满好奇心的一小时投资给你的新技能吧。',
      voiceScript:
        '我允许自己做一个笨拙的初学者。每一次带着好奇心投入学习的时光，都会慢慢累积成令我由衷骄傲的自己。',
      notes: 'Project 50 规则 5/7 — 语言、设计、编程、写作或音乐皆可。',
    },
    'p50-reading': {
      title: '静心阅读 10 页让人踏实的书',
      reminderPrompt: '现在是晚上 7:30——放慢脚步，安静地读上十页书吧。',
      voiceScript:
        '我把漫无目的刷手机的时间，换成一段安静的灵感滋养。今晚的十页书会充盈我的心，也抚平一天的疲惫。',
      notes: 'Project 50 规则 4/7 — 非虚构或能带来平静的个人成长书籍。',
    },
    'night-reset': {
      title: '5 分钟整理桌面与准备明日物件',
      reminderPrompt: '现在是晚上 8:45——送给明天早上的自己一个整洁、安宁的空间吧。',
      voiceScript:
        '现在花上温柔的五分钟，就是写给明天早上自己的情书。理顺桌面、倒好水、缓缓吐出一口气。',
      notes: '夜晚收尾 — 提前放好明天要穿的衣服或装好水壶。',
    },
    'p50-journal': {
      title: '在日记中记录今日进展与感恩',
      reminderPrompt: '现在是晚上 9:15——记录下今天的 Project 50 进度，庆祝每一个小进步。',
      voiceScript:
        '我为今天迈出的每一小步感到骄傲，哪怕它们并不完美。把进展写下来，能一点点建立安稳的自我信任。',
      notes: 'Project 50 规则 7/7 — 记下今天的收获与一个温柔的体会。',
    },
    'night-unwind': {
      title: '护肤、轻柔冥想与睡前远离屏幕',
      reminderPrompt: '现在是晚上 9:45——用一段平静的晚间冥想，让神经系统慢慢放松下来。',
      voiceScript:
        '我把白天的喧嚣轻轻放下。温水洗漱、温和护肤，再加上几分钟安静的冥想，告诉身体：现在可以休息了。',
      notes: '夜晚收尾 — 5–10 分钟安静呼吸，把手机放到房间另一头。',
    },
    'night-sleep': {
      title: '调暗灯光与温柔的睡前道晚安',
      reminderPrompt: '现在是晚上 10:20——调暗台灯，迎接深沉而修复身心的睡眠吧。',
      voiceScript:
        '我的一天已经圆满了。任何还没做完的事都可以安心等到明天。我放松双肩，迎接深沉的睡眠。',
      notes: '夜晚收尾 — 关掉暖光灯，慢慢呼气。',
    },
  },
  'zh-TW': {
    'p50-wake': {
      title: '早上 8 點前起床並喝一杯溫水',
      reminderPrompt: '早安，現在是早上 7:00——輕輕醒來，先喝一大杯溫水喚醒身體吧。',
      voiceScript:
        '今天我是有意識地醒來的。喝下一杯水，做一次深呼吸，我已經兌現了今天對自己的第一個小承諾。',
      notes: 'Project 50 規則 1/7 — 早上 8:00 前溫柔起床。',
    },
    'p50-morning-routine': {
      title: '1 小時不被打擾的專注晨間時光',
      reminderPrompt: '現在是早上 7:20——屬於你的安靜、無手機晨間一小時開始囉。',
      voiceScript:
        '在外界向我提出任何要求之前，我先守護好自己的清晨寧靜。一杯熱茶、安靜呼吸與當下同在，會定下我今天的基調。',
      notes: 'Project 50 規則 2/7 — 留給自己的無螢幕一小時。',
    },
    'morning-sunlight': {
      title: '曬曬晨光、輕柔伸展與深呼吸',
      reminderPrompt: '現在是早上 8:25——拉開窗簾，舒展一下肩膀，歡迎新的一天吧。',
      voiceScript:
        '我讓清晨的光線輕輕喚醒活力。三次緩慢的伸展都在提醒我的身體：今天是安全且從容可控的。',
      notes: '晨間儀式 — 打開窗戶或走到戶外感受自然光。',
    },
    'morning-intentions': {
      title: '定下今日最重要的 3 件小事並喝杯熱飲',
      reminderPrompt: '現在是早上 8:45——選出今天最清晰、最善待自己的三件優先事項。',
      voiceScript:
        '我不需要今天把所有事都做完。選定三個清晰的意向，能幫我卸下焦慮，帶著安穩的專注往前走。',
      notes: '晨間儀式 — 清單保持現實且溫柔。',
    },
    'p50-movement': {
      title: '運動 1 小時（享受身體的律動）',
      reminderPrompt: '現在是上午 9:15——動一動身體，把沉睡的能量喚醒吧。',
      voiceScript:
        '運動不需要完美才算開始。只要換上鞋、動起來前五分鐘，對我來說就已經是很大的勝利了。',
      notes: 'Project 50 規則 3/7 — 散步、皮拉提斯、瑜珈、騎車或肌力訓練都可以。',
    },
    'p50-nourish': {
      title: '吃一頓健康、滋養身心的均衡餐食',
      reminderPrompt: '現在是中午 12:45——停下來，用一頓色彩豐富、營養均衡的餐食好好滋養自己。',
      voiceScript:
        '我值得一份真正有營養的午餐和一段真正的休息。選擇天然均衡的食物，是在照顧下午的專注力與好心情。',
      notes: 'Project 50 規則 6/7 — 專注地吃均衡餐食並多喝水。',
    },
    'p50-skill': {
      title: '投入 1 小時學習一項新技能',
      reminderPrompt: '現在是下午 3:30——把充滿好奇心的一小時投資給你的新技能吧。',
      voiceScript:
        '我允許自己做一個笨拙的初學者。每一次帶著好奇心投入學習的時光，都會慢慢累積成令我由衷驕傲的自己。',
      notes: 'Project 50 規則 5/7 — 語言、設計、程式、寫作或音樂皆可。',
    },
    'p50-reading': {
      title: '靜心閱讀 10 頁讓人踏實的書',
      reminderPrompt: '現在是晚上 7:30——放慢腳步，安靜地讀上十頁書吧。',
      voiceScript:
        '我把漫無目的滑手機的時間，換成一段安靜的靈感滋養。今晚的十頁書會充盈我的心，也撫平一天的疲憊。',
      notes: 'Project 50 規則 4/7 — 非虛構或能帶來平靜的個人成長書籍。',
    },
    'night-reset': {
      title: '5 分鐘整理桌面與準備明日物件',
      reminderPrompt: '現在是晚上 8:45——送給明天早上的自己一個整潔、安寧的空間吧。',
      voiceScript:
        '現在花上溫柔的五分鐘，就是寫給明天早上自己的情書。理順桌面、倒好水、緩緩吐出一口氣。',
      notes: '夜晚收尾 — 提前放好明天要穿的衣服或裝好水壺。',
    },
    'p50-journal': {
      title: '在日記中記錄今日進展與感恩',
      reminderPrompt: '現在是晚上 9:15——記錄下今天的 Project 50 進度，慶祝每一個小進步。',
      voiceScript:
        '我為今天邁出的每一小步感到驕傲，哪怕它們並不完美。把進展寫下來，能一點點建立安穩的自我信任。',
      notes: 'Project 50 規則 7/7 — 記下今天的收穫與一個溫柔的體會。',
    },
    'night-unwind': {
      title: '護膚、輕柔冥想與睡前遠離螢幕',
      reminderPrompt: '現在是晚上 9:45——用一段平靜的晚間冥想，讓神經系統慢慢放鬆下來。',
      voiceScript:
        '我把白天的喧囂輕輕放下。溫水洗漱、溫和護膚，再加上幾分鐘安靜的冥想，告訴身體：現在可以休息了。',
      notes: '夜晚收尾 — 5–10 分鐘安靜呼吸，把手機放到房間另一頭。',
    },
    'night-sleep': {
      title: '調暗燈光與溫柔的睡前道晚安',
      reminderPrompt: '現在是晚上 10:20——調暗檯燈，迎接深沉而修復身心的睡眠吧。',
      voiceScript:
        '我的一天已經圓滿了。任何還沒做完的事都可以安心等到明天。我放鬆雙肩，迎接深沉的睡眠。',
      notes: '夜晚收尾 — 關掉暖光燈，慢慢呼氣。',
    },
  },
};

interface LocalizedDopamineText {
  title: string;
  description: string;
  voiceEncouragement: string;
}

const DOPAMINE_TEXT_BY_LANG: Record<'zh-CN' | 'zh-TW', Record<string, LocalizedDopamineText>> = {
  'zh-CN': {
    'dop-1': {
      title: '晒太阳与 3 次深呼吸',
      description: '走到窗边，沉下肩膀，安静感受空气流动的两分钟。',
      voiceEncouragement: '这段温柔的暂停是我应得的。三次深呼吸比刷手机更能让我的大脑清明。',
    },
    'dop-2': {
      title: '放一首喜欢的歌随性摇摆',
      description: '挑一首让你嘴角上扬的轻快歌曲，把脑子里的倦意甩掉。',
      voiceEncouragement: '动一动很快就能切换心情。我允许自己毫无负罪感地享受完这整首歌。',
    },
    'dop-3': {
      title: '冰抹茶或热香料茶仪式感',
      description: '慢悠悠地泡一杯暖心饮品，细细品味最初的五口。',
      voiceEncouragement: '小小的仪式感能把普通的午后变成庇护所。我全心享受这一刻。',
    },
    'dop-4': {
      title: '金色黄昏散步 + 播客',
      description: '20 分钟不赶时间的社区漫步，配上一集喜欢的故事或歌单。',
      voiceEncouragement: '我认真完成了刚才的计划，现在把开阔的天空和不慌不忙的快乐送给自己。',
    },
    'dop-5': {
      title: '咖啡馆涂鸦或阅读一章书',
      description: '暂时断开网络，带着本子涂鸦，或在舒服的角落看一章书。',
      voiceEncouragement: '休息本就是节奏的一部分，而不是偏离轨道。我全心投入这段创意充能。',
    },
    'dop-6': {
      title: 'Lo-Fi 雨声 + 点一支香薰蜡烛',
      description: '适合搭配枯燥任务：点上一支暖光蜡烛，打开柔和的环境白噪音。',
      voiceEncouragement: '我可以把琐碎的任务变得柔软又迷人。舒适的氛围让开始变得毫不费力。',
    },
    'dop-7': {
      title: '零负罪感看一集剧或玩 Cozy 游戏',
      description: '完成今天的主要目标后，专属自己的 30 分钟纯粹放松时光。',
      voiceEncouragement: '今天我兑现了自己的承诺，现在可以不带一丝挂念地纯粹放松啦。',
    },
  },
  'zh-TW': {
    'dop-1': {
      title: '曬太陽與 3 次深呼吸',
      description: '走到窗邊，沉下肩膀，安靜感受空氣流動的兩分鐘。',
      voiceEncouragement: '這段溫柔的暫停是我應得的。三次深呼吸比滑手機更能讓我的大腦清明。',
    },
    'dop-2': {
      title: '放一首喜歡的歌隨性搖擺',
      description: '挑一首讓你嘴角上揚的輕快歌曲，把腦子裡的倦意甩掉。',
      voiceEncouragement: '動一動很快就能切換心情。我允許自己毫無負罪感地享受完這整首歌。',
    },
    'dop-3': {
      title: '冰抹茶或熱香料茶儀式感',
      description: '慢悠悠地泡一杯暖心飲品，細細品味最初的五口。',
      voiceEncouragement: '小小的儀式感能把普通的午後變成庇護所。我全心享受這一刻。',
    },
    'dop-4': {
      title: '金色黃昏散步 + Podcast',
      description: '20 分鐘不趕時間的社區漫步，配上一集喜歡的故事或歌單。',
      voiceEncouragement: '我認真完成了剛才的計畫，現在把開闊的天空和不慌不忙的快樂送給自己。',
    },
    'dop-5': {
      title: '咖啡館塗鴉或閱讀一章書',
      description: '暫時斷開網路，帶著本子塗鴉，或在舒服的角落看一章書。',
      voiceEncouragement: '休息本就是節奏的一部分，而不是偏離軌道。我全心投入這段創意充能。',
    },
    'dop-6': {
      title: 'Lo-Fi 雨聲 + 點一支香氛蠟燭',
      description: '適合搭配枯燥任務：點上一支暖光蠟燭，打開柔和的環境白噪音。',
      voiceEncouragement: '我可以把瑣碎的任務變得柔軟又迷人。舒適的氛圍讓開始變得毫不費力。',
    },
    'dop-7': {
      title: '零負罪感看一集劇或玩 Cozy 遊戲',
      description: '完成今天的主要目標後，專屬自己的 30 分鐘純粹放鬆時光。',
      voiceEncouragement: '今天我兌現了自己的承諾，現在可以不帶一絲掛念地純粹放鬆啦。',
    },
  },
};

const COMPLETION_AFFIRMATIONS_BY_LANG: Record<AppLanguage, string[]> = {
  en: COMPLETION_AFFIRMATIONS,
  'zh-CN': [
    '你看，你又兑现了一个对自己的承诺，{name}。这份动能是真实存在的。',
    '又攒下了一件安静的小胜利，{name}。微小的坚持正在堆叠出了不起的日子。',
    '你没有等一切完美才行动——你直接站出来了，{name}。真该为自己骄傲。',
    '这需要实实在在的行动力，{name}。未来的你现在一定在微笑。',
    '温柔的自律在你身上闪闪发光，{name}。好好享受刚赚到的火花吧。',
    '每完成一件事，都在加固你对自己的信任，{name}。你正在证明自己是靠得住的。',
  ],
  'zh-TW': [
    '你看，你又兌現了一個對自己的承諾，{name}。這份動能是真實存在的。',
    '又攢下了一件安靜的小勝利，{name}。微小的堅持正在堆疊出了不起的日子。',
    '你沒有等一切完美才行動——你直接站出來了，{name}。真該為自己驕傲。',
    '這需要實實在在的行動力，{name}。未來的你現在一定在微笑。',
    '溫柔的自律在你身上閃閃發光，{name}。好好享受剛賺到的火花吧。',
    '每完成一件事，都在加固你對自己的信任，{name}。你正在證明自己是靠得住的。',
  ],
};

const GENTLE_RELEASE_MESSAGES_BY_LANG: Record<AppLanguage, string[]> = {
  en: GENTLE_RELEASE_MESSAGES,
  'zh-CN': [
    '休息和弹性本来就是坚持的一部分，{name}。零负罪感地先放下它吧。',
    '今天的发展和原计划不太一样，这完全是人之常情，{name}。',
    '放下这件事，是为了给此刻真正重要的事情腾出空间。你依然做得很好，{name}。',
    '顺延或放下一件任务，永远不会抹去你之前的努力，{name}。放轻松，继续温柔往前走。',
  ],
  'zh-TW': [
    '休息和彈性本來就是堅持的一部分，{name}。零負罪感地先放下它吧。',
    '今天的發展和原計畫不太一樣，這完全是人之常情，{name}。',
    '放下這件事，是為了給此刻真正重要的事情騰出空間。你依然做得很好，{name}。',
    '順延或放下一件任務，永遠不會抹去你之前的努力，{name}。放輕鬆，繼續溫柔往前走。',
  ],
};

const GENTLE_SHIFT_MESSAGES_BY_LANG: Record<AppLanguage, string[]> = {
  en: GENTLE_SHIFT_MESSAGES,
  'zh-CN': [
    '已顺滑调整到 {time}，{name}。计划是为你服务的，从来不是反过来束缚你。',
    '已轻轻挪到 {time}，{name}。换个新时间，带着新能量出发。',
    '毫无压力地调整到 {time} 啦，{name}。你有权按自己的节奏安排今天。',
  ],
  'zh-TW': [
    '已順滑調整到 {time}，{name}。計畫是為你服務的，從來不是反過來束縛你。',
    '已輕輕挪到 {time}，{name}。換個新時間，帶著新能量出發。',
    '毫無壓力地調整到 {time} 囉，{name}。你有權按自己的節奏安排今天。',
  ],
};

export function getSampleTasks(language: AppLanguage = 'en'): DailyTask[] {
  if (language === 'en') {
    return SAMPLE_TASKS.map((t) => ({ ...t }));
  }
  const overlay = TASK_TEXT_BY_LANG[language];
  return SAMPLE_TASKS.map((t) => {
    const localized = overlay[t.id];
    return localized ? { ...t, ...localized } : { ...t };
  });
}

export function getSampleDopamineMenu(language: AppLanguage = 'en'): DopamineItem[] {
  if (language === 'en') {
    return SAMPLE_DOPAMINE_MENU.map((item) => ({ ...item }));
  }
  const overlay = DOPAMINE_TEXT_BY_LANG[language];
  return SAMPLE_DOPAMINE_MENU.map((item) => {
    const localized = overlay[item.id];
    return localized ? { ...item, ...localized } : { ...item };
  });
}

export function getCompletionAffirmations(language: AppLanguage = 'en'): string[] {
  return COMPLETION_AFFIRMATIONS_BY_LANG[language] ?? COMPLETION_AFFIRMATIONS;
}

export function getGentleReleaseMessages(language: AppLanguage = 'en'): string[] {
  return GENTLE_RELEASE_MESSAGES_BY_LANG[language] ?? GENTLE_RELEASE_MESSAGES;
}

export function getGentleShiftMessages(language: AppLanguage = 'en'): string[] {
  return GENTLE_SHIFT_MESSAGES_BY_LANG[language] ?? GENTLE_SHIFT_MESSAGES;
}

export function createInitialState(language: AppLanguage = 'en'): LeadMeState {
  return {
    version: 4,
    activeDate: getTodayDateString(),
    preferences: {
      name: language === 'en' ? 'Friend' : '朋友',
      language,
      project50Enabled: true,
      project50Day: 1,
      companionActive: false,
      chimeEnabled: true,
      notificationsEnabled: false,
      preferredSpeechRate: 1.0,
    },
    tasks: getSampleTasks(language),
    voiceNotes: [],
    dopamineMenu: getSampleDopamineMenu(language),
    sparkBalance: 0,
    totalSparksEarned: 0,
    history: SAMPLE_HISTORY,
    dailyHabitLogs: SAMPLE_DAILY_HABIT_LOGS,
    monthlyHabitSummaries: [],
    project50Log: SAMPLE_PROJECT50_LOG,
    triggeredReminderIds: [],
  };
}
