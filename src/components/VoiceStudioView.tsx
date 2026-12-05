import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Link2,
  Mic,
  Play,
  Sparkles,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { DailyTask, VoiceMood, VoiceNoteMeta } from '../types/leadme';
import { audioEngine } from '../services/audioEngine';
import { formatDurationSeconds, formatTime12h } from '../utils/time';

interface VoiceStudioViewProps {
  voiceNotes: VoiceNoteMeta[];
  tasks: DailyTask[];
  userName: string;
  onSaveVoiceNote: (meta: VoiceNoteMeta, blob: Blob) => Promise<void>;
  onDeleteVoiceNote: (voiceId: string) => Promise<void>;
  onAssignVoiceToTask: (taskId: string, voiceId: string | undefined) => void;
}

const MOOD_META: Record<VoiceMood, { label: string; prompt: string }> = {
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
};

export const VoiceStudioView: React.FC<VoiceStudioViewProps> = ({
  voiceNotes,
  tasks,
  userName,
  onSaveVoiceNote,
  onDeleteVoiceNote,
  onAssignVoiceToTask,
}) => {
  const [title, setTitle] = useState('');
  const [mood, setMood] = useState<VoiceMood>('morning-boost');
  const [transcript, setTranscript] = useState(MOOD_META['morning-boost'].prompt);
  const [attachTaskId, setAttachTaskId] = useState<string>('');

  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      audioEngine.cancelRecording();
      audioEngine.stopAllPlayback();
    };
  }, []);

  const handleMoodSelect = (nextMood: VoiceMood) => {
    setMood(nextMood);
    setTranscript(MOOD_META[nextMood].prompt);
  };

  const handleToggleRecording = async () => {
    setErrorMsg(null);
    setSavedBanner(null);

    if (!isRecording) {
      try {
        await audioEngine.startRecording((lvl) => setMicLevel(lvl));
        setIsRecording(true);
        setRecordSeconds(0);
        timerRef.current = window.setInterval(() => {
          setRecordSeconds((s) => s + 1);
        }, 1000);
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Microphone access was blocked. Allow microphone permission in your browser to record.'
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
        const noteTitle =
          title.trim() || `${MOOD_META[mood].label} · ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
        const meta: VoiceNoteMeta = {
          id,
          title: noteTitle,
          mood,
          durationSeconds: Math.max(1, recordSeconds),
          createdAt: new Date().toISOString(),
          mimeType,
          transcript: transcript.trim() || undefined,
          hasAudioBlob: true,
        };
        await onSaveVoiceNote(meta, blob);
        if (attachTaskId) {
          onAssignVoiceToTask(attachTaskId, id);
        }
        setTitle('');
        setSavedBanner(
          attachTaskId
            ? `Saved "${noteTitle}" and attached it to your task!`
            : `Saved "${noteTitle}" to your Voice Vault.`
        );
      } catch {
        setErrorMsg('Something went wrong saving that recording. Please try again.');
      }
    }
  };

  const handlePlayNote = async (note: VoiceNoteMeta) => {
    if (playingId === note.id) {
      audioEngine.stopAllPlayback();
      setPlayingId(null);
      return;
    }
    audioEngine.stopAllPlayback();
    setPlayingId(note.id);
    const played = await audioEngine.playRecordedNote(note.id, 1.0);
    if (!played && note.transcript) {
      await audioEngine.speakText(note.transcript, 1.0);
    }
    setPlayingId((curr) => (curr === note.id ? null : curr));
  };

  const handlePreviewScript = async () => {
    if (playingId === 'script-preview') {
      audioEngine.stopAllPlayback();
      setPlayingId(null);
      return;
    }
    audioEngine.stopAllPlayback();
    setPlayingId('script-preview');
    await audioEngine.speakText(transcript, 1.0);
    setPlayingId((curr) => (curr === 'script-preview' ? null : curr));
  };

  return (
    <div className="space-y-6">
      {/* Voice Recorder Studio Card */}
      <section className="glass-card rounded-[30px] p-5 sm:p-7 space-y-5 relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-16 -right-12 w-56 h-56 rounded-full bg-[#EED4DB]/60 blur-3xl"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#9E6C7D]">
              Personal Voice Studio
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E2742]">
              Speak kindly to future {userName}
            </h1>
            <p className="text-sm text-[#39466A]/85 mt-1 max-w-xl">
              Hearing your own warm voice cuts through self-doubt faster than any generic alarm.
              Record a 10-second encouragement and attach it to any routine.
            </p>
          </div>
        </div>

        {/* Mood Preset Pills */}
        <div className="relative z-10 flex flex-wrap gap-2">
          {(Object.keys(MOOD_META) as VoiceMood[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleMoodSelect(key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                mood === key
                  ? 'bg-[#1E2742] text-[#FAF6F2]'
                  : 'bg-white/80 border border-[#E6D8CC] text-[#683F4E] hover:bg-[#FCF4F6]'
              }`}
            >
              {MOOD_META[key].label}
            </button>
          ))}
        </div>

        {/* Teleprompter Script Box */}
        <div className="relative z-10 rounded-3xl bg-[#FCF4F6] border border-[#EED4DB] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#825364] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> First-Person Script Cue (Read aloud or speak freely)
            </span>
            <button
              type="button"
              onClick={handlePreviewScript}
              className="inline-flex items-center gap-1 rounded-full bg-white border border-[#DFB5C1] px-3 py-1 text-[11px] font-semibold text-[#1E2742] hover:bg-[#F7E6EA] transition"
            >
              {playingId === 'script-preview' ? (
                <>
                  <Square className="w-3 h-3 fill-current" /> Stop
                </>
              ) : (
                <>
                  <Volume2 className="w-3 h-3" /> Hear Cue
                </>
              )}
            </button>
          </div>
          <textarea
            rows={2}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            className="w-full rounded-2xl bg-white/90 border border-[#E6D8CC] px-4 py-3 text-sm italic text-[#1E2742] leading-relaxed focus:outline-none focus:border-[#9E6C7D]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (e.g., Gentle 7 AM Wakeup)"
              className="rounded-2xl bg-white border border-[#E6D8CC] px-3.5 py-2.5 text-xs text-[#1E2742] placeholder:text-[#9E6C7D]/60 focus:outline-none focus:border-[#9E6C7D]"
            />
            <select
              value={attachTaskId}
              onChange={(e) => setAttachTaskId(e.target.value)}
              className="rounded-2xl bg-white border border-[#E6D8CC] px-3.5 py-2.5 text-xs text-[#1E2742] focus:outline-none focus:border-[#9E6C7D]"
            >
              <option value="">Save to Vault (attach to a task later)</option>
              {tasks.map((t) => (
                <option key={t.id} value={t.id}>
                  Attach to: {formatTime12h(t.time)} · {t.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tactile Record Button + Live Waveform */}
        <div className="relative z-10 flex flex-col items-center justify-center py-3 space-y-3">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handleToggleRecording}
            className={`w-20 h-20 rounded-full flex items-center justify-center shadow-xl transition ${
              isRecording
                ? 'bg-[#825364] text-white animate-soft-pulse'
                : 'bg-[#1E2742] hover:bg-[#293452] text-[#FAF6F2]'
            }`}
            aria-label={isRecording ? 'Stop recording' : 'Start recording'}
          >
            {isRecording ? (
              <Square className="w-7 h-7 fill-current" />
            ) : (
              <Mic className="w-8 h-8" />
            )}
          </motion.button>

          <div className="text-center space-y-1.5">
            <p className="text-sm font-semibold text-[#1E2742]">
              {isRecording
                ? `Recording… ${formatDurationSeconds(recordSeconds)}`
                : 'Tap to record your own voice'}
            </p>
            <p className="text-xs text-[#825364]">
              {isRecording
                ? 'Speak warmly — tap the square when finished'
                : 'Stored privately on your device (IndexedDB)'}
            </p>
          </div>

          {isRecording && (
            <div className="flex items-center justify-center gap-1.5 h-10">
              {[0.35, 0.7, 0.95, 0.6, 1, 0.8, 0.5, 0.9, 0.4].map((w, i) => (
                <span
                  key={i}
                  className="w-1.5 rounded-full bg-[#9E6C7D] transition-all duration-75"
                  style={{
                    height: `${Math.max(8, Math.round((0.2 + micLevel * w) * 38))}px`,
                  }}
                />
              ))}
            </div>
          )}

          {errorMsg && (
            <p className="text-xs text-[#825364] bg-[#FCF4F6] border border-[#DFB5C1] rounded-2xl px-4 py-2.5 max-w-md text-center">
              {errorMsg}
            </p>
          )}
          {savedBanner && (
            <p className="text-xs font-medium text-[#3E6650] bg-[#EAF2EC] border border-[#5F8B72]/30 rounded-2xl px-4 py-2.5 max-w-md text-center">
              {savedBanner}
            </p>
          )}
        </div>
      </section>

      {/* Voice Vault List */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1E2742]">
              Your Voice Vault
            </h2>
            <p className="text-xs text-[#825364]">
              Replay anytime or link a recording to any routine task
            </p>
          </div>
          <span className="rounded-full bg-white/80 border border-[#E6D8CC] px-3 py-1 text-xs font-semibold text-[#683F4E]">
            {voiceNotes.length} {voiceNotes.length === 1 ? 'recording' : 'recordings'}
          </span>
        </div>

        {voiceNotes.length === 0 ? (
          <div className="glass-card rounded-[26px] p-8 text-center space-y-2">
            <Mic className="w-6 h-6 text-[#9E6C7D] mx-auto" />
            <p className="font-display text-xl text-[#1E2742]">Your voice library is waiting</p>
            <p className="text-xs text-[#683F4E]/80 max-w-md mx-auto">
              Record your first personal pep talk above. Once saved, it overrides the default voice
              on any linked task — including inside &ldquo;Play My Day&rdquo; and scheduled autoplay.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {voiceNotes.map((note) => {
              const linkedTasks = tasks.filter((t) => t.voiceNoteId === note.id);
              const isPlaying = playingId === note.id;

              return (
                <div
                  key={note.id}
                  className={`glass-card rounded-[24px] p-4 sm:p-5 space-y-3 border transition ${
                    isPlaying ? 'border-[#9E6C7D] bg-[#FCF4F6]' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="inline-block text-[10px] uppercase tracking-wider font-semibold rounded-full bg-[#F7E6EA] text-[#683F4E] px-2.5 py-0.5 mb-1">
                        {MOOD_META[note.mood]?.label ?? note.mood} ·{' '}
                        {formatDurationSeconds(note.durationSeconds)}
                      </span>
                      <h3 className="text-sm font-semibold text-[#1E2742] truncate">
                        {note.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handlePlayNote(note)}
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition ${
                          isPlaying
                            ? 'bg-[#825364] text-white'
                            : 'bg-[#1E2742] text-[#FAF6F2] hover:bg-[#293452]'
                        }`}
                        aria-label={isPlaying ? 'Stop playback' : 'Play recording'}
                      >
                        {isPlaying ? (
                          <Square className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteVoiceNote(note.id)}
                        aria-label={`Delete ${note.title}`}
                        className="w-8 h-8 rounded-full text-[#825364]/70 hover:text-[#825364] hover:bg-[#F7E6EA] flex items-center justify-center transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {note.transcript && (
                    <p className="text-xs italic text-[#39466A]/85 leading-relaxed line-clamp-2">
                      &ldquo;{note.transcript}&rdquo;
                    </p>
                  )}

                  {/* Assign to Task */}
                  <div className="pt-2 border-t border-[#9E6C7D]/12 space-y-2">
                    <div className="flex items-center gap-2">
                      <Link2 className="w-3.5 h-3.5 text-[#9E6C7D] shrink-0" />
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          if (!e.target.value) return;
                          onAssignVoiceToTask(e.target.value, note.id);
                          e.target.value = '';
                        }}
                        className="flex-1 rounded-full bg-white border border-[#E6D8CC] px-3 py-1.5 text-[11px] text-[#1E2742] focus:outline-none focus:border-[#9E6C7D]"
                      >
                        <option value="">Attach to a daily task…</option>
                        {tasks.map((t) => (
                          <option key={t.id} value={t.id}>
                            {formatTime12h(t.time)} · {t.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    {linkedTasks.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {linkedTasks.map((lt) => (
                          <span
                            key={lt.id}
                            className="inline-flex items-center gap-1 rounded-full bg-[#EAF2EC] text-[#3E6650] px-2.5 py-0.5 text-[10px] font-semibold"
                          >
                            Linked: {lt.title.slice(0, 26)}
                            {lt.title.length > 26 ? '…' : ''}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
