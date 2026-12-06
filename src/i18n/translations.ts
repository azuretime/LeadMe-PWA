import type {
  AppLanguage,
  DopamineTier,
  RoutineBlock,
  TaskCategory,
  TimelineFilter,
  VoiceMood,
} from '../types/leadme';

export interface LanguageOption {
  code: AppLanguage;
  shortLabel: string;
  nativeLabel: string;
  bcp47: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', shortLabel: 'EN', nativeLabel: 'English', bcp47: 'en-US' },
  { code: 'zh-CN', shortLabel: '简', nativeLabel: '简体中文', bcp47: 'zh-CN' },
  { code: 'zh-TW', shortLabel: '繁', nativeLabel: '繁體中文', bcp47: 'zh-TW' },
];

export const LANGUAGE_META: Record<AppLanguage, LanguageOption> = {
  en: LANGUAGE_OPTIONS[0],
  'zh-CN': LANGUAGE_OPTIONS[1],
  'zh-TW': LANGUAGE_OPTIONS[2],
};

export interface TranslationBundle {
  common: {
    on: string;
    off: string;
    stop: string;
    cancel: string;
    save: string;
    remove: string;
    close: string;
    sparksUnit: string;
    minutesShort: string;
    minutesUnit: string;
  };
  nav: {
    today: string;
    voice: string;
    dopamine: string;
    progress: string;
    brandSubtitle: string;
    mobileBrandSubtitle: string;
    quickActionsTitle: string;
    playMyDay: string;
    newDailyIntention: string;
    autoplayCompanionOn: string;
    enableVoiceAutoplay: string;
    installLeadMeApp: string;
    installShort: string;
    addTaskAria: string;
    mainNavAria: string;
    mobileNavAria: string;
  };
  toast: {
    scheduledVoiceCue: string;
    voiceReminderPreview: string;
    markStepDone: string;
    leadMeInstalledTitle: string;
    leadMeInstalledMessage: string;
    companionActiveTitle: string;
    companionActiveMessage: string;
    companionPausedTitle: string;
    companionPausedMessage: string;
    gentleWinTitle: string;
    visitDopamineMenu: string;
    pacedWithKindnessTitle: string;
    p50FreshStartTitle: string;
    p50FreshStartMessage: string;
    releasedWithoutGuiltTitle: string;
    intentionSavedTitle: string;
    intentionSavedMessage: string;
    personalVoiceLinkedTitle: string;
    personalVoiceLinkedMessage: string;
    enjoyingDopamineTitle: string;
    enjoyingDopamineMessage: string;
    rechargeScheduledTitle: string;
    rechargeScheduledMessage: string;
    viewTimeline: string;
    dopamineTaskNote: string;
    dopamineTaskReminder: string;
    gentleAlertsReadyTitle: string;
    gentleAlertsReadyMessage: string;
    browserNotificationsOffTitle: string;
    browserNotificationsOffMessage: string;
    p50DayCompleteTitle: string;
    p50Day50CompleteMessage: string;
    p50DayNextMessage: string;
    p50RestartTitle: string;
    p50RestartMessage: string;
    sampleRestoredTitle: string;
    sampleRestoredMessage: string;
    resetAllDoneTitle: string;
    resetAllDoneMessage: string;
    sparksDelta: string;
    dismissAria: string;
  };
  timeline: {
    filters: Record<TimelineFilter, string>;
    blocks: Record<
      'morning' | 'afternoon' | 'night' | 'project50',
      { title: string; subtitle: string }
    >;
    categories: Record<TaskCategory, string>;
    project50DayBadge: string;
    tapToPersonalizeName: string;
    heroSubtitle: string;
    ringTodayLabel: string;
    stepsHeld: string;
    sparksForBreaks: string;
    playMyDayWalkthrough: string;
    voiceCompanionOn: string;
    nextAt: string;
    activateScheduledAutoplay: string;
    project50ToggleOn: string;
    project50ToggleOff: string;
    addTask: string;
    p50SummaryDayOf50: string;
    p50SummaryRulesToday: string;
    p50SummaryStrictDesc: string;
    open50DayTracker: string;
    emptyTitle: string;
    emptySubtitle: string;
    createFirstStep: string;
    p50RuleBadge: string;
    project50Label: string;
    routineTagMorning: string;
    routineTagNight: string;
    autoplayOnTitle: string;
    autoplayOffTitle: string;
    yourRecordedVoice: string;
    firstPersonEncouragement: string;
    playVoice: string;
    testCue: string;
    testCueTitle: string;
    stillOpenPrompt: string;
    shiftTo: string;
    releaseGently: string;
    releasedWithKindness: string;
    bringBack: string;
    markPendingAria: string;
    completeTaskAria: string;
    editTaskAria: string;
  };
  taskEditor: {
    editIntention: string;
    newDailyIntention: string;
    refineMoment: string;
    shapeCalmStep: string;
    closeAria: string;
    titleLabel: string;
    titlePlaceholder: string;
    timeLabel: string;
    durationLabel: string;
    sparkRewardLabel: string;
    routineBlockLabel: string;
    categoryLabel: string;
    routines: Record<RoutineBlock, string>;
    includeInP50: string;
    syncedIn: string;
    syncedAllDay: string;
    syncedMorning: string;
    syncedNight: string;
    syncedP50: string;
    personalVoiceTitle: string;
    personalVoiceSubtitle: string;
    preview: string;
    stopAndAttach: string;
    recordHere: string;
    defaultSpokenScriptOption: string;
    micPermissionFallback: string;
    micSaveError: string;
    voiceScriptLabel: string;
    voiceScriptPlaceholder: string;
    autoplayLabel: string;
    gentleNoteLabel: string;
    gentleNotePlaceholder: string;
    saveChanges: string;
    addToToday: string;
    defaultReminderPrompt: string;
    defaultVoiceScript: string;
    previewDefaultTitle: string;
    personalNoteTitle: string;
    fallbackReminder: string;
    fallbackVoiceScript: string;
  };
  guidedReplay: {
    badge: string;
    title: string;
    closeAria: string;
    wholeDay: string;
    remaining: string;
    pace: string;
    durationMin: string;
    yourVoice: string;
    done: string;
    playingAudioAria: string;
    finishedTitle: string;
    finishedSubtitle: string;
    stepOf: string;
    prevStepAria: string;
    nextStepAria: string;
    playAria: string;
    pauseAria: string;
    backToDay: string;
  };
  voiceStudio: {
    eyebrow: string;
    title: string;
    subtitle: string;
    moods: Record<VoiceMood, { label: string; prompt: string }>;
    scriptCueLabel: string;
    hearCue: string;
    titlePlaceholder: string;
    saveToVaultOption: string;
    attachToOption: string;
    recordingStatus: string;
    tapToRecord: string;
    recordingHint: string;
    storageHint: string;
    startRecordingAria: string;
    stopRecordingAria: string;
    micPermissionError: string;
    saveError: string;
    savedAttachedBanner: string;
    savedVaultBanner: string;
    importAudioBtn: string;
    importAudioHint: string;
    importError: string;
    importedAttachedBanner: string;
    importedVaultBanner: string;
    vaultTitle: string;
    vaultSubtitle: string;
    recordingSingular: string;
    recordingPlural: string;
    emptyTitle: string;
    emptySubtitle: string;
    playAria: string;
    stopAria: string;
    deleteAria: string;
    attachToTaskOption: string;
    linkedPrefix: string;
  };
  dopamine: {
    eyebrow: string;
    title: string;
    subtitle: string;
    earnedSparks: string;
    addMenuItem: string;
    newTitlePlaceholder: string;
    newDescPlaceholder: string;
    emojiAria: string;
    tiers: Record<
      DopamineTier,
      { title: string; subtitle: string; badge: string; optionLabel: string }
    >;
    breakInProgress: string;
    pauseTimerAria: string;
    resumeTimerAria: string;
    closeTimerAria: string;
    durationAndEnjoyed: string;
    sparksCost: string;
    redeemAndStart: string;
    takeGentlePause: string;
    addToTimeline: string;
    hearEncouragementTitle: string;
    defaultNewDesc: string;
    defaultNewVoice: string;
    editItem: string;
    updateItem: string;
    deleteItem: string;
    voiceCueLabel: string;
  };
  progress: {
    eyebrow: string;
    title: string;
    subtitle: string;
    todaysRhythm: string;
    stepsHeld: string;
    compassionateStreak: string;
    daysCount: string;
    includesGraceRest: string;
    graceBufferReady: string;
    stepsCelebrated: string;
    activeDaysWeek: string;
    totalSparks: string;
    readyForBreaks: string;
    p50TrackerBadge: string;
    p50DayStrict: string;
    p50Heading: string;
    p50RuleDesc: string;
    p50CompleteDayBtn: string;
    p50CelebrateDay50Btn: string;
    p50RestartBtn: string;
    p50FullDaysCompleted: string;
    p50TodaysRules: string;
    p50AllCompleteBadge: string;
    p50Milestones: {
      day1: string;
      milestone10: string;
      halfway25: string;
      milestone40: string;
      day50: string;
    };
    p50GridTitle: string;
    p50LegendDone: string;
    p50LegendCurrent: string;
    p50LegendUpcoming: string;
    p50TileTodayTitle: string;
    p50TileDoneTitle: string;
    p50TileUpcomingTitle: string;
    p50LiveRulesHeading: string;
    p50RulesHeld: string;
    p50RuleLabel: string;
    rhythm7DayTitle: string;
    rhythm7DaySubtitle: string;
    activeDay: string;
    graceRest: string;
    restLabel: string;
    todayShort: string;
    day1RhythmNote: string;
    insightsEyebrow: string;
    insightsTitle: string;
    insightsSubtitle: string;
    insightsDay1Title: string;
    insightsDay1Body: string;
    logBadge: string;
    archiveBadge: string;
    voiceLiftPrefix: string;
    voiceLiftBody: string;
    recordCueBtn: string;
    easiestAnchor: string;
    daysHeld: string;
    needsGentlerSetup: string;
    highestActivationEffort: string;
    noFrictionDetected: string;
    followThroughPct: string;
    shiftedCount: string;
    adjustBtn: string;
    allHabitsOrder: string;
    consistencyFriction: string;
    smallWinsTitle: string;
    badgesGlowing: string;
    badges: {
      firstStep: { title: string; subtitle: string };
      morningAnchor: { title: string; subtitle: string };
      ownVoice: { title: string; subtitle: string };
      steadyWeek: { title: string; subtitle: string };
      project50Momentum: { title: string; subtitle: string };
      guiltFreeJoy: { title: string; subtitle: string };
    };
  };
  settings: {
    title: string;
    languageTitle: string;
    languageSubtitle: string;
    chimesTitle: string;
    chimesSubtitle: string;
    notificationsTitle: string;
    notificationsSubtitle: string;
    storageNotePrefix: string;
    storageNoteMiddle: string;
    storageNoteSuffix: string;
    restoreSampleDay: string;
    resetAllDataBtn: string;
    resetAllConfirmPrompt: string;
    resetAllConfirmBtn: string;
  };
  habitInsights: {
    anchorSuggestion: string;
    shiftedSuggestion: string;
    voiceNeededSuggestion: string;
    lowEnergySuggestion: string;
    steadySuggestion: string;
  };
}

export const translations: Record<AppLanguage, TranslationBundle> = {
  en: {
    common: {
      on: 'On',
      off: 'Off',
      stop: 'Stop',
      cancel: 'Cancel',
      save: 'Save',
      remove: 'Remove',
      close: 'Close',
      sparksUnit: 'sparks',
      minutesShort: 'm',
      minutesUnit: 'min',
    },
    nav: {
      today: 'Today',
      voice: 'My Voice',
      dopamine: 'Dopamine',
      progress: 'Progress',
      brandSubtitle: 'Your Voice Companion',
      mobileBrandSubtitle: 'Powered by your voice',
      quickActionsTitle: 'Quick Sanctuary Actions',
      playMyDay: 'Play My Day',
      newDailyIntention: 'New Daily Intention',
      autoplayCompanionOn: 'Autoplay Companion On',
      enableVoiceAutoplay: 'Enable Voice Autoplay',
      installLeadMeApp: 'Install LeadMe App',
      installShort: 'Install',
      addTaskAria: 'Add task',
      mainNavAria: 'Main navigation',
      mobileNavAria: 'Mobile navigation',
    },
    toast: {
      scheduledVoiceCue: 'Scheduled Voice Cue · {time}',
      voiceReminderPreview: 'Voice Reminder Preview · {time}',
      markStepDone: 'Mark Step Done',
      leadMeInstalledTitle: 'LeadMe Installed',
      leadMeInstalledMessage:
        'Your calm voice companion is now ready right from your home screen or desktop.',
      companionActiveTitle: 'Voice Companion Active',
      companionActiveMessage:
        'Audio is unlocked for this session. Scheduled tasks with the bell icon will play your reminder and voice message right on time.',
      companionPausedTitle: 'Voice Companion Paused',
      companionPausedMessage:
        'Autoplay reminders are resting quietly. You can still tap Play Voice anytime.',
      gentleWinTitle: 'Gentle Win Celebrated',
      visitDopamineMenu: 'Visit Dopamine Menu',
      pacedWithKindnessTitle: 'Paced With Kindness',
      p50FreshStartTitle: 'Fresh Start at Day 1 · Zero Guilt',
      p50FreshStartMessage:
        'Released gently, {name}. Under Project 50’s strict rule, your tracker restarts cleanly at Day 1—every fresh start builds deeper self-trust.',
      releasedWithoutGuiltTitle: 'Released Without Guilt',
      intentionSavedTitle: 'Intention Saved',
      intentionSavedMessage: '"{title}" is softly scheduled for {time}.',
      personalVoiceLinkedTitle: 'Personal Voice Linked',
      personalVoiceLinkedMessage: 'Your own voice will now guide "{title}".',
      enjoyingDopamineTitle: '{emoji} Enjoying {title}',
      enjoyingDopamineMessage:
        'Guilt-free recharge started, {name}. Let yourself soak in every minute.',
      rechargeScheduledTitle: 'Recharge Scheduled',
      rechargeScheduledMessage: 'Tucked "{title}" onto today’s timeline at {time}.',
      viewTimeline: 'View Timeline',
      dopamineTaskNote: 'Added from your Dopamine Menu',
      dopamineTaskReminder: 'It is {time} — time for your planned recharge break.',
      gentleAlertsReadyTitle: 'Gentle Alerts Ready',
      gentleAlertsReadyMessage: 'LeadMe can softly nudge you when the tab is minimized.',
      browserNotificationsOffTitle: 'Browser Notifications Off',
      browserNotificationsOffMessage:
        'Your browser blocked notifications — in-app voice reminders still work beautifully.',
      p50DayCompleteTitle: 'Project 50 · Day {day} Complete!',
      p50Day50CompleteMessage:
        'You kept all 7 promises for 50 straight days, {name}. Truly extraordinary self-trust.',
      p50DayNextMessage: 'All 7 rules kept, {name}! You’ve unlocked Day {nextDay} of 50.',
      p50RestartTitle: 'Project 50 · Fresh Day 1',
      p50RestartMessage:
        'Restarting at Day 1 isn’t failure, {name}—it’s choosing to keep showing up with honesty and kindness.',
      sampleRestoredTitle: 'Fresh Sample Day Restored',
      sampleRestoredMessage:
        'Project 50, Morning & Night routines, and your Dopamine Menu are ready to explore.',
      resetAllDoneTitle: 'Fresh Day 1 Ready',
      resetAllDoneMessage: 'All progress, sparks, and voice recordings have been cleared for a clean start.',
      sparksDelta: '+{count} sparks',
      dismissAria: 'Dismiss notification',
    },
    timeline: {
      filters: {
        all: 'All Day',
        morning: 'Morning',
        project50: 'Project 50',
        night: 'Night',
      },
      blocks: {
        morning: {
          title: 'Morning Ritual',
          subtitle: 'Set a soft, grounded tone before the rush',
        },
        afternoon: {
          title: 'Afternoon Flow',
          subtitle: 'Steady momentum, one clear promise at a time',
        },
        night: {
          title: 'Evening & Night Wind-Down',
          subtitle: 'Celebrate small wins and soften into rest',
        },
        project50: {
          title: 'Project 50 — 7 Daily Rules',
          subtitle: 'All 7 pillars synced live with your All Day, Morning, and Night timelines',
        },
      },
      categories: {
        mindfulness: 'Mindfulness',
        movement: 'Movement',
        focus: 'Focus',
        learning: 'Learning',
        nourish: 'Nourish',
        rest: 'Rest',
        personal: 'Personal',
      },
      project50DayBadge: 'Project 50 · Day {day}',
      tapToPersonalizeName: 'Tap to personalize your name',
      heroSubtitle:
        'Your day is a calm invitation, not a test. Follow your own encouraging voice one step at a time.',
      ringTodayLabel: 'today',
      stepsHeld: '{completed} of {total} steps held',
      sparksForBreaks: '{count} sparks for breaks',
      playMyDayWalkthrough: 'Play My Day · Guided Walkthrough',
      voiceCompanionOn: 'Voice Companion On',
      nextAt: 'Next at {time}',
      activateScheduledAutoplay: 'Activate Scheduled Autoplay',
      project50ToggleOn: 'Project 50: On',
      project50ToggleOff: 'Project 50: Off',
      addTask: 'Add Task',
      p50SummaryDayOf50: 'Day {day} of 50',
      p50SummaryRulesToday: '{done} of {total} rules completed today',
      p50SummaryStrictDesc:
        'Strict rule: complete all 7 rules daily to advance; missing a rule gently restarts at Day 1. Every card stays synced across Morning, Night, and All Day.',
      open50DayTracker: 'Open 50-Day Tracker →',
      emptyTitle: 'A spacious, quiet canvas',
      emptySubtitle:
        'No tasks match this filter yet. Add a gentle intention or turn on the Project 50 sample routine.',
      createFirstStep: 'Create Your First Step',
      p50RuleBadge: 'P50 · Rule {num}/7',
      project50Label: 'Project 50',
      routineTagMorning: 'Morning',
      routineTagNight: 'Night',
      autoplayOnTitle: 'Scheduled voice autoplay enabled',
      autoplayOffTitle: 'Scheduled voice autoplay off',
      yourRecordedVoice: 'Your Recorded Voice · {title}',
      firstPersonEncouragement: 'First-Person Encouragement',
      playVoice: 'Play Voice',
      testCue: 'Test Cue',
      testCueTitle: 'Preview scheduled reminder + voice now',
      stillOpenPrompt: 'Still open — no rush. Move this smoothly or release it with kindness.',
      shiftTo: 'Shift to {time}',
      releaseGently: 'Release gently',
      releasedWithKindness: 'Released with kindness for today.',
      bringBack: 'Bring back',
      markPendingAria: 'Mark {title} as pending',
      completeTaskAria: 'Complete {title}',
      editTaskAria: 'Edit {title}',
    },
    taskEditor: {
      editIntention: 'Edit Intention',
      newDailyIntention: 'New Daily Intention',
      refineMoment: 'Refine your moment',
      shapeCalmStep: 'Shape a calm step',
      closeAria: 'Close modal',
      titleLabel: 'What would feel good to follow through on?',
      titlePlaceholder: 'e.g., 20-minute morning walk with sunlight',
      timeLabel: 'Time',
      durationLabel: 'Duration (min)',
      sparkRewardLabel: 'Spark Reward',
      routineBlockLabel: 'Routine Block',
      categoryLabel: 'Category',
      routines: {
        morning: 'Morning Routine',
        project50: 'Project 50',
        daytime: 'Daytime Flow',
        night: 'Night Routine',
      },
      includeInP50: 'Include in Project 50 tab',
      syncedIn: 'Synced in:',
      syncedAllDay: 'All Day',
      syncedMorning: 'Morning',
      syncedNight: 'Night',
      syncedP50: 'Project 50',
      personalVoiceTitle: 'Personal Voice & Encouragement',
      personalVoiceSubtitle: 'Record your own voice or use your first-person script',
      preview: 'Preview',
      stopAndAttach: 'Stop & Attach ({duration})',
      recordHere: 'Record Your Voice Here',
      defaultSpokenScriptOption: 'Default first-person spoken script',
      micPermissionFallback:
        'Please allow microphone access in your browser to record your voice.',
      micSaveError: 'Could not save that recording. Please try once more.',
      voiceScriptLabel: 'First-person motivational message (spoken if no custom recording)',
      voiceScriptPlaceholder: 'I am showing up gently for myself...',
      autoplayLabel: 'Autoplay reminder + voice at {time}',
      gentleNoteLabel: 'Gentle note (optional)',
      gentleNotePlaceholder: 'Tiny detail that makes starting easier...',
      saveChanges: 'Save Changes',
      addToToday: 'Add to Today',
      defaultReminderPrompt: 'It is time to gently begin your next intention.',
      defaultVoiceScript:
        'I only need to start small. Showing up for the first two minutes is already a win I can feel proud of.',
      previewDefaultTitle: 'Your intention',
      personalNoteTitle: 'Personal Note ({time})',
      fallbackReminder: 'It is {time} — time for {title}.',
      fallbackVoiceScript: 'I am taking this gently, one calm step at a time.',
    },
    guidedReplay: {
      badge: 'Guided Day Walkthrough',
      title: '{name}’s Day Walkthrough',
      closeAria: 'Close Guided Walkthrough',
      wholeDay: 'Whole Day ({count})',
      remaining: 'Remaining',
      pace: 'Pace',
      durationMin: '{min} min',
      yourVoice: 'Your Voice',
      done: 'Done',
      playingAudioAria: 'Playing audio',
      finishedTitle: 'Your day is clearly mapped, {name}.',
      finishedSubtitle:
        'One gentle step at a time — your voice is right here whenever you need a lift.',
      stepOf: 'Step {current} of {total}',
      prevStepAria: 'Previous step',
      nextStepAria: 'Next step',
      playAria: 'Play',
      pauseAria: 'Pause',
      backToDay: 'Back to Day',
    },
    voiceStudio: {
      eyebrow: 'Personal Voice Studio',
      title: 'Speak kindly to future {name}',
      subtitle:
        'Hearing your own warm voice cuts through self-doubt faster than any generic alarm. Record a 10-second encouragement and attach it to any routine.',
      moods: {
        'morning-boost': {
          label: 'Morning Boost',
          prompt:
            'I am waking up on purpose today. One small action right now creates momentum for my whole morning.',
        },
        'project-50': {
          label: 'Project 50',
          prompt:
            'I keep the quiet promises I make to myself. I do not need perfection—just showing up for this hour counts.',
        },
        'gentle-reset': {
          label: 'Gentle Reset',
          prompt:
            'Hey, pause and drop your shoulders. Distraction happened, and that is okay. Let’s take one calm breath and restart.',
        },
        celebration: {
          label: 'Celebration',
          prompt:
            'I actually followed through! I am proud of myself for choosing progress over procrastination today.',
        },
        'night-winddown': {
          label: 'Night Wind-Down',
          prompt:
            'Today is complete. Whatever stayed unfinished can rest peacefully until tomorrow. I am safe to unwind.',
        },
      },
      scriptCueLabel: 'First-Person Script Cue (Read aloud or speak freely)',
      hearCue: 'Hear Cue',
      titlePlaceholder: 'Title (e.g., Gentle 7 AM Wakeup)',
      saveToVaultOption: 'Save to Vault (attach to a task later)',
      attachToOption: 'Attach to: {time} · {title}',
      recordingStatus: 'Recording… {duration}',
      tapToRecord: 'Tap to record your own voice',
      recordingHint: 'Speak warmly — tap the square when finished',
      storageHint: 'Stored privately on your device (IndexedDB)',
      startRecordingAria: 'Start recording',
      stopRecordingAria: 'Stop recording',
      micPermissionError:
        'Microphone access was blocked. Allow microphone permission in your browser to record.',
      saveError: 'Something went wrong saving that recording. Please try again.',
      savedAttachedBanner: 'Saved "{title}" and attached it to your task!',
      savedVaultBanner: 'Saved "{title}" to your Voice Vault.',
      importAudioBtn: 'Import Audio File',
      importAudioHint: 'MP3, M4A, WAV, or OGG from your device',
      importError: 'Could not read that audio file. Please choose a valid audio clip.',
      importedAttachedBanner: 'Imported "{title}" and attached it to your task!',
      importedVaultBanner: 'Imported "{title}" into your Voice Vault.',
      vaultTitle: 'Your Voice Vault',
      vaultSubtitle: 'Replay anytime or link a recording to any routine task',
      recordingSingular: '{count} recording',
      recordingPlural: '{count} recordings',
      emptyTitle: 'Your voice library is waiting',
      emptySubtitle:
        'Record your first personal pep talk above. Once saved, it overrides the default voice on any linked task — including inside “Play My Day” and scheduled autoplay.',
      playAria: 'Play recording',
      stopAria: 'Stop playback',
      deleteAria: 'Delete {title}',
      attachToTaskOption: 'Attach to a daily task…',
      linkedPrefix: 'Linked: {title}',
    },
    dopamine: {
      eyebrow: 'Reward-Linked Dopamine Menu',
      title: 'Healthy joy, zero guilt',
      subtitle:
        'Every completed step earns gentle sparks to celebrate with intentional breaks, {name}. Need a lift even before earning sparks? Self-care is always open to you.',
      earnedSparks: 'Earned Sparks',
      addMenuItem: 'Add Menu Item',
      newTitlePlaceholder: 'Break idea (e.g., Stretch by the balcony)',
      newDescPlaceholder: 'Short soothing description...',
      emojiAria: 'Emoji',
      tiers: {
        appetizer: {
          title: 'Appetizers',
          subtitle: '2–5 minute gentle boosts to shake off friction',
          badge: 'Quick Lift',
          optionLabel: 'Appetizer',
        },
        main: {
          title: 'Mains',
          subtitle: '15–30 minute deeply nourishing recharge rituals',
          badge: 'Deep Recharge',
          optionLabel: 'Main',
        },
        side: {
          title: 'Sides',
          subtitle: 'Cozy pairings to make tedious tasks feel effortless',
          badge: 'Task Pairing',
          optionLabel: 'Side',
        },
        treat: {
          title: 'Guilt-Free Treats',
          subtitle: 'Celebratory rewards after keeping your promises',
          badge: 'Celebration',
          optionLabel: 'Treat',
        },
      },
      breakInProgress: 'Guilt-Free Break In Progress',
      pauseTimerAria: 'Pause timer',
      resumeTimerAria: 'Resume timer',
      closeTimerAria: 'Close break timer',
      durationAndEnjoyed: '{min} min · Enjoyed {count}x',
      sparksCost: '{count} sparks',
      redeemAndStart: 'Redeem & Start Break',
      takeGentlePause: 'Take Gentle Pause',
      addToTimeline: 'Add to Timeline',
      hearEncouragementTitle: 'Hear voice encouragement',
      defaultNewDesc: 'A mindful, feel-good break chosen intentionally by you.',
      defaultNewVoice:
        'I earned this warm pause. Enjoying {title} refills my energy with zero guilt.',
      editItem: 'Edit Menu Item',
      updateItem: 'Save Changes',
      deleteItem: 'Remove',
      voiceCueLabel: 'Voice encouragement',
    },
    progress: {
      eyebrow: 'Gentle Progress & Rhythm',
      title: 'Look how gently you keep showing up, {name}',
      subtitle:
        'Progress here measures self-trust, never perfection. Every single step counts—and a 1-day grace rest never erases your streak.',
      todaysRhythm: 'Today’s Rhythm',
      stepsHeld: '{completed} of {total} steps held',
      compassionateStreak: 'Compassionate Streak',
      daysCount: '{count} days',
      includesGraceRest: 'Includes 1 grace rest day',
      graceBufferReady: '1-day grace rest buffer ready',
      stepsCelebrated: 'Steps Celebrated',
      activeDaysWeek: '{count}/7 active days this week',
      totalSparks: 'Total Sparks',
      readyForBreaks: '{count} ready for guilt-free breaks',
      p50TrackerBadge: 'Project 50 Tracker',
      p50DayStrict: 'Day {day} of 50 · Strict Mode',
      p50Heading: '50 Consecutive Days of Self-Trust',
      p50RuleDesc:
        'Strict Project 50 rule: complete all 7 rules each day to advance. If a rule is missed, the counter restarts gently at Day 1—zero guilt, just a clean fresh start.',
      p50CompleteDayBtn: 'Complete Day {day} → Day {nextDay}',
      p50CelebrateDay50Btn: 'Celebrate Day 50 Complete!',
      p50RestartBtn: 'Missed a Rule · Restart Day 1',
      p50FullDaysCompleted: '{count} of 50 full days completed',
      p50TodaysRules: 'Today’s rules: {done}/{total}',
      p50AllCompleteBadge: ' · All {total} complete!',
      p50Milestones: {
        day1: 'Day 1',
        milestone10: 'Milestone 10',
        halfway25: 'Halfway · 25',
        milestone40: 'Milestone 40',
        day50: 'Day 50 ✨',
      },
      p50GridTitle: '50-Day Strict Journey Grid',
      p50LegendDone: 'All 7 Rules Done',
      p50LegendCurrent: 'Current Day',
      p50LegendUpcoming: 'Upcoming',
      p50TileTodayTitle: 'Day {day} (Today) — {done}/{total} rules complete',
      p50TileDoneTitle: 'Day {day} — All 7 rules completed',
      p50TileUpcomingTitle: 'Day {day} — Upcoming',
      p50LiveRulesHeading: 'Today’s 7 Project 50 Rules (Live Synced)',
      p50RulesHeld: '{done} / {total} held',
      p50RuleLabel: 'Rule {num}',
      rhythm7DayTitle: 'Your 7-Day Rhythm',
      rhythm7DaySubtitle:
        'Soft consistency across the past week — rest days are honored, not punished',
      activeDay: 'Active Day',
      graceRest: 'Grace Rest',
      restLabel: 'Rest',
      todayShort: 'Today',
      day1RhythmNote: 'Day 1 — your 7-day rhythm will fill in gently as each day unfolds.',
      insightsEyebrow: 'Habit Effort & Friction Insights',
      insightsTitle: 'Which habits need a gentler setup?',
      insightsSubtitle:
        'Instead of judging missed tasks, LeadMe notices follow-through, reschedules, and voice cues so you can adjust timing or add encouragement where friction shows up.',
      insightsDay1Title: 'Your Day-1 baseline is open and unhurried',
      insightsDay1Body:
        'As you complete or shift habits over the next few days, LeadMe will gently surface your easiest anchors and where a softer time or voice cue can help.',
      logBadge: '{days}d log',
      archiveBadge: ' + {months}m archive',
      voiceLiftPrefix: 'Your Voice Lift:',
      voiceLiftBody:
        'You follow through {withPct}% of the time when playing a voice cue versus {withoutPct}% without one (+{lift}% boost).',
      recordCueBtn: 'Record a Cue',
      easiestAnchor: 'Your Easiest Anchor',
      daysHeld: '{done}/{tracked} days held',
      needsGentlerSetup: 'Needs a Gentler Setup',
      highestActivationEffort: 'Highest activation effort',
      noFrictionDetected:
        'Every tracked habit is flowing smoothly right now—no high-friction spots detected.',
      followThroughPct: '{pct}% follow-through',
      shiftedCount: 'Shifted {count}x',
      adjustBtn: 'Adjust',
      allHabitsOrder: 'All Habits (most effort needed → easiest anchor)',
      consistencyFriction: 'Consistency & Shift Friction',
      smallWinsTitle: 'Small Wins Celebrated',
      badgesGlowing: '{unlocked} of {total} glowing',
      badges: {
        firstStep: {
          title: 'Promise Keeper',
          subtitle: 'Completed at least 1 gentle step today',
        },
        morningAnchor: {
          title: 'Morning Anchor',
          subtitle: 'Held a peaceful morning ritual step',
        },
        ownVoice: {
          title: 'Your Own Voice',
          subtitle: 'Recorded a personal voice encouragement',
        },
        steadyWeek: {
          title: 'Compassionate Rhythm',
          subtitle: '5+ active days this week (rest honored)',
        },
        project50Momentum: {
          title: 'Project 50 Momentum',
          subtitle: 'Showing up for Project 50 intentions',
        },
        guiltFreeJoy: {
          title: 'Mindful Recharger',
          subtitle: 'Enjoyed healthy breaks from your Dopamine Menu',
        },
      },
    },
    settings: {
      title: 'Companion Preferences',
      languageTitle: 'App & Voice Language',
      languageSubtitle: 'Switch interface and default voice script language',
      chimesTitle: 'Soft Harmonic Chimes',
      chimesSubtitle: 'Gentle bell before voice cues',
      notificationsTitle: 'Background Notifications',
      notificationsSubtitle: 'Gentle alert when tab is minimized',
      storageNotePrefix: 'Planner stored in',
      storageNoteMiddle: 'localStorage · Voice recordings stored privately in',
      storageNoteSuffix: 'IndexedDB',
      restoreSampleDay: 'Restore Sample Day',
      resetAllDataBtn: 'Reset All Data (Start from Day 1)',
      resetAllConfirmPrompt:
        'This gently clears your history, sparks, Project 50 log, and saved voice recordings so you can begin fresh at Day 1.',
      resetAllConfirmBtn: 'Yes, Start Fresh at Day 1',
    },
    habitInsights: {
      anchorSuggestion:
        'Your natural anchor ({pct}% follow-through). Consider stacking a harder habit right after {time}.',
      shiftedSuggestion:
        'Shifted {shifts} times recently — {time} may land in a low-energy pocket. Try a softer time slot or shorter duration.',
      voiceNeededSuggestion:
        'Takes extra activation energy ({pct}%). Recording a 10-second pep talk in your own voice can make starting feel much lighter.',
      lowEnergySuggestion:
        'Still finding its rhythm ({pct}%). Try shrinking it to a tiny 5-minute starter version when energy is low.',
      steadySuggestion: 'Steady momentum at {pct}% follow-through. Keep honoring your pace.',
    },
  },

  'zh-CN': {
    common: {
      on: '开启',
      off: '关闭',
      stop: '停止',
      cancel: '取消',
      save: '保存',
      remove: '移除',
      close: '关闭',
      sparksUnit: '火花',
      minutesShort: '分钟',
      minutesUnit: '分钟',
    },
    nav: {
      today: '今日',
      voice: '我的声音',
      dopamine: '多巴胺',
      progress: '成长轨迹',
      brandSubtitle: '你的专属声音陪伴',
      mobileBrandSubtitle: '用自己的声音温柔陪伴',
      quickActionsTitle: '快捷轻行动',
      playMyDay: '播放我的一天',
      newDailyIntention: '新建今日微意向',
      autoplayCompanionOn: '定时语音陪伴已开启',
      enableVoiceAutoplay: '开启定时语音陪伴',
      installLeadMeApp: '安装 LeadMe 应用',
      installShort: '安装',
      addTaskAria: '添加任务',
      mainNavAria: '主导航',
      mobileNavAria: '底部导航',
    },
    toast: {
      scheduledVoiceCue: '定时语音提醒 · {time}',
      voiceReminderPreview: '语音提醒试听 · {time}',
      markStepDone: '标记已完成',
      leadMeInstalledTitle: 'LeadMe 已安装',
      leadMeInstalledMessage: '你的温柔声音伙伴已就绪，随时可以从桌面或主屏幕打开。',
      companionActiveTitle: '语音陪伴已开启',
      companionActiveMessage:
        '本时段音频已解锁。带有小铃铛图标的计划会在到点时准时响起你的提醒与鼓励语音。',
      companionPausedTitle: '语音陪伴已暂停',
      companionPausedMessage: '自动语音提醒正在安静休息，你依然可以随时点击“播放语音”。',
      gentleWinTitle: '又完成了一件小事',
      visitDopamineMenu: '去多巴胺菜单犒劳自己',
      pacedWithKindnessTitle: '温柔调整节奏',
      p50FreshStartTitle: '从第 1 天重新出发 · 无需自责',
      p50FreshStartMessage:
        '已温柔放下，{name}。按照 Project 50 的严格规则，进度将干干净净地回到第 1 天——每一次重新开始，都是在加深对自己的信任。',
      releasedWithoutGuiltTitle: '温柔放下，零负罪感',
      intentionSavedTitle: '今日意向已保存',
      intentionSavedMessage: '“{title}”已轻轻安排在 {time}。',
      personalVoiceLinkedTitle: '专属录音已关联',
      personalVoiceLinkedMessage: '接下来将由你自己的声音陪伴你完成“{title}”。',
      enjoyingDopamineTitle: '{emoji} 正在享受：{title}',
      enjoyingDopamineMessage: '零负罪感的充能时光开始啦，{name}。安心沉浸在这几分钟里吧。',
      rechargeScheduledTitle: '充能时刻已安排',
      rechargeScheduledMessage: '已把“{title}”安排进今天 {time} 的时间线里。',
      viewTimeline: '查看时间线',
      dopamineTaskNote: '来自你的多巴胺菜单',
      dopamineTaskReminder: '现在是 {time}——该享受你为自己预留的充能休息啦。',
      gentleAlertsReadyTitle: '温柔通知已就绪',
      gentleAlertsReadyMessage: '当页面切到后台时，LeadMe 会轻轻提醒你。',
      browserNotificationsOffTitle: '浏览器通知未开启',
      browserNotificationsOffMessage: '浏览器拦截了通知权限，不过应用内的语音提醒依然会正常陪伴你。',
      p50DayCompleteTitle: 'Project 50 · 第 {day} 天圆满达成！',
      p50Day50CompleteMessage:
        '整整 50 天守住了全部 7 项承诺，{name}。这份对自己的笃定真的太闪耀了。',
      p50DayNextMessage: '7 项规则全部完成，{name}！已为你解锁第 {nextDay} 天（共 50 天）。',
      p50RestartTitle: 'Project 50 · 焕新第 1 天',
      p50RestartMessage:
        '回到第 1 天从来不是失败，{name}——而是你选择带着诚实与善意，继续站在这里。',
      sampleRestoredTitle: '已恢复示例日常',
      sampleRestoredMessage: 'Project 50、早晚习惯以及多巴胺菜单都已准备好供你体验。',
      resetAllDoneTitle: '已回到第 1 天',
      resetAllDoneMessage: '所有进度、火花与个人录音都已清空，祝你轻装开启全新第 1 天。',
      sparksDelta: '+{count} 火花',
      dismissAria: '关闭提示',
    },
    timeline: {
      filters: {
        all: '全天',
        morning: '晨间',
        project50: 'Project 50',
        night: '夜晚',
      },
      blocks: {
        morning: {
          title: '晨间仪式',
          subtitle: '在世界喧闹之前，先为自己定下安稳的基调',
        },
        afternoon: {
          title: '午后心流',
          subtitle: '稳住节奏，一次只兑现一个清晰的小承诺',
        },
        night: {
          title: '夜晚收尾与放松',
          subtitle: '肯定今天的小小收获，柔和地沉入休息',
        },
        project50: {
          title: 'Project 50 — 每日 7 项核心约定',
          subtitle: '7 项习惯与全天、晨间及夜晚时间线实时同步',
        },
      },
      categories: {
        mindfulness: '正念',
        movement: '运动',
        focus: '专注',
        learning: '学习',
        nourish: '滋养',
        rest: '休息',
        personal: '生活',
      },
      project50DayBadge: 'Project 50 · 第 {day} 天',
      tapToPersonalizeName: '点击修改你的称呼',
      heroSubtitle: '今天是一场温柔的邀请，不是一场考试。跟着自己的鼓励声，一次只走一小步就好。',
      ringTodayLabel: '今日',
      stepsHeld: '已完成 {completed}/{total} 步',
      sparksForBreaks: '{count} 点休息火花',
      playMyDayWalkthrough: '播放我的一天 · 语音导览',
      voiceCompanionOn: '语音陪伴运行中',
      nextAt: '下一条 {time}',
      activateScheduledAutoplay: '开启定时语音自动播放',
      project50ToggleOn: 'Project 50：已开启',
      project50ToggleOff: 'Project 50：已隐藏',
      addTask: '添加任务',
      p50SummaryDayOf50: '第 {day} 天 / 共 50 天',
      p50SummaryRulesToday: '今日已完成 {done}/{total} 项',
      p50SummaryStrictDesc:
        '严格规则：每日完成全部 7 项即可晋级下一天；若漏掉任意一项，将温柔地从第 1 天重新开始。每张卡片都会与晨间、夜晚及全天视图实时同步。',
      open50DayTracker: '打开 50 天追踪面板 →',
      emptyTitle: '一片留白安静的画布',
      emptySubtitle: '当前筛选下还没有安排。试着添加一个微小的日常意向，或开启 Project 50 习惯。',
      createFirstStep: '创建你的第一步',
      p50RuleBadge: 'P50 · 规则 {num}/7',
      project50Label: 'Project 50',
      routineTagMorning: '晨间',
      routineTagNight: '夜晚',
      autoplayOnTitle: '已开启到点自动语音提醒',
      autoplayOffTitle: '已关闭到点自动语音提醒',
      yourRecordedVoice: '你的专属录音 · {title}',
      firstPersonEncouragement: '第一人称自我鼓励',
      playVoice: '播放语音',
      testCue: '试听提醒',
      testCueTitle: '立即试听定时提醒与语音',
      stillOpenPrompt: '还在待办中——不用着急。可以顺手往后挪一挪，或温柔地先放下它。',
      shiftTo: '顺延至 {time}',
      releaseGently: '温柔放下',
      releasedWithKindness: '今天已温柔放下，给自己留一点空间。',
      bringBack: '重新拾起',
      markPendingAria: '将“{title}”恢复为待办',
      completeTaskAria: '完成“{title}”',
      editTaskAria: '编辑“{title}”',
    },
    taskEditor: {
      editIntention: '编辑日常意向',
      newDailyIntention: '新建今日微意向',
      refineMoment: '调整这一刻的安排',
      shapeCalmStep: '定下一小步安稳的行动',
      closeAria: '关闭弹窗',
      titleLabel: '今天想温柔完成什么小事？',
      titlePlaceholder: '例如：晒着清晨阳光散步 20 分钟',
      timeLabel: '时间',
      durationLabel: '时长（分钟）',
      sparkRewardLabel: '火花奖励',
      routineBlockLabel: '所属时段',
      categoryLabel: '分类',
      routines: {
        morning: '晨间仪式',
        project50: 'Project 50',
        daytime: '日间心流',
        night: '夜晚收尾',
      },
      includeInP50: '同步纳入 Project 50 标签页',
      syncedIn: '同步显示于：',
      syncedAllDay: '全天',
      syncedMorning: '晨间',
      syncedNight: '夜晚',
      syncedP50: 'Project 50',
      personalVoiceTitle: '专属语音与鼓励脚本',
      personalVoiceSubtitle: '录制你自己的声音，或使用第一人称朗读脚本',
      preview: '试听',
      stopAndAttach: '停止并关联 ({duration})',
      recordHere: '在这里直接录音',
      defaultSpokenScriptOption: '使用默认第一人称语音脚本',
      micPermissionFallback: '请在浏览器中允许麦克风权限后再录制你的声音。',
      micSaveError: '保存录音时出了点小状况，请再试一次。',
      voiceScriptLabel: '第一人称鼓励语（未关联自定义录音时将自动朗读）',
      voiceScriptPlaceholder: '我只需要轻轻开始，先做两分钟就已经很棒了……',
      autoplayLabel: '在 {time} 自动播放提醒与鼓励语音',
      gentleNoteLabel: '小贴士 / 备注（可选）',
      gentleNotePlaceholder: '写一个能让开始变得更轻松的小细节……',
      saveChanges: '保存修改',
      addToToday: '加入今日时间线',
      defaultReminderPrompt: '时间到了，轻轻开始你的下一份小约定吧。',
      defaultVoiceScript: '我只需要先迈出一小步。只要能专注最初的两分钟，就已经值得为自己骄傲了。',
      previewDefaultTitle: '你的日常意向',
      personalNoteTitle: '专属语音 ({time})',
      fallbackReminder: '现在是 {time}——该温柔开始“{title}”啦。',
      fallbackVoiceScript: '我按自己的节奏慢慢来，一次走稳一小步就好。',
    },
    guidedReplay: {
      badge: '沉浸式日程导览',
      title: '{name} 的今日语音漫步',
      closeAria: '关闭日程导览',
      wholeDay: '全天日程 ({count})',
      remaining: '仅看剩余',
      pace: '语速',
      durationMin: '{min} 分钟',
      yourVoice: '你的录音',
      done: '已完成',
      playingAudioAria: '正在播放语音',
      finishedTitle: '今天的时间线已经清晰铺开啦，{name}。',
      finishedSubtitle: '一次只走一小步——无论何时需要力量，你自己的声音都在这里陪着你。',
      stepOf: '第 {current} / {total} 步',
      prevStepAria: '上一步',
      nextStepAria: '下一步',
      playAria: '播放',
      pauseAria: '暂停',
      backToDay: '回到今日',
    },
    voiceStudio: {
      eyebrow: '专属声音工作室',
      title: '给未来的 {name} 留几句温柔的话',
      subtitle:
        '听见自己温暖的声音，比任何生硬的闹钟都更能化解自我怀疑。录一段 10 秒钟的小鼓励，关联到任意日常习惯上吧。',
      moods: {
        'morning-boost': {
          label: '晨间唤醒',
          prompt: '今天我是有意识地醒来的。现在迈出的一个小动作，会为我整个上午带来顺畅的动能。',
        },
        'project-50': {
          label: 'Project 50',
          prompt: '我认真对待自己许下的安静承诺。我不需要做到完美——这一小时只要有认真在场，就已经算赢了。',
        },
        'gentle-reset': {
          label: '温柔重启',
          prompt: '嘿，先停一停，把肩膀放下来。刚才分心了也没关系，这很正常。我们深呼吸一口，重新开始吧。',
        },
        celebration: {
          label: '小胜庆祝',
          prompt: '我真的做到了！今天我选择了行动而不是拖延，我打从心底为自己感到高兴。',
        },
        'night-winddown': {
          label: '夜晚安神',
          prompt: '今天已经圆满了。还没做完的事可以安心留到明天，现在我可以放心地卸下一天的疲惫了。',
        },
      },
      scriptCueLabel: '第一人称提词器（可照着读，也可以随心发挥）',
      hearCue: '试听文案',
      titlePlaceholder: '起个名字（例如：温柔的早安唤醒）',
      saveToVaultOption: '先存入声音库（稍后再关联任务）',
      attachToOption: '直接关联：{time} · {title}',
      recordingStatus: '正在录制… {duration}',
      tapToRecord: '点击录下你的声音',
      recordingHint: '用温柔的语气说说吧——录完点击方块按钮',
      storageHint: '所有录音仅私密保存在你的本地设备中 (IndexedDB)',
      startRecordingAria: '开始录音',
      stopRecordingAria: '停止录音',
      micPermissionError: '麦克风权限未开启，请在浏览器设置中允许使用麦克风后再试。',
      saveError: '保存录音时遇到一点问题，请再试一次。',
      savedAttachedBanner: '已保存“{title}”，并成功关联到你的任务！',
      savedVaultBanner: '已将“{title}”存入你的声音库。',
      importAudioBtn: '导入音频文件',
      importAudioHint: '支持设备中的 MP3、M4A、WAV 或 OGG 音频',
      importError: '无法读取该音频文件，请选择有效的音频片段后再试。',
      importedAttachedBanner: '已导入“{title}”，并成功关联到你的任务！',
      importedVaultBanner: '已将“{title}”导入你的声音库。',
      vaultTitle: '我的声音库',
      vaultSubtitle: '随时回放，或将录音关联到任意日常任务',
      recordingSingular: '{count} 段录音',
      recordingPlural: '{count} 段录音',
      emptyTitle: '声音库还在等你填满',
      emptySubtitle:
        '在上方录下你的第一段专属鼓励吧。保存并关联到任务后，在“播放我的一天”与定时提醒中都会优先播放你的真实声音。',
      playAria: '播放录音',
      stopAria: '停止播放',
      deleteAria: '删除 {title}',
      attachToTaskOption: '关联到某个日常任务…',
      linkedPrefix: '已关联：{title}',
    },
    dopamine: {
      eyebrow: '奖励驱动 · 多巴胺菜单',
      title: '健康的快乐，零负罪感',
      subtitle:
        '每完成一小步，都会积攒温柔的火花，让你用有意识的休息来犒劳自己，{name}。就算还没攒够火花也没关系——照顾自己永远不需要门槛。',
      earnedSparks: '当前可用火花',
      addMenuItem: '添加菜单项',
      newTitlePlaceholder: '想怎么放松？（例如：去阳台伸个懒腰）',
      newDescPlaceholder: '写一句让人放松的小描述……',
      emojiAria: '表情图标',
      tiers: {
        appetizer: {
          title: '开胃小点',
          subtitle: '2–5 分钟轻量提神，帮你快速摆脱卡顿感',
          badge: '快速充能',
          optionLabel: '开胃小点',
        },
        main: {
          title: '主菜时光',
          subtitle: '15–30 分钟深度滋养身心的休憩仪式',
          badge: '深度舒缓',
          optionLabel: '主菜时光',
        },
        side: {
          title: '暖心小菜',
          subtitle: '适合搭配枯燥任务的氛围感小伴侣',
          badge: '任务搭配',
          optionLabel: '暖心小菜',
        },
        treat: {
          title: '零负罪感甜点',
          subtitle: '兑现每日承诺后的专属小庆祝',
          badge: '庆祝时刻',
          optionLabel: '专属甜点',
        },
      },
      breakInProgress: '零负罪感休息进行中',
      pauseTimerAria: '暂停计时',
      resumeTimerAria: '继续计时',
      closeTimerAria: '关闭休息计时器',
      durationAndEnjoyed: '{min} 分钟 · 已享受 {count} 次',
      sparksCost: '{count} 火花',
      redeemAndStart: '兑换并开始休息',
      takeGentlePause: '先给自己歇一会儿',
      addToTimeline: '加入今日时间线',
      hearEncouragementTitle: '收听语音鼓励',
      defaultNewDesc: '你为自己精心挑选的一段放松与滋养时光。',
      defaultNewVoice: '这段温暖的休息是我应得的。好好享受“{title}”，零负罪感地把能量补回来。',
      editItem: '编辑菜单项目',
      updateItem: '保存修改',
      deleteItem: '移除',
      voiceCueLabel: '语音鼓励语',
    },
    progress: {
      eyebrow: '温柔成长与日常节律',
      title: '你看，你一直在用自己的节奏认真生活，{name}',
      subtitle:
        '这里的进度只记录自我信任，从不苛求完美。每一步都算数——而且允许休息 1 天的宽容缓冲，不会清零你的坚持。',
      todaysRhythm: '今日完成度',
      stepsHeld: '已完成 {completed}/{total} 步',
      compassionateStreak: '温柔连续天数',
      daysCount: '{count} 天',
      includesGraceRest: '已包含 1 天喘息休整日',
      graceBufferReady: '1 天喘息缓冲随时可用',
      stepsCelebrated: '累计完成步数',
      activeDaysWeek: '本周已活跃 {count}/7 天',
      totalSparks: '累计获得火花',
      readyForBreaks: '还有 {count} 点可用于休息兑换',
      p50TrackerBadge: 'Project 50 追踪器',
      p50DayStrict: '第 {day} 天 / 共 50 天 · 严格模式',
      p50Heading: '连续 50 天的自我信任之旅',
      p50RuleDesc:
        'Project 50 严格规则：每天完成全部 7 项即可推进一天；若有遗漏，计数器会温柔地回到第 1 天——没有指责，只有干净利落的重新出发。',
      p50CompleteDayBtn: '完成第 {day} 天 → 进入第 {nextDay} 天',
      p50CelebrateDay50Btn: '庆祝第 50 天圆满达成！',
      p50RestartBtn: '漏了一项 · 从第 1 天重启',
      p50FullDaysCompleted: '已完整达成 {count} / 50 天',
      p50TodaysRules: '今日规则：{done}/{total}',
      p50AllCompleteBadge: ' · {total} 项已全部完成！',
      p50Milestones: {
        day1: '第 1 天',
        milestone10: '里程碑 10',
        halfway25: '半程 · 25',
        milestone40: '里程碑 40',
        day50: '第 50 天 ✨',
      },
      p50GridTitle: '50 天严格打卡进度格',
      p50LegendDone: '7 项全达成',
      p50LegendCurrent: '当前所在天',
      p50LegendUpcoming: '待解锁',
      p50TileTodayTitle: '第 {day} 天（今天）— 已完成 {done}/{total} 项',
      p50TileDoneTitle: '第 {day} 天 — 7 项全部完成',
      p50TileUpcomingTitle: '第 {day} 天 — 即将到来',
      p50LiveRulesHeading: '今日 Project 50 七项约定（实时同步）',
      p50RulesHeld: '已守住 {done} / {total} 项',
      p50RuleLabel: '规则 {num}',
      rhythm7DayTitle: '近 7 天生活节律',
      rhythm7DaySubtitle: '回顾过去一周的柔和坚持——休息日同样被温柔接纳，而非受到惩罚',
      activeDay: '行动日',
      graceRest: '喘息休整日',
      restLabel: '休整',
      todayShort: '今天',
      day1RhythmNote: '第 1 天——随着每天轻轻推进，7 天节律图会慢慢填满。',
      insightsEyebrow: '习惯阻力与轻松度洞察',
      insightsTitle: '哪些习惯需要更温柔的安排？',
      insightsSubtitle:
        'LeadMe 不会评判你没做完的事，而是悄悄观察你的完成率、改期次数与语音陪伴效果，帮你把难启动的习惯调得更顺手。',
      insightsDay1Title: '第 1 天的画布正温柔展开',
      insightsDay1Body:
        '接下来的几天里，当你完成或顺延习惯时，LeadMe 会帮你发现最轻松的日常锚点，以及哪些时刻值得加一段鼓励语音。',
      logBadge: '{days} 天记录',
      archiveBadge: ' + {months} 个月归档',
      voiceLiftPrefix: '声音陪伴加成：',
      voiceLiftBody:
        '播放语音提示时你的完成率达到 {withPct}%，未播放时为 {withoutPct}%（提升了 +{lift}%）。',
      recordCueBtn: '去录一条语音',
      easiestAnchor: '你最稳固的锚点习惯',
      daysHeld: '坚持了 {done}/{tracked} 天',
      needsGentlerSetup: '需要更轻巧的启动方式',
      highestActivationEffort: '启动阻力最高',
      noFrictionDetected: '目前所有追踪中的习惯都流动得很顺畅，没有明显卡点。',
      followThroughPct: '完成率 {pct}%',
      shiftedCount: '顺延过 {count} 次',
      adjustBtn: '微调',
      allHabitsOrder: '全部习惯一览（最需照顾 → 最稳固锚点）',
      consistencyFriction: '完成率与顺延频率',
      smallWinsTitle: '值得庆祝的小成就',
      badgesGlowing: '已点亮 {unlocked} / {total} 枚',
      badges: {
        firstStep: {
          title: '守约之人',
          subtitle: '今天至少完成 1 件温柔的小事',
        },
        morningAnchor: {
          title: '晨间锚点',
          subtitle: '完成了一项安静的晨间仪式',
        },
        ownVoice: {
          title: '自己的声音',
          subtitle: '录下了一条属于自己的鼓励语音',
        },
        steadyWeek: {
          title: '温柔节律',
          subtitle: '本周活跃 5 天以上（含休整日）',
        },
        project50Momentum: {
          title: 'Project 50 动能',
          subtitle: '认真践行了 Project 50 的约定',
        },
        guiltFreeJoy: {
          title: '清醒充能师',
          subtitle: '从多巴胺菜单里享受过健康休息',
        },
      },
    },
    settings: {
      title: '陪伴偏好设置',
      languageTitle: '界面与语音语言',
      languageSubtitle: '切换应用显示语言与默认语音提示语言',
      chimesTitle: '柔和风铃提示音',
      chimesSubtitle: '语音播报前先响起轻柔铃声',
      notificationsTitle: '后台系统通知',
      notificationsSubtitle: '页面切到后台时发出温柔提醒',
      storageNotePrefix: '计划数据保存在',
      storageNoteMiddle: 'localStorage · 你的个人录音私密保存在',
      storageNoteSuffix: 'IndexedDB',
      restoreSampleDay: '恢复示例日常',
      resetAllDataBtn: '重置全部数据（从第 1 天开始）',
      resetAllConfirmPrompt:
        '这会清空你的历史记录、火花、Project 50 打卡与已保存的个人录音，让你从第 1 天重新出发。',
      resetAllConfirmBtn: '确认从第 1 天重新开始',
    },
    habitInsights: {
      anchorSuggestion: '这是你最自然的日常锚点（完成率 {pct}%）。不妨试着把较难启动的习惯接在 {time} 之后。',
      shiftedSuggestion:
        '最近顺延了 {shifts} 次——{time} 可能是你精力偏低的时段。试试换个更轻松的时间或缩短时长。',
      voiceNeededSuggestion:
        '这个习惯启动成本偏高（完成率 {pct}%）。用自己的声音录一段 10 秒小鼓励，开始会轻松很多。',
      lowEnergySuggestion:
        '还在寻找节奏中（完成率 {pct}%）。精力低的时候，不妨先把它缩小成一个 5 分钟的迷你起步版。',
      steadySuggestion: '保持着 {pct}% 的稳健完成率，继续按自己的步调往前走就好。',
    },
  },

  'zh-TW': {
    common: {
      on: '開啟',
      off: '關閉',
      stop: '停止',
      cancel: '取消',
      save: '儲存',
      remove: '移除',
      close: '關閉',
      sparksUnit: '火花',
      minutesShort: '分鐘',
      minutesUnit: '分鐘',
    },
    nav: {
      today: '今日',
      voice: '我的聲音',
      dopamine: '多巴胺',
      progress: '成長軌跡',
      brandSubtitle: '你的專屬聲音陪伴',
      mobileBrandSubtitle: '用自己的聲音溫柔陪伴',
      quickActionsTitle: '快捷輕行動',
      playMyDay: '播放我的一天',
      newDailyIntention: '新增今日微意向',
      autoplayCompanionOn: '定時語音陪伴已開啟',
      enableVoiceAutoplay: '開啟定時語音陪伴',
      installLeadMeApp: '安裝 LeadMe 應用',
      installShort: '安裝',
      addTaskAria: '新增任務',
      mainNavAria: '主導覽',
      mobileNavAria: '底部導覽',
    },
    toast: {
      scheduledVoiceCue: '定時語音提醒 · {time}',
      voiceReminderPreview: '語音提醒試聽 · {time}',
      markStepDone: '標記已完成',
      leadMeInstalledTitle: 'LeadMe 已安裝',
      leadMeInstalledMessage: '你的溫柔聲音夥伴已就緒，隨時可以從桌面或主畫面開啟。',
      companionActiveTitle: '語音陪伴已開啟',
      companionActiveMessage:
        '本時段音訊已解鎖。帶有小鈴鐺圖示的計畫會在到點時準時響起你的提醒與鼓勵語音。',
      companionPausedTitle: '語音陪伴已暫停',
      companionPausedMessage: '自動語音提醒正在安靜休息，你依然可以隨時點擊「播放語音」。',
      gentleWinTitle: '又完成了一件小事',
      visitDopamineMenu: '去多巴胺菜單犒賞自己',
      pacedWithKindnessTitle: '溫柔調整節奏',
      p50FreshStartTitle: '從第 1 天重新出發 · 無需自責',
      p50FreshStartMessage:
        '已溫柔放下，{name}。依照 Project 50 的嚴格規則，進度將乾乾淨淨地回到第 1 天——每一次重新開始，都是在加深對自己的信任。',
      releasedWithoutGuiltTitle: '溫柔放下，零負罪感',
      intentionSavedTitle: '今日意向已儲存',
      intentionSavedMessage: '「{title}」已輕輕安排在 {time}。',
      personalVoiceLinkedTitle: '專屬錄音已關聯',
      personalVoiceLinkedMessage: '接下來將由你自己的聲音陪伴你完成「{title}」。',
      enjoyingDopamineTitle: '{emoji} 正在享受：{title}',
      enjoyingDopamineMessage: '零負罪感的充能時光開始囉，{name}。安心沉浸在這幾分鐘裡吧。',
      rechargeScheduledTitle: '充能時刻已安排',
      rechargeScheduledMessage: '已把「{title}」安排進今天 {time} 的時間線裡。',
      viewTimeline: '查看時間線',
      dopamineTaskNote: '來自你的多巴胺菜單',
      dopamineTaskReminder: '現在是 {time}——該享受你為自己預留的充能休息囉。',
      gentleAlertsReadyTitle: '溫柔通知已就緒',
      gentleAlertsReadyMessage: '當頁面切到背景時，LeadMe 會輕輕提醒你。',
      browserNotificationsOffTitle: '瀏覽器通知未開啟',
      browserNotificationsOffMessage: '瀏覽器封鎖了通知權限，不過應用內的語音提醒依然會正常陪伴你。',
      p50DayCompleteTitle: 'Project 50 · 第 {day} 天圓滿達成！',
      p50Day50CompleteMessage:
        '整整 50 天守住了全部 7 項承諾，{name}。這份對自己的篤定真的太閃耀了。',
      p50DayNextMessage: '7 項規則全部完成，{name}！已為你解鎖第 {nextDay} 天（共 50 天）。',
      p50RestartTitle: 'Project 50 · 煥新第 1 天',
      p50RestartMessage:
        '回到第 1 天從來不是失敗，{name}——而是你選擇帶著誠實與善意，繼續站在這裡。',
      sampleRestoredTitle: '已恢復範例日常',
      sampleRestoredMessage: 'Project 50、早晚習慣以及多巴胺菜單都已準備好供你體驗。',
      resetAllDoneTitle: '已回到第 1 天',
      resetAllDoneMessage: '所有進度、火花與個人錄音都已清空，祝你輕裝開啟全新第 1 天。',
      sparksDelta: '+{count} 火花',
      dismissAria: '關閉提示',
    },
    timeline: {
      filters: {
        all: '全天',
        morning: '晨間',
        project50: 'Project 50',
        night: '夜晚',
      },
      blocks: {
        morning: {
          title: '晨間儀式',
          subtitle: '在世界喧鬧之前，先為自己定下安穩的基調',
        },
        afternoon: {
          title: '午後心流',
          subtitle: '穩住節奏，一次只兌現一個清晰的小承諾',
        },
        night: {
          title: '夜晚收尾與放鬆',
          subtitle: '肯定今天的小小收穫，柔和地沉入休息',
        },
        project50: {
          title: 'Project 50 — 每日 7 項核心約定',
          subtitle: '7 項習慣與全天、晨間及夜晚時間線即時同步',
        },
      },
      categories: {
        mindfulness: '正念',
        movement: '運動',
        focus: '專注',
        learning: '學習',
        nourish: '滋養',
        rest: '休息',
        personal: '生活',
      },
      project50DayBadge: 'Project 50 · 第 {day} 天',
      tapToPersonalizeName: '點擊修改你的稱呼',
      heroSubtitle: '今天是一場溫柔的邀請，不是一場測驗。跟著自己的鼓勵聲，一次只走一小步就好。',
      ringTodayLabel: '今日',
      stepsHeld: '已完成 {completed}/{total} 步',
      sparksForBreaks: '{count} 點休息火花',
      playMyDayWalkthrough: '播放我的一天 · 語音導覽',
      voiceCompanionOn: '語音陪伴運行中',
      nextAt: '下一則 {time}',
      activateScheduledAutoplay: '開啟定時語音自動播放',
      project50ToggleOn: 'Project 50：已開啟',
      project50ToggleOff: 'Project 50：已隱藏',
      addTask: '新增任務',
      p50SummaryDayOf50: '第 {day} 天 / 共 50 天',
      p50SummaryRulesToday: '今日已完成 {done}/{total} 項',
      p50SummaryStrictDesc:
        '嚴格規則：每日完成全部 7 項即可晉級下一天；若漏掉任一項，將溫柔地從第 1 天重新開始。每張卡片都會與晨間、夜晚及全天檢視即時同步。',
      open50DayTracker: '開啟 50 天追蹤面板 →',
      emptyTitle: '一片留白安靜的畫布',
      emptySubtitle: '目前篩選下還沒有安排。試著新增一個微小的日常意向，或開啟 Project 50 習慣。',
      createFirstStep: '建立你的第一步',
      p50RuleBadge: 'P50 · 規則 {num}/7',
      project50Label: 'Project 50',
      routineTagMorning: '晨間',
      routineTagNight: '夜晚',
      autoplayOnTitle: '已開啟到點自動語音提醒',
      autoplayOffTitle: '已關閉到點自動語音提醒',
      yourRecordedVoice: '你的專屬錄音 · {title}',
      firstPersonEncouragement: '第一人稱自我鼓勵',
      playVoice: '播放語音',
      testCue: '試聽提醒',
      testCueTitle: '立即試聽定時提醒與語音',
      stillOpenPrompt: '還在待辦中——不用著急。可以順手往後挪一挪，或溫柔地先放下它。',
      shiftTo: '順延至 {time}',
      releaseGently: '溫柔放下',
      releasedWithKindness: '今天已溫柔放下，給自己留一點空間。',
      bringBack: '重新拾起',
      markPendingAria: '將「{title}」恢復為待辦',
      completeTaskAria: '完成「{title}」',
      editTaskAria: '編輯「{title}」',
    },
    taskEditor: {
      editIntention: '編輯日常意向',
      newDailyIntention: '新增今日微意向',
      refineMoment: '調整這一刻的安排',
      shapeCalmStep: '定下一小步安穩的行動',
      closeAria: '關閉彈窗',
      titleLabel: '今天想溫柔完成什麼小事？',
      titlePlaceholder: '例如：曬著清晨陽光散步 20 分鐘',
      timeLabel: '時間',
      durationLabel: '時長（分鐘）',
      sparkRewardLabel: '火花獎勵',
      routineBlockLabel: '所屬時段',
      categoryLabel: '分類',
      routines: {
        morning: '晨間儀式',
        project50: 'Project 50',
        daytime: '日間心流',
        night: '夜晚收尾',
      },
      includeInP50: '同步納入 Project 50 分頁',
      syncedIn: '同步顯示於：',
      syncedAllDay: '全天',
      syncedMorning: '晨間',
      syncedNight: '夜晚',
      syncedP50: 'Project 50',
      personalVoiceTitle: '專屬語音與鼓勵腳本',
      personalVoiceSubtitle: '錄製你自己的聲音，或使用第一人稱朗讀腳本',
      preview: '試聽',
      stopAndAttach: '停止並關聯 ({duration})',
      recordHere: '在這裡直接錄音',
      defaultSpokenScriptOption: '使用預設第一人稱語音腳本',
      micPermissionFallback: '請在瀏覽器中允許麥克風權限後再錄製你的聲音。',
      micSaveError: '儲存錄音時出了點小狀況，請再試一次。',
      voiceScriptLabel: '第一人稱鼓勵語（未關聯自訂錄音時將自動朗讀）',
      voiceScriptPlaceholder: '我只需要輕輕開始，先做兩分鐘就已經很棒了……',
      autoplayLabel: '在 {time} 自動播放提醒與鼓勵語音',
      gentleNoteLabel: '小貼士 / 備註（選填）',
      gentleNotePlaceholder: '寫一個能讓開始變得更輕鬆的小細節……',
      saveChanges: '儲存修改',
      addToToday: '加入今日時間線',
      defaultReminderPrompt: '時間到了，輕輕開始你的下一份小約定吧。',
      defaultVoiceScript: '我只需要先邁出一小步。只要能專注最初的兩分鐘，就已經值得為自己驕傲了。',
      previewDefaultTitle: '你的日常意向',
      personalNoteTitle: '專屬語音 ({time})',
      fallbackReminder: '現在是 {time}——該溫柔開始「{title}」囉。',
      fallbackVoiceScript: '我按自己的節奏慢慢來，一次走穩一小步就好。',
    },
    guidedReplay: {
      badge: '沉浸式行程導覽',
      title: '{name} 的今日語音漫步',
      closeAria: '關閉行程導覽',
      wholeDay: '全天行程 ({count})',
      remaining: '僅看剩餘',
      pace: '語速',
      durationMin: '{min} 分鐘',
      yourVoice: '你的錄音',
      done: '已完成',
      playingAudioAria: '正在播放語音',
      finishedTitle: '今天的時間線已經清晰鋪開囉，{name}。',
      finishedSubtitle: '一次只走一小步——無論何時需要力量，你自己的聲音都在這裡陪著你。',
      stepOf: '第 {current} / {total} 步',
      prevStepAria: '上一步',
      nextStepAria: '下一步',
      playAria: '播放',
      pauseAria: '暫停',
      backToDay: '回到今日',
    },
    voiceStudio: {
      eyebrow: '專屬聲音工作室',
      title: '給未來的 {name} 留幾句溫柔的話',
      subtitle:
        '聽見自己溫暖的聲音，比任何生硬的鬧鐘都更能化解自我懷疑。錄一段 10 秒鐘的小鼓勵，關聯到任意日常習慣上吧。',
      moods: {
        'morning-boost': {
          label: '晨間喚醒',
          prompt: '今天我是有意識地醒來的。現在邁出的一個小動作，會為我整個上午帶來順暢的動能。',
        },
        'project-50': {
          label: 'Project 50',
          prompt: '我認真對待自己許下的安靜承諾。我不需要做到完美——這一小時只要有認真在場，就已經算贏了。',
        },
        'gentle-reset': {
          label: '溫柔重啟',
          prompt: '嘿，先停一停，把肩膀放下來。剛才分心了也沒關係，這很正常。我們深呼吸一口，重新開始吧。',
        },
        celebration: {
          label: '小勝慶祝',
          prompt: '我真的做到了！今天我選擇了行動而不是拖延，我打從心底為自己感到高興。',
        },
        'night-winddown': {
          label: '夜晚安神',
          prompt: '今天已經圓滿了。還沒做完的事可以安心留到明天，現在我可以放心地卸下一天的疲憊了。',
        },
      },
      scriptCueLabel: '第一人稱提詞器（可照著讀，也可以隨心發揮）',
      hearCue: '試聽文案',
      titlePlaceholder: '取個名字（例如：溫柔的早安喚醒）',
      saveToVaultOption: '先存入聲音庫（稍後再關聯任務）',
      attachToOption: '直接關聯：{time} · {title}',
      recordingStatus: '正在錄製… {duration}',
      tapToRecord: '點擊錄下你的聲音',
      recordingHint: '用溫柔的語氣說說吧——錄完點擊方塊按鈕',
      storageHint: '所有錄音僅私密儲存在你的本機裝置中 (IndexedDB)',
      startRecordingAria: '開始錄音',
      stopRecordingAria: '停止錄音',
      micPermissionError: '麥克風權限未開啟，請在瀏覽器設定中允許使用麥克風後再試。',
      saveError: '儲存錄音時遇到一點問題，請再試一次。',
      savedAttachedBanner: '已儲存「{title}」，並成功關聯到你的任務！',
      savedVaultBanner: '已將「{title}」存入你的聲音庫。',
      importAudioBtn: '匯入音訊檔案',
      importAudioHint: '支援裝置中的 MP3、M4A、WAV 或 OGG 音訊',
      importError: '無法讀取該音訊檔案，請選擇有效的音訊片段後再試。',
      importedAttachedBanner: '已匯入「{title}」，並成功關聯到你的任務！',
      importedVaultBanner: '已將「{title}」匯入你的聲音庫。',
      vaultTitle: '我的聲音庫',
      vaultSubtitle: '隨時回放，或將錄音關聯到任意日常任務',
      recordingSingular: '{count} 段錄音',
      recordingPlural: '{count} 段錄音',
      emptyTitle: '聲音庫還在等你填滿',
      emptySubtitle:
        '在上方錄下你的第一段專屬鼓勵吧。儲存並關聯到任務後，在「播放我的一天」與定時提醒中都會優先播放你的真實聲音。',
      playAria: '播放錄音',
      stopAria: '停止播放',
      deleteAria: '刪除 {title}',
      attachToTaskOption: '關聯到某個日常任務…',
      linkedPrefix: '已關聯：{title}',
    },
    dopamine: {
      eyebrow: '獎勵驅動 · 多巴胺菜單',
      title: '健康的快樂，零負罪感',
      subtitle:
        '每完成一小步，都會積攢溫柔的火花，讓你用有意識的休息來犒賞自己，{name}。就算還沒攢夠火花也沒關係——照顧自己永遠不需要門檻。',
      earnedSparks: '目前可用火花',
      addMenuItem: '新增菜單項',
      newTitlePlaceholder: '想怎麼放鬆？（例如：去陽台伸個懶腰）',
      newDescPlaceholder: '寫一句讓人放鬆的小描述……',
      emojiAria: '表情圖示',
      tiers: {
        appetizer: {
          title: '開胃小點',
          subtitle: '2–5 分鐘輕量提神，幫你快速擺脫卡頓感',
          badge: '快速充能',
          optionLabel: '開胃小點',
        },
        main: {
          title: '主菜時光',
          subtitle: '15–30 分鐘深度滋養身心的休憩儀式',
          badge: '深度舒緩',
          optionLabel: '主菜時光',
        },
        side: {
          title: '暖心小菜',
          subtitle: '適合搭配枯燥任務的氛圍感小伴侶',
          badge: '任務搭配',
          optionLabel: '暖心小菜',
        },
        treat: {
          title: '零負罪感甜點',
          subtitle: '兌現每日承諾後的專屬小慶祝',
          badge: '慶祝時刻',
          optionLabel: '專屬甜點',
        },
      },
      breakInProgress: '零負罪感休息進行中',
      pauseTimerAria: '暫停計時',
      resumeTimerAria: '繼續計時',
      closeTimerAria: '關閉休息計時器',
      durationAndEnjoyed: '{min} 分鐘 · 已享受 {count} 次',
      sparksCost: '{count} 火花',
      redeemAndStart: '兌換並開始休息',
      takeGentlePause: '先給自己歇一會兒',
      addToTimeline: '加入今日時間線',
      hearEncouragementTitle: '收聽語音鼓勵',
      defaultNewDesc: '你為自己精心挑選的一段放鬆與滋養時光。',
      defaultNewVoice: '這段溫暖的休息是我應得的。好好享受「{title}」，零負罪感地把能量補回來。',
      editItem: '編輯選單項目',
      updateItem: '儲存變更',
      deleteItem: '移除',
      voiceCueLabel: '語音鼓勵語',
    },
    progress: {
      eyebrow: '溫柔成長與日常節律',
      title: '你看，你一直在用自己的節奏認真生活，{name}',
      subtitle:
        '這裡的進度只記錄自我信任，從不苛求完美。每一步都算數——而且允許休息 1 天的寬容緩衝，不會歸零你的堅持。',
      todaysRhythm: '今日完成度',
      stepsHeld: '已完成 {completed}/{total} 步',
      compassionateStreak: '溫柔連續天數',
      daysCount: '{count} 天',
      includesGraceRest: '已包含 1 天喘息休整日',
      graceBufferReady: '1 天喘息緩衝隨時可用',
      stepsCelebrated: '累計完成步數',
      activeDaysWeek: '本週已活躍 {count}/7 天',
      totalSparks: '累計獲得火花',
      readyForBreaks: '還有 {count} 點可用於休息兌換',
      p50TrackerBadge: 'Project 50 追蹤器',
      p50DayStrict: '第 {day} 天 / 共 50 天 · 嚴格模式',
      p50Heading: '連續 50 天的自我信任之旅',
      p50RuleDesc:
        'Project 50 嚴格規則：每天完成全部 7 項即可推進一天；若有遺漏，計數器會溫柔地回到第 1 天——沒有指責，只有乾淨俐落的重新出發。',
      p50CompleteDayBtn: '完成第 {day} 天 → 進入第 {nextDay} 天',
      p50CelebrateDay50Btn: '慶祝第 50 天圓滿達成！',
      p50RestartBtn: '漏了一項 · 從第 1 天重啟',
      p50FullDaysCompleted: '已完整達成 {count} / 50 天',
      p50TodaysRules: '今日規則：{done}/{total}',
      p50AllCompleteBadge: ' · {total} 項已全部完成！',
      p50Milestones: {
        day1: '第 1 天',
        milestone10: '里程碑 10',
        halfway25: '半程 · 25',
        milestone40: '里程碑 40',
        day50: '第 50 天 ✨',
      },
      p50GridTitle: '50 天嚴格打卡進度格',
      p50LegendDone: '7 項全達成',
      p50LegendCurrent: '目前所在天',
      p50LegendUpcoming: '待解鎖',
      p50TileTodayTitle: '第 {day} 天（今天）— 已完成 {done}/{total} 項',
      p50TileDoneTitle: '第 {day} 天 — 7 項全部完成',
      p50TileUpcomingTitle: '第 {day} 天 — 即將到來',
      p50LiveRulesHeading: '今日 Project 50 七項約定（即時同步）',
      p50RulesHeld: '已守住 {done} / {total} 項',
      p50RuleLabel: '規則 {num}',
      rhythm7DayTitle: '近 7 天生活節律',
      rhythm7DaySubtitle: '回顧過去一週的柔和堅持——休息日同樣被溫柔接納，而非受到懲罰',
      activeDay: '行動日',
      graceRest: '喘息休整日',
      restLabel: '休整',
      todayShort: '今天',
      day1RhythmNote: '第 1 天——隨著每天輕輕推進，7 天節律圖會慢慢填滿。',
      insightsEyebrow: '習慣阻力與輕鬆度洞察',
      insightsTitle: '哪些習慣需要更溫柔的安排？',
      insightsSubtitle:
        'LeadMe 不會評判你沒做完的事，而是悄悄觀察你的完成率、改期次數與語音陪伴效果，幫你把難啟動的習慣調得更順手。',
      insightsDay1Title: '第 1 天的畫布正溫柔展開',
      insightsDay1Body:
        '接下來的幾天裡，當你完成或順延習慣時，LeadMe 會幫你發現最輕鬆的日常錨點，以及哪些時刻值得加一段鼓勵語音。',
      logBadge: '{days} 天記錄',
      archiveBadge: ' + {months} 個月歸檔',
      voiceLiftPrefix: '聲音陪伴加成：',
      voiceLiftBody:
        '播放語音提示時你的完成率達到 {withPct}%，未播放時為 {withoutPct}%（提升了 +{lift}%）。',
      recordCueBtn: '去錄一條語音',
      easiestAnchor: '你最穩固的錨點習慣',
      daysHeld: '堅持了 {done}/{tracked} 天',
      needsGentlerSetup: '需要更輕巧的啟動方式',
      highestActivationEffort: '啟動阻力最高',
      noFrictionDetected: '目前所有追蹤中的習慣都流動得很順暢，沒有明顯卡點。',
      followThroughPct: '完成率 {pct}%',
      shiftedCount: '順延過 {count} 次',
      adjustBtn: '微調',
      allHabitsOrder: '全部習慣一覽（最需照顧 → 最穩固錨點）',
      consistencyFriction: '完成率與順延頻率',
      smallWinsTitle: '值得慶祝的小成就',
      badgesGlowing: '已點亮 {unlocked} / {total} 枚',
      badges: {
        firstStep: {
          title: '守約之人',
          subtitle: '今天至少完成 1 件溫柔的小事',
        },
        morningAnchor: {
          title: '晨間錨點',
          subtitle: '完成了一項安靜的晨間儀式',
        },
        ownVoice: {
          title: '自己的聲音',
          subtitle: '錄下了一條屬於自己的鼓勵語音',
        },
        steadyWeek: {
          title: '溫柔節律',
          subtitle: '本週活躍 5 天以上（含休整日）',
        },
        project50Momentum: {
          title: 'Project 50 動能',
          subtitle: '認真踐行了 Project 50 的約定',
        },
        guiltFreeJoy: {
          title: '清醒充能師',
          subtitle: '從多巴胺菜單裡享受過健康休息',
        },
      },
    },
    settings: {
      title: '陪伴偏好設定',
      languageTitle: '介面與語音語言',
      languageSubtitle: '切換應用顯示語言與預設語音提示語言',
      chimesTitle: '柔和風鈴提示音',
      chimesSubtitle: '語音播報前先響起輕柔鈴聲',
      notificationsTitle: '背景系統通知',
      notificationsSubtitle: '頁面切到背景時發出溫柔提醒',
      storageNotePrefix: '計畫資料儲存在',
      storageNoteMiddle: 'localStorage · 你的個人錄音私密儲存在',
      storageNoteSuffix: 'IndexedDB',
      restoreSampleDay: '恢復範例日常',
      resetAllDataBtn: '重置全部資料（從第 1 天開始）',
      resetAllConfirmPrompt:
        '這會清空你的歷史紀錄、火花、Project 50 打卡與已儲存的個人錄音，讓你從第 1 天重新出發。',
      resetAllConfirmBtn: '確認從第 1 天重新開始',
    },
    habitInsights: {
      anchorSuggestion: '這是你最自然的日常錨點（完成率 {pct}%）。不妨試著把較難啟動的習慣接在 {time} 之後。',
      shiftedSuggestion:
        '最近順延了 {shifts} 次——{time} 可能是你精力偏低的時段。試試換個更輕鬆的時間或縮短時長。',
      voiceNeededSuggestion:
        '這個習慣啟動成本偏高（完成率 {pct}%）。用自己的聲音錄一段 10 秒小鼓勵，開始會輕鬆很多。',
      lowEnergySuggestion:
        '還在尋找節奏中（完成率 {pct}%）。精力低的時候，不妨先把它縮小成一個 5 分鐘的迷你起步版。',
      steadySuggestion: '保持著 {pct}% 的穩健完成率，繼續按自己的步調往前走就好。',
    },
  },
};

export function getTranslations(language: AppLanguage = 'en'): TranslationBundle {
  return translations[language] ?? translations.en;
}

export function getDefaultFriendName(language: AppLanguage = 'en'): string {
  return language === 'en' ? 'Friend' : '朋友';
}

export function formatMessage(
  template: string,
  params: Record<string, string | number>
): string {
  let result = template;
  for (const [key, value] of Object.entries(params)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(value));
  }
  return result;
}
