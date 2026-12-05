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
import type { DailyTask, RoutineBlock, TaskCategory, VoiceNoteMeta } from '../types/leadme';
import { audioEngine } from '../services/audioEngine';
import { formatDurationSeconds, formatTime12h } from '../utils/time';

interface TaskEditorModalProps {
  isOpen: boolean;
  task: DailyTask | null;
  defaultRoutine?: RoutineBlock;
  defaultIsProject50?: boolean;
  voiceNotes: VoiceNoteMeta[];
  onClose: () => void;
  onSave: (task: DailyTask) => void;
  onDelete?: (taskId: string) => void;
  onQuickRecordSaved: (meta: VoiceNoteMeta, blob: Blob) => Promise<void>;
}

const ROUTINE_OPTIONS: { value: RoutineBlock; label: string }[] = [
  { value: 'morning', label: 'Morning Routine' },
  { value: 'project50', label: 'Project 50' },
  { value: 'daytime', label: 'Daytime Flow' },
  { value: 'night', label: 'Night Routine' },
];

const CATEGORY_OPTIONS: { value: TaskCategory; label: string }[] = [
  { value: 'mindfulness', label: 'Mindfulness' },
  { value: 'movement', label: 'Movement' },
  { value: 'focus', label: 'Deep Focus' },
  { value: 'learning', label: 'Learning' },
  { value: 'nourish', label: 'Nourish' },
  { value: 'rest', label: 'Rest' },
  { value: 'personal', label: 'Personal' },
];

export const TaskEditorModal: React.FC<TaskEditorModalProps> = ({
  isOpen,
  task,
  defaultRoutine = 'daytime',
  defaultIsProject50 = false,
  voiceNotes,
  onClose,
  onSave,
  onDelete,
  onQuickRecordSaved,
}) => {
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
      setReminderPrompt('It is time to gently begin your next intention.');
      setVoiceScript(
        'I only need to start small. Showing up for the first two minutes is already a win I can feel proud of.'
      );
      setVoiceNoteId('');
      setAutoplay(true);
      setSparks(15);
      setNotes('');
    }
  }, [isOpen, task, defaultRoutine, defaultIsProject50]);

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
          err instanceof Error
            ? err.message
            : 'Please allow microphone access in your browser to record your voice.'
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
          title: title.trim() ? `For: ${title.trim()}` : `Personal Note (${formatTime12h(time)})`,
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
        };
        await onQuickRecordSaved(meta, blob);
        setVoiceNoteId(id);
      } catch {
        setMicError('Could not save that recording. Please try once more.');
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
      title: title.trim() || 'Your intention',
      time,
      durationMinutes,
      routine,
      category,
      isProject50,
      reminderPrompt:
        reminderPrompt.trim() || `It is ${formatTime12h(time)} — time for ${title || 'your task'}.`,
      voiceScript:
        voiceScript.trim() ||
        'I am taking this gently, one calm step at a time.',
      voiceNoteId: voiceNoteId || undefined,
      autoplay,
      status: 'pending',
      sparks,
    };
    await audioEngine.playTaskGuidance(previewTask, { chime: true });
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
        `It is ${formatTime12h(time)} — time for ${title.trim()}.`,
      voiceScript:
        voiceScript.trim() ||
        'I am showing up gently for myself right now. Small steps matter.',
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
            className="relative w-full max-w-xl max-h-[92dvh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] bg-[#FDFBF9] border border-[#9E6C7D]/20 shadow-2xl p-5 sm:p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#9E6C7D] font-semibold">
                  {task ? 'Edit Intention' : 'New Daily Intention'}
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#1E2742]">
                  {task ? 'Refine your moment' : 'Shape a calm step'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full bg-[#F7E6EA]/70 text-[#683F4E] hover:bg-[#EED4DB] flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#683F4E] mb-1.5">
                  What would feel good to follow through on?
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., 20-minute morning walk with sunlight"
                  className="w-full rounded-2xl bg-white border border-[#E6D8CC] px-4 py-3 text-sm text-[#1E2742] placeholder:text-[#9E6C7D]/55 focus:outline-none focus:border-[#9E6C7D] focus:ring-2 focus:ring-[#EED4DB]"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#683F4E] mb-1.5">
                    Time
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
                    Duration (min)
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
                    Spark Reward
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#683F4E] mb-1.5">
                    Routine Block
                  </label>
                  <select
                    value={routine}
                    onChange={(e) => {
                      const val = e.target.value as RoutineBlock;
                      setRoutine(val);
                      if (val === 'project50') setIsProject50(true);
                    }}
                    className="w-full rounded-2xl bg-white border border-[#E6D8CC] px-3.5 py-2.5 text-sm text-[#1E2742] focus:outline-none focus:border-[#9E6C7D]"
                  >
                    {ROUTINE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#683F4E] mb-1.5">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TaskCategory)}
                    className="w-full rounded-2xl bg-white border border-[#E6D8CC] px-3.5 py-2.5 text-sm text-[#1E2742] focus:outline-none focus:border-[#9E6C7D]"
                  >
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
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
                  Include in Project 50 tab
                </label>
                <span className="text-[11px] text-[#825364]">
                  Synced in: All Day
                  {routine === 'morning' ? ' · Morning' : ''}
                  {routine === 'night' ? ' · Night' : ''}
                  {isProject50 || routine === 'project50' ? ' · Project 50' : ''}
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
                        Personal Voice & Encouragement
                      </p>
                      <p className="text-[11px] text-[#825364]">
                        Record your own voice or use your first-person script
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
                        <Square className="w-3 h-3 fill-current" /> Stop
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-current" /> Preview
                      </>
                    )}
                  </button>
                </div>

                {/* Inline recorder */}
                <div className="flex flex-wrap items-center gap-2.5">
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
                        Stop & Attach ({formatDurationSeconds(recordSeconds)})
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5" />
                        Record Your Voice Here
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
                      className="flex-1 min-w-[170px] rounded-full bg-white border border-[#DFB5C1] px-3.5 py-2 text-xs text-[#1E2742] focus:outline-none focus:border-[#9E6C7D]"
                    >
                      <option value="">Default first-person spoken script</option>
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
                    First-person motivational message (spoken if no custom recording)
                  </label>
                  <textarea
                    rows={2}
                    value={voiceScript}
                    onChange={(e) => setVoiceScript(e.target.value)}
                    placeholder="I am showing up gently for myself..."
                    className="w-full rounded-2xl bg-white border border-[#E6D8CC] px-3.5 py-2.5 text-xs text-[#1E2742] leading-relaxed focus:outline-none focus:border-[#9E6C7D]"
                  />
                </div>

                <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#9E6C7D]" />
                    <span className="text-xs font-medium text-[#1E2742]">
                      Autoplay reminder + voice at {formatTime12h(time)}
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
                  Gentle note (optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tiny detail that makes starting easier..."
                  className="w-full rounded-2xl bg-white border border-[#E6D8CC] px-3.5 py-2.5 text-xs text-[#1E2742] focus:outline-none focus:border-[#9E6C7D]"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                {task && onDelete ? (
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(task.id);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-[#825364] hover:bg-[#F7E6EA] transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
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
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1E2742] text-[#FAF6F2] px-5 py-2.5 text-xs font-semibold hover:bg-[#293452] shadow-md transition"
                  >
                    <Check className="w-3.5 h-3.5" />
                    {task ? 'Save Changes' : 'Add to Today'}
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
