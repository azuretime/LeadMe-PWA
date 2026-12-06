import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Check,
  Mic,
  Play,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type {
  AppLanguage,
  DailyTask,
  RoutineBlock,
  TaskCategory,
  VoiceNoteMeta,
} from '../types/leadme';
import { audioEngine } from '../services/audioEngine';
import { formatDurationSeconds, formatTime12h } from '../utils/time';
import { formatMessage, getTranslations } from '../i18n/translations';

interface TaskEditorModalProps {
  isOpen: boolean;
  task: DailyTask | null;
  defaultRoutine?: RoutineBlock;
  defaultIsProject50?: boolean;
  voiceNotes: VoiceNoteMeta[];
  language: AppLanguage;
  onClose: () => void;
  onSave: (task: DailyTask) => void;
  onDelete?: (taskId: string) => void;
  onQuickRecordSaved: (meta: VoiceNoteMeta, blob: Blob) => Promise<void>;
}

const ROUTINE_KEYS: RoutineBlock[] = ['morning', 'project50', 'daytime', 'night'];
const CATEGORY_KEYS: TaskCategory[] = [
  'mindfulness',
  'movement',
  'focus',
  'learning',
  'nourish',
  'rest',
  'personal',
];

export const TaskEditorModal: React.FC<TaskEditorModalProps> = ({
  isOpen,
  task,
  defaultRoutine = 'daytime',
  defaultIsProject50 = false,
  voiceNotes,
  language,
  onClose,
  onSave,
  onDelete,
  onQuickRecordSaved,
}) => {
  const t = getTranslations(language);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('09:00');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [routine, setRoutine] = useState<RoutineBlock>('morning');
  const [category, setCategory] = useState<TaskCategory>('focus');
  const [isProject50, setIsProject50] = useState(false);
  const [reminderPrompt, setReminderPrompt] = useState('');
  const [voiceScript, setVoiceScript] = useState('');
  const [voiceNoteId, setVoiceNoteId] = useState<string>('');
  const [autoplay, setAutoplay] = useState(true);
  const [sparks, setSparks] = useState(15);
  const [notes, setNotes] = useState('');

  // Inline mic recorder state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [isTestingVoice, setIsTestingVoice] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setMicError(null);
    setIsRecording(false);
    setRecordSeconds(0);
    setIsTestingVoice(false);

    if (task) {
      setTitle(task.title);
      setTime(task.time);
      setDurationMinutes(task.durationMinutes);
      setRoutine(task.routine);
      setCategory(task.category);
      setIsProject50(Boolean(task.isProject50));
      setReminderPrompt(task.reminderPrompt);
      setVoiceScript(task.voiceScript);
      setVoiceNoteId(task.voiceNoteId ?? '');
      setAutoplay(task.autoplay);
      setSparks(task.sparks);
      setNotes(task.notes ?? '');
    } else {
      setTitle('');
      setTime(
        defaultRoutine === 'morning'
          ? '08:00'
          : defaultRoutine === 'night'
            ? '21:00'
            : '11:00'
      );
      setDurationMinutes(30);
      setRoutine(defaultRoutine);
      setCategory(defaultRoutine === 'night' ? 'rest' : 'focus');
      setIsProject50(defaultIsProject50 || defaultRoutine === 'project50');
      setReminderPrompt(t.taskEditor.defaultReminderPrompt);
      setVoiceScript(t.taskEditor.defaultVoiceScript);
      setVoiceNoteId('');
      setAutoplay(true);
      setSparks(15);
      setNotes('');
    }
  }, [
    isOpen,
    task,
    defaultRoutine,
    defaultIsProject50,
    t.taskEditor.defaultReminderPrompt,
    t.taskEditor.defaultVoiceScript,
  ]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      audioEngine.cancelRecording();
      audioEngine.stopAllPlayback();
    };
  }, []);

  const handleToggleRecord = async () => {
    setMicError(null);
    if (!isRecording) {
      try {
        await audioEngine.startRecording((lvl) => setMicLevel(lvl));
        setIsRecording(true);
        setRecordSeconds(0);
        timerRef.current = window.setInterval(() => {
          setRecordSeconds((s) => s + 1);
        }, 1000);
      } catch (err) {
        setMicError(
          err instanceof Error ? err.message : t.taskEditor.micPermissionFallback
        );
      }
    } else {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setIsRecording(false);
      setMicLevel(0);
      try {
        const { blob, mimeType } = await audioEngine.stopRecording();
        const id = `vn-${Date.now()}`;
        const meta: VoiceNoteMeta = {
          id,
          title: title.trim()
            ? `For: ${title.trim()}`
            : formatMessage(t.taskEditor.personalNoteTitle, {
                time: formatTime12h(time, language),
              }),
          mood:
            routine === 'morning'
              ? 'morning-boost'
              : routine === 'night'
                ? 'night-winddown'
                : routine === 'project50'
                  ? 'project-50'
                  : 'gentle-reset',
          durationSeconds: Math.max(1, recordSeconds),
          createdAt: new Date().toISOString(),
          mimeType,
          transcript: voiceScript.trim() || undefined,
          hasAudioBlob: true,
          taskId: task?.id,
        };
        await onQuickRecordSaved(meta, blob);
        setVoiceNoteId(id);
      } catch {
        setMicError(t.taskEditor.micSaveError);
      }
    }
  };

  const handlePreviewVoice = async () => {
    if (isTestingVoice) {
      audioEngine.stopAllPlayback();
      setIsTestingVoice(false);
      return;
    }
    setIsTestingVoice(true);
    const previewTask: DailyTask = {
      id: task?.id ?? 'preview',
      title: title.trim() || t.taskEditor.previewDefaultTitle,
      time,
      durationMinutes,
      routine,
      category,
      isProject50,
      reminderPrompt:
        reminderPrompt.trim() ||
        formatMessage(t.taskEditor.fallbackReminder, {
          time: formatTime12h(time, language),
          title: title || t.taskEditor.previewDefaultTitle,
        }),
      voiceScript: voiceScript.trim() || t.taskEditor.fallbackVoiceScript,
      voiceNoteId: voiceNoteId || undefined,
      autoplay,
      status: 'pending',
      sparks,
    };
    await audioEngine.playTaskGuidance(previewTask, { chime: true, lang: language });
    setIsTestingVoice(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    audioEngine.stopAllPlayback();
    if (isRecording) {
      audioEngine.cancelRecording();
      setIsRecording(false);
    }

    const saved: DailyTask = {
      id: task?.id ?? `task-${Date.now()}`,
      title: title.trim(),
      time,
      durationMinutes: Math.max(5, Number(durationMinutes) || 15),
      routine,
      category,
      isProject50: isProject50 || routine === 'project50',
      project50RuleNumber: task?.project50RuleNumber,
      reminderPrompt:
        reminderPrompt.trim() ||
        formatMessage(t.taskEditor.fallbackReminder, {
          time: formatTime12h(time, language),
          title: title.trim(),
        }),
      voiceScript: voiceScript.trim() || t.taskEditor.fallbackVoiceScript,
      voiceNoteId: voiceNoteId || undefined,
      autoplay,
      status: task?.status ?? 'pending',
      completedAt: task?.completedAt,
      sparks: Math.max(5, Number(sparks) || 10),
      notes: notes.trim() || undefined,
    };

    onSave(saved);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#1E2742]/35 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="relative w-full max-w-xl max-h-[88dvh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] bg-[#FDFBF9] border border-[#9E6C7D]/20 shadow-2xl p-5 pb-[max(2.75rem,calc(env(safe-area-inset-bottom)+1.75rem))] sm:p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#9E6C7D] font-semibold">
                  {task ? t.taskEditor.editIntention : t.taskEditor.newDailyIntention}
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#1E2742]">
                  {task ? t.taskEditor.refineMoment : t.taskEditor.shapeCalmStep}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.taskEditor.closeAria}
                className="w-9 h-9 rounded-full bg-[#F7E6EA]/70 text-[#683F4E] hover:bg-[#EED4DB] flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#683F4E] mb-1.5">
                  {t.taskEditor.titleLabel}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t.taskEditor.titlePlaceholder}
                  className="w-full rounded-2xl bg-white border border-[#E6D8CC] px-4 py-3 text-sm text-[#1E2742] placeholder:text-[#9E6C7D]/55 focus:outline-none focus:border-[#9E6C7D] focus:ring-2 focus:ring-[#EED4DB]"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#683F4E] mb-1.5">
                    {t.taskEditor.timeLabel}
                  </label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full rounded-2xl bg-white border border-[#E6D8CC] px-3.5 py-2.5 text-sm text-[#1E2742] focus:outline-none focus:border-[#9E6C7D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#683F4E] mb-1.5">
                    {t.taskEditor.durationLabel}
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={180}
                    step={5}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full rounded-2xl bg-white border border-[#E6D8CC] px-3.5 py-2.5 text-sm text-[#1E2742] focus:outline-none focus:border-[#9E6C7D]"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-[#683F4E] mb-1.5">
                    {t.taskEditor.sparkRewardLabel}
                  </label>
                  <div className="relative">
                    <Sparkles className="w-3.5 h-3.5 text-[#9E6C7D] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="number"
                      min={5}
                      max={50}
                      step={5}
                      value={sparks}
                      onChange={(e) => setSparks(Number(e.target.value))}
                      className="w-full rounded-2xl bg-white border border-[#E6D8CC] pl-8 pr-3 py-2.5 text-sm text-[#1E2742] focus:outline-none focus:border-[#9E6C7D]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#683F4E] mb-1.5">
                    {t.taskEditor.routineBlockLabel}
                  </label>
                  <select
                    value={routine}
                    onChange={(e) => {
                      const val = e.target.value as RoutineBlock;
                      setRoutine(val);
                      if (val === 'project50') setIsProject50(true);
                    }}
                    className="min-w-0 w-full max-w-full truncate rounded-2xl bg-white border border-[#E6D8CC] px-3.5 py-2.5 text-sm text-[#1E2742] focus:outline-none focus:border-[#9E6C7D]"
                  >
                    {ROUTINE_KEYS.map((val) => (
                      <option key={val} value={val}>
                        {t.taskEditor.routines[val]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-[#683F4E] mb-1.5">
                    {t.taskEditor.categoryLabel}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TaskCategory)}
                    className="min-w-0 w-full max-w-full truncate rounded-2xl bg-white border border-[#E6D8CC] px-3.5 py-2.5 text-sm text-[#1E2742] focus:outline-none focus:border-[#9E6C7D]"
                  >
                    {CATEGORY_KEYS.map((val) => (
                      <option key={val} value={val}>
                        {t.timeline.categories[val]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Project 50 membership + live tab sync indicator */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF6F2] border border-[#E6D8CC]/80 px-3.5 py-2.5">
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-[#1E2742]">
                  <input
                    type="checkbox"
                    checked={isProject50 || routine === 'project50'}
                    disabled={routine === 'project50'}
                    onChange={(e) => setIsProject50(e.target.checked)}
                    className="w-4 h-4 accent-[#1E2742] rounded"
                  />
                  {t.taskEditor.includeInP50}
                </label>
                <span className="text-[11px] text-[#825364]">
                  {t.taskEditor.syncedIn} {t.taskEditor.syncedAllDay}
                  {routine === 'morning' ? t.taskEditor.syncedMorning : ''}
                  {routine === 'night' ? t.taskEditor.syncedNight : ''}
                  {isProject50 || routine === 'project50' ? t.taskEditor.syncedP50 : ''}
                </span>
              </div>

              {/* Personal Voice Section */}
              <div className="rounded-3xl bg-[#FCF4F6] border border-[#EED4DB] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#1E2742] text-[#FAF6F2] flex items-center justify-center">
                      <Volume2 className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#1E2742]">
                        {t.taskEditor.personalVoiceTitle}
                      </p>
                      <p className="text-[11px] text-[#825364]">
                        {t.taskEditor.personalVoiceSubtitle}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handlePreviewVoice}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#DFB5C1] px-3 py-1.5 text-xs font-medium text-[#1E2742] hover:bg-[#F7E6EA] transition"
                  >
                    {isTestingVoice ? (
                      <>
                        <Square className="w-3 h-3 fill-current" /> {t.common.stop}
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-current" /> {t.taskEditor.preview}
                      </>
                    )}
                  </button>
                </div>

                {/* Inline recorder */}
                <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={handleToggleRecord}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                      isRecording
                        ? 'bg-[#825364] text-white animate-soft-pulse'
                        : 'bg-[#1E2742] text-[#FAF6F2] hover:bg-[#293452]'
                    }`}
                  >
                    {isRecording ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" />
                        {formatMessage(t.taskEditor.stopAndAttach, {
                          duration: formatDurationSeconds(recordSeconds),
                        })}
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5" />
                        {t.taskEditor.recordHere}
                      </>
                    )}
                  </button>

                  {isRecording && (
                    <div className="flex items-center gap-1 h-6 px-2">
                      {[0.5, 0.9, 0.7, 1, 0.6, 0.85, 0.45].map((m, i) => (
                        <span
                          key={i}
                          className="w-1 rounded-full bg-[#9E6C7D] transition-all duration-75"
                          style={{
                            height: `${Math.max(5, Math.round((0.25 + micLevel * m) * 24))}px`,
                          }}
                        />
                      ))}
                    </div>
                  )}

                  {voiceNotes.length > 0 && !isRecording && (
                    <select
                      value={voiceNoteId}
                      onChange={(e) => setVoiceNoteId(e.target.value)}
                      className="min-w-0 flex-1 w-full max-w-full truncate rounded-full bg-white border border-[#DFB5C1] px-3.5 py-2 text-xs text-[#1E2742] focus:outline-none focus:border-[#9E6C7D]"
                    >
                      <option value="">{t.taskEditor.defaultSpokenScriptOption}</option>
                      {voiceNotes.map((vn) => (
                        <option key={vn.id} value={vn.id}>
                          🎙️ {vn.title} ({formatDurationSeconds(vn.durationSeconds)})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {micError && (
                  <p className="text-xs text-[#825364] bg-white/90 rounded-xl px-3 py-2 border border-[#DFB5C1]">
                    {micError}
                  </p>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-[#683F4E] mb-1">
                    {t.taskEditor.voiceScriptLabel}
                  </label>
                  <textarea
                    rows={2}
                    value={voiceScript}
                    onChange={(e) => setVoiceScript(e.target.value)}
                    placeholder={t.taskEditor.voiceScriptPlaceholder}
                    className="w-full rounded-2xl bg-white border border-[#E6D8CC] px-3.5 py-2.5 text-xs text-[#1E2742] leading-relaxed focus:outline-none focus:border-[#9E6C7D]"
                  />
                </div>

                <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#9E6C7D]" />
                    <span className="text-xs font-medium text-[#1E2742]">
                      {formatMessage(t.taskEditor.autoplayLabel, {
                        time: formatTime12h(time, language),
                      })}
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoplay}
                    onClick={() => setAutoplay((v) => !v)}
                    className={`relative w-11 h-6 rounded-full transition-colors ${
                      autoplay ? 'bg-[#1E2742]' : 'bg-[#E6D8CC]'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        autoplay ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#683F4E] mb-1.5">
                  {t.taskEditor.gentleNoteLabel}
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.taskEditor.gentleNotePlaceholder}
                  className="w-full rounded-2xl bg-white border border-[#E6D8CC] px-3.5 py-2.5 text-xs text-[#1E2742] focus:outline-none focus:border-[#9E6C7D]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 pb-2 border-t border-[#9E6C7D]/15">
                {task && onDelete ? (
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(task.id);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-[#825364] hover:bg-[#F7E6EA] transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> {t.common.remove}
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full px-4 py-2.5 text-xs font-semibold text-[#683F4E] hover:bg-[#F3EAE2] transition"
                  >
                    {t.common.cancel}
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1E2742] text-[#FAF6F2] px-5 py-2.5 text-xs font-semibold hover:bg-[#293452] shadow-md transition"
                  >
                    <Check className="w-3.5 h-3.5" />
                    {task ? t.taskEditor.saveChanges : t.taskEditor.addToToday}
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
