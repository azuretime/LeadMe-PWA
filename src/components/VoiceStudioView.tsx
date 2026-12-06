import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Link2,
  Mic,
  Play,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import type { AppLanguage, DailyTask, VoiceMood, VoiceNoteMeta } from '../types/leadme';
import { audioEngine } from '../services/audioEngine';
import { formatDurationSeconds, formatLocalTime, formatTime12h } from '../utils/time';
import { formatMessage, getTranslations, translations } from '../i18n/translations';

interface VoiceStudioViewProps {
  voiceNotes: VoiceNoteMeta[];
  tasks: DailyTask[];
  userName: string;
  language: AppLanguage;
  onSaveVoiceNote: (meta: VoiceNoteMeta, blob: Blob) => Promise<void>;
  onDeleteVoiceNote: (voiceId: string) => Promise<void>;
  onAssignVoiceToTask: (taskId: string, voiceId: string | undefined) => void;
}

const MOOD_KEYS: VoiceMood[] = [
  'morning-boost',
  'project-50',
  'gentle-reset',
  'celebration',
  'night-winddown',
];

export const VoiceStudioView: React.FC<VoiceStudioViewProps> = ({
  voiceNotes,
  tasks,
  userName,
  language,
  onSaveVoiceNote,
  onDeleteVoiceNote,
  onAssignVoiceToTask,
}) => {
  const t = getTranslations(language);
  const [title, setTitle] = useState('');
  const [mood, setMood] = useState<VoiceMood>('morning-boost');
  const [transcript, setTranscript] = useState(t.voiceStudio.moods['morning-boost'].prompt);
  const [attachTaskId, setAttachTaskId] = useState<string>('');

  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  const timerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setTranscript((curr) => {
      const isDefaultPrompt = (['en', 'zh-CN', 'zh-TW'] as AppLanguage[]).some(
        (lang) => translations[lang].voiceStudio.moods[mood].prompt === curr
      );
      return isDefaultPrompt ? t.voiceStudio.moods[mood].prompt : curr;
    });
  }, [language, mood, t.voiceStudio.moods]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      audioEngine.cancelRecording();
      audioEngine.stopAllPlayback();
    };
  }, []);

  const handleMoodSelect = (nextMood: VoiceMood) => {
    setMood(nextMood);
    setTranscript(t.voiceStudio.moods[nextMood].prompt);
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
          err instanceof Error ? err.message : t.voiceStudio.micPermissionError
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
          title.trim() ||
          `${t.voiceStudio.moods[mood].label} · ${formatLocalTime(new Date(), language)}`;
        const meta: VoiceNoteMeta = {
          id,
          title: noteTitle,
          mood,
          durationSeconds: Math.max(1, recordSeconds),
          createdAt: new Date().toISOString(),
          mimeType,
          transcript: transcript.trim() || undefined,
          hasAudioBlob: true,
          taskId: attachTaskId || undefined,
        };
        await onSaveVoiceNote(meta, blob);
        if (attachTaskId) {
          onAssignVoiceToTask(attachTaskId, id);
        }
        setTitle('');
        setSavedBanner(
          formatMessage(
            attachTaskId ? t.voiceStudio.savedAttachedBanner : t.voiceStudio.savedVaultBanner,
            { title: noteTitle }
          )
        );
      } catch {
        setErrorMsg(t.voiceStudio.saveError);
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
      await audioEngine.speakText(note.transcript, 1.0, undefined, language);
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
    await audioEngine.speakText(transcript, 1.0, undefined, language);
    setPlayingId((curr) => (curr === 'script-preview' ? null : curr));
  };

  const handleImportAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    setSavedBanner(null);
    setIsImporting(true);

    try {
      const durationSeconds = await audioEngine.getAudioDurationSeconds(file);
      const id = `vn-${Date.now()}`;
      const baseName = file.name.replace(/\.[^/.]+$/, '').trim();
      const noteTitle =
        title.trim() ||
        baseName ||
        `${t.voiceStudio.moods[mood].label} · ${formatLocalTime(new Date(), language)}`;

      const meta: VoiceNoteMeta = {
        id,
        title: noteTitle,
        mood,
        durationSeconds: Math.max(1, Math.round(durationSeconds)),
        createdAt: new Date().toISOString(),
        mimeType: file.type || 'audio/mpeg',
        transcript: transcript.trim() || undefined,
        hasAudioBlob: true,
        taskId: attachTaskId || undefined,
      };

      await onSaveVoiceNote(meta, file);
      if (attachTaskId) {
        onAssignVoiceToTask(attachTaskId, id);
      }
      setTitle('');
      setSavedBanner(
        formatMessage(
          attachTaskId ? t.voiceStudio.importedAttachedBanner : t.voiceStudio.importedVaultBanner,
          { title: noteTitle }
        )
      );
    } catch {
      setErrorMsg(t.voiceStudio.importError);
    } finally {
      setIsImporting(false);
      e.target.value = '';
    }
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
              {t.voiceStudio.eyebrow}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E2742]">
              {formatMessage(t.voiceStudio.title, { name: userName })}
            </h1>
            <p className="text-sm text-[#39466A]/85 mt-1 max-w-xl">{t.voiceStudio.subtitle}</p>
          </div>
        </div>

        {/* Mood Preset Pills */}
        <div className="relative z-10 flex flex-wrap gap-2">
          {MOOD_KEYS.map((key) => (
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
              {t.voiceStudio.moods[key].label}
            </button>
          ))}
        </div>

        {/* Teleprompter Script Box */}
        <div className="relative z-10 rounded-3xl bg-[#FCF4F6] border border-[#EED4DB] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#825364] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> {t.voiceStudio.scriptCueLabel}
            </span>
            <button
              type="button"
              onClick={handlePreviewScript}
              className="inline-flex items-center gap-1 rounded-full bg-white border border-[#DFB5C1] px-3 py-1 text-[11px] font-semibold text-[#1E2742] hover:bg-[#F7E6EA] transition"
            >
              {playingId === 'script-preview' ? (
                <>
                  <Square className="w-3 h-3 fill-current" /> {t.common.stop}
                </>
              ) : (
                <>
                  <Volume2 className="w-3 h-3" /> {t.voiceStudio.hearCue}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 min-w-0">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.voiceStudio.titlePlaceholder}
              className="min-w-0 w-full rounded-2xl bg-white border border-[#E6D8CC] px-3.5 py-2.5 text-xs text-[#1E2742] placeholder:text-[#9E6C7D]/60 focus:outline-none focus:border-[#9E6C7D]"
            />
            <select
              value={attachTaskId}
              onChange={(e) => setAttachTaskId(e.target.value)}
              className="min-w-0 flex-1 w-full max-w-full truncate rounded-2xl bg-white border border-[#E6D8CC] px-3.5 py-2.5 text-xs text-[#1E2742] focus:outline-none focus:border-[#9E6C7D]"
            >
              <option value="">{t.voiceStudio.saveToVaultOption}</option>
              {tasks.map((taskItem) => (
                <option key={taskItem.id} value={taskItem.id}>
                  {formatMessage(t.voiceStudio.attachToOption, {
                    time: formatTime12h(taskItem.time, language),
                    title: taskItem.title,
                  })}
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
            aria-label={
              isRecording ? t.voiceStudio.stopRecordingAria : t.voiceStudio.startRecordingAria
            }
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
                ? formatMessage(t.voiceStudio.recordingStatus, {
                    duration: formatDurationSeconds(recordSeconds),
                  })
                : t.voiceStudio.tapToRecord}
            </p>
            <p className="text-xs text-[#825364]">
              {isRecording ? t.voiceStudio.recordingHint : t.voiceStudio.storageHint}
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

          {/* Import Own Audio File */}
          <div className="flex flex-col items-center gap-1.5 pt-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleImportAudio}
              className="hidden"
            />
            <button
              type="button"
              disabled={isRecording || isImporting}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full bg-white border border-[#DFB5C1] hover:bg-[#FCF4F6] disabled:opacity-50 px-4 py-2 text-xs font-semibold text-[#1E2742] transition shadow-xs"
            >
              <Upload className="w-3.5 h-3.5 text-[#825364]" />
              {t.voiceStudio.importAudioBtn}
            </button>
            <p className="text-[11px] text-[#825364]/85">{t.voiceStudio.importAudioHint}</p>
          </div>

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
              {t.voiceStudio.vaultTitle}
            </h2>
            <p className="text-xs text-[#825364]">{t.voiceStudio.vaultSubtitle}</p>
          </div>
          <span className="rounded-full bg-white/80 border border-[#E6D8CC] px-3 py-1 text-xs font-semibold text-[#683F4E]">
            {formatMessage(
              voiceNotes.length === 1
                ? t.voiceStudio.recordingSingular
                : t.voiceStudio.recordingPlural,
              { count: voiceNotes.length }
            )}
          </span>
        </div>

        {voiceNotes.length === 0 ? (
          <div className="glass-card rounded-[26px] p-8 text-center space-y-2">
            <Mic className="w-6 h-6 text-[#9E6C7D] mx-auto" />
            <p className="font-display text-xl text-[#1E2742]">{t.voiceStudio.emptyTitle}</p>
            <p className="text-xs text-[#683F4E]/80 max-w-md mx-auto">
              {t.voiceStudio.emptySubtitle}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {voiceNotes.map((note) => {
              const linkedTasks = tasks.filter((taskItem) => taskItem.voiceNoteId === note.id);
              const isPlaying = playingId === note.id;

              return (
                <div
                  key={note.id}
                  className={`min-w-0 glass-card rounded-[24px] p-4 sm:p-5 space-y-3 border transition ${
                    isPlaying ? 'border-[#9E6C7D] bg-[#FCF4F6]' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="inline-block text-[10px] uppercase tracking-wider font-semibold rounded-full bg-[#F7E6EA] text-[#683F4E] px-2.5 py-0.5 mb-1">
                        {t.voiceStudio.moods[note.mood]?.label ?? note.mood} ·{' '}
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
                        aria-label={isPlaying ? t.voiceStudio.stopAria : t.voiceStudio.playAria}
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
                        aria-label={formatMessage(t.voiceStudio.deleteAria, { title: note.title })}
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
                  <div className="pt-2 border-t border-[#9E6C7D]/12 space-y-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <Link2 className="w-3.5 h-3.5 text-[#9E6C7D] shrink-0" />
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          if (!e.target.value) return;
                          onAssignVoiceToTask(e.target.value, note.id);
                          e.target.value = '';
                        }}
                        className="min-w-0 flex-1 w-full max-w-full truncate rounded-full bg-white border border-[#E6D8CC] px-3 py-1.5 text-[11px] text-[#1E2742] focus:outline-none focus:border-[#9E6C7D]"
                      >
                        <option value="">{t.voiceStudio.attachToTaskOption}</option>
                        {tasks.map((taskItem) => (
                          <option key={taskItem.id} value={taskItem.id}>
                            {formatTime12h(taskItem.time, language)} · {taskItem.title}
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
                            {formatMessage(t.voiceStudio.linkedPrefix, {
                              title: `${lt.title.slice(0, 26)}${lt.title.length > 26 ? '…' : ''}`,
                            })}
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
