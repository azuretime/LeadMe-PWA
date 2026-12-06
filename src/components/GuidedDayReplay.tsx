import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { AppLanguage, DailyTask } from '../types/leadme';
import { audioEngine } from '../services/audioEngine';
import { formatTime12h, sortTasksChronologically } from '../utils/time';
import { formatMessage, getTranslations } from '../i18n/translations';

interface GuidedDayReplayProps {
  isOpen: boolean;
  tasks: DailyTask[];
  userName: string;
  chimeEnabled: boolean;
  language: AppLanguage;
  onClose: () => void;
}

const SPEED_OPTIONS = [1, 1.25, 1.5];

export const GuidedDayReplay: React.FC<GuidedDayReplayProps> = ({
  isOpen,
  tasks,
  userName,
  chimeEnabled,
  language,
  onClose,
}) => {
  const t = getTranslations(language);
  const [scope, setScope] = useState<'all' | 'remaining'>('all');
  const [speed, setSpeed] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [finished, setFinished] = useState<boolean>(false);

  const abortRef = useRef<AbortController | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const playlist = useMemo(() => {
    const sorted = sortTasksChronologically(tasks).filter((t) => t.status !== 'released');
    if (scope === 'remaining') {
      const rem = sorted.filter((t) => t.status === 'pending');
      return rem.length > 0 ? rem : sorted;
    }
    return sorted;
  }, [tasks, scope]);

  // Reset & start smoothly when opened
  useEffect(() => {
    if (!isOpen) {
      abortRef.current?.abort();
      audioEngine.stopAllPlayback();
      setIsPlaying(false);
      return;
    }
    setActiveIndex(0);
    setFinished(false);
    setIsPlaying(true);
  }, [isOpen]);

  // Auto-scroll spotlighted timeline card into view
  useEffect(() => {
    if (!isOpen || !playlist[activeIndex]) return;
    const node = cardRefs.current[playlist[activeIndex].id];
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeIndex, isOpen, playlist]);

  // Drive guided playback step-by-step
  useEffect(() => {
    if (!isOpen || !isPlaying || playlist.length === 0) return;
    if (activeIndex >= playlist.length) {
      setIsPlaying(false);
      setFinished(true);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    let cancelled = false;

    const runStep = async () => {
      const currentTask = playlist[activeIndex];
      await audioEngine.playTaskGuidance(currentTask, {
        chime: chimeEnabled,
        chimeVariant: 'cinema',
        includeTimeIntro: true,
        rate: speed,
        lang: language,
        signal: controller.signal,
      });

      if (cancelled || controller.signal.aborted) return;

      // Short breath pause between timeline moments
      await new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, Math.round(520 / speed));
        controller.signal.addEventListener('abort', () => {
          window.clearTimeout(timer);
          resolve();
        });
      });

      if (cancelled || controller.signal.aborted) return;

      if (activeIndex + 1 < playlist.length) {
        setActiveIndex((idx) => idx + 1);
      } else {
        setIsPlaying(false);
        setFinished(true);
      }
    };

    runStep();

    return () => {
      cancelled = true;
      controller.abort();
      audioEngine.stopAllPlayback();
    };
  }, [isOpen, isPlaying, activeIndex, playlist, speed, chimeEnabled, language]);

  const handleTogglePlay = async () => {
    await audioEngine.unlockAudio();
    if (finished) {
      setFinished(false);
      setActiveIndex(0);
      setIsPlaying(true);
      return;
    }
    if (isPlaying) {
      abortRef.current?.abort();
      audioEngine.stopAllPlayback();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
    }
  };

  const handleJump = (nextIdx: number) => {
    abortRef.current?.abort();
    audioEngine.stopAllPlayback();
    setFinished(false);
    setActiveIndex(Math.max(0, Math.min(playlist.length - 1, nextIdx)));
    setIsPlaying(true);
  };

  const progressPct =
    playlist.length > 0
      ? finished
        ? 100
        : Math.round(((activeIndex + (isPlaying ? 0.5 : 0)) / playlist.length) * 100)
      : 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex flex-col bg-[#161D33]/96 text-[#FAF6F2] backdrop-blur-xl"
        >
          {/* Ambient radial warmth */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              background:
                'radial-gradient(650px circle at 20% 15%, rgba(194,139,154,0.28), transparent 60%), radial-gradient(600px circle at 85% 80%, rgba(238,212,219,0.16), transparent 60%)',
            }}
          />

          {/* Top Bar */}
          <div className="relative z-10 flex items-center justify-between px-5 sm:px-8 pt-5 pb-3 max-w-3xl w-full mx-auto">
            <div>
              <div className="flex items-center gap-2 text-[#DFB5C1] text-[11px] font-semibold uppercase tracking-[0.2em]">
                <Sparkles className="w-3.5 h-3.5" />
                {t.guidedReplay.badge}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#FAF6F2] mt-0.5">
                {formatMessage(t.guidedReplay.title, { name: userName })}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                abortRef.current?.abort();
                audioEngine.stopAllPlayback();
                onClose();
              }}
              aria-label={t.guidedReplay.closeAria}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF6F2] flex items-center justify-center transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scope + Progress Ribbon */}
          <div className="relative z-10 max-w-3xl w-full mx-auto px-5 sm:px-8 pb-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-full bg-white/10 p-1">
                <button
                  type="button"
                  onClick={() => {
                    abortRef.current?.abort();
                    setScope('all');
                    setActiveIndex(0);
                    setFinished(false);
                    setIsPlaying(true);
                  }}
                  className={`px-3.5 py-1 rounded-full text-xs font-medium transition ${
                    scope === 'all' ? 'bg-[#FAF6F2] text-[#1E2742]' : 'text-[#EED4DB] hover:text-white'
                  }`}
                >
                  {formatMessage(t.guidedReplay.wholeDay, {
                    count: tasks.filter((t) => t.status !== 'released').length,
                  })}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    abortRef.current?.abort();
                    setScope('remaining');
                    setActiveIndex(0);
                    setFinished(false);
                    setIsPlaying(true);
                  }}
                  className={`px-3.5 py-1 rounded-full text-xs font-medium transition ${
                    scope === 'remaining'
                      ? 'bg-[#FAF6F2] text-[#1E2742]'
                      : 'text-[#EED4DB] hover:text-white'
                  }`}
                >
                  {t.guidedReplay.remaining}
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-[#DFB5C1] mr-1">{t.guidedReplay.pace}</span>
                {SPEED_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSpeed(opt)}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                      speed === opt
                        ? 'bg-[#C28B9A] text-[#141A2E]'
                        : 'bg-white/10 text-[#F7E6EA] hover:bg-white/20'
                    }`}
                  >
                    {opt}x
                  </button>
                ))}
              </div>
            </div>

            {/* Animated Ribbon */}
            <div className="h-1.5 w-full rounded-full bg-white/12 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#DFB5C1] via-[#F7E6EA] to-[#C28B9A]"
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Animated Spotlight Timeline */}
          <div className="relative z-10 flex-1 overflow-y-auto px-5 sm:px-8 py-4">
            <div className="max-w-2xl mx-auto relative pl-7 sm:pl-9 space-y-4 pb-16">
              {/* Glowing timeline spine */}
              <div
                aria-hidden
                className="absolute left-2.5 sm:left-3.5 top-3 bottom-6 w-[2px] bg-gradient-to-b from-[#DFB5C1]/60 via-[#9E6C7D]/40 to-transparent"
              />

              {playlist.map((task, idx) => {
                const isCurrent = idx === activeIndex && !finished;
                const isPast = idx < activeIndex || finished;

                return (
                  <motion.div
                    key={task.id}
                    ref={(el) => {
                      cardRefs.current[task.id] = el;
                    }}
                    onClick={() => handleJump(idx)}
                    animate={{
                      scale: isCurrent ? 1.02 : 0.98,
                      opacity: isCurrent ? 1 : isPast ? 0.65 : 0.42,
                    }}
                    transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                    className={`relative cursor-pointer rounded-[24px] p-4 sm:p-5 border transition-colors ${
                      isCurrent
                        ? 'bg-[#FAF6F2] text-[#1E2742] border-[#DFB5C1] shadow-[0_20px_50px_-15px_rgba(223,181,193,0.45)]'
                        : 'bg-white/[0.06] text-[#FAF6F2] border-white/10 hover:bg-white/[0.1]'
                    }`}
                  >
                    {/* Timeline Node Dot */}
                    <span
                      className={`absolute -left-[25px] sm:-left-[29px] top-6 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                        isCurrent
                          ? 'bg-[#C28B9A] border-[#FAF6F2] scale-125 shadow-[0_0_0_6px_rgba(223,181,193,0.28)]'
                          : isPast
                            ? 'bg-[#DFB5C1] border-[#161D33]'
                            : 'bg-[#1E2742] border-[#9E6C7D]/60'
                      }`}
                    />

                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-xs font-bold tracking-wide px-2.5 py-0.5 rounded-full ${
                              isCurrent
                                ? 'bg-[#F7E6EA] text-[#825364]'
                                : 'bg-white/10 text-[#DFB5C1]'
                            }`}
                          >
                            {formatTime12h(task.time, language)}
                          </span>
                          <span
                            className={`text-[11px] font-medium ${
                              isCurrent ? 'text-[#825364]' : 'text-[#DFB5C1]/80'
                            }`}
                          >
                            {formatMessage(t.guidedReplay.durationMin, {
                              minutes: task.durationMinutes,
                            })}
                          </span>
                          {task.voiceNoteId && (
                            <span
                              className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                isCurrent
                                  ? 'bg-[#1E2742] text-[#FAF6F2]'
                                  : 'bg-[#C28B9A]/25 text-[#F7E6EA]'
                              }`}
                            >
                              <Mic className="w-2.5 h-2.5" /> {t.guidedReplay.yourVoice}
                            </span>
                          )}
                          {task.status === 'completed' && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#5F8B72]">
                              <CheckCircle2 className="w-3 h-3" /> {t.guidedReplay.done}
                            </span>
                          )}
                        </div>

                        <h3 className="font-display text-xl sm:text-2xl font-semibold leading-snug">
                          {task.title}
                        </h3>
                      </div>

                      {isCurrent && isPlaying && (
                        <div
                          aria-label={t.guidedReplay.playingAudioAria}
                          className="flex items-center gap-1 h-7 px-2.5 rounded-full bg-[#F7E6EA] shrink-0"
                        >
                          {[0, 0.18, 0.34, 0.12, 0.28].map((delay, i) => (
                            <span
                              key={i}
                              style={{ animationDelay: `${delay}s` }}
                              className="wave-bar w-1 h-4 rounded-full bg-[#825364]"
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <p
                      className={`mt-2.5 text-sm leading-relaxed italic ${
                        isCurrent ? 'text-[#39466A]' : 'text-[#EED4DB]/80'
                      }`}
                    >
                      &ldquo;{task.voiceScript}&rdquo;
                    </p>
                  </motion.div>
                );
              })}

              {finished && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-3xl bg-[#F7E6EA]/15 border border-[#DFB5C1]/35 p-5 text-center space-y-2"
                >
                  <Sparkles className="w-6 h-6 text-[#DFB5C1] mx-auto" />
                  <p className="font-display text-2xl text-[#FAF6F2]">
                    {formatMessage(t.guidedReplay.finishedTitle, { name: userName })}
                  </p>
                  <p className="text-xs text-[#EED4DB]/85">{t.guidedReplay.finishedSubtitle}</p>
                </motion.div>
              )}
            </div>
          </div>

          {/* Bottom Cinema Controls */}
          <div className="relative z-10 border-t border-white/10 bg-[#141A2E]/90 px-5 py-4 pb-safe">
            <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
              <div className="hidden sm:flex items-center gap-2 text-xs text-[#DFB5C1] min-w-[120px]">
                <Volume2 className="w-4 h-4" />
                <span>
                  {formatMessage(t.guidedReplay.stepOf, {
                    current: Math.min(activeIndex + 1, playlist.length),
                    total: playlist.length,
                  })}
                </span>
              </div>

              <div className="flex items-center justify-center gap-3 mx-auto">
                <button
                  type="button"
                  onClick={() => handleJump(activeIndex - 1)}
                  disabled={activeIndex === 0 && !finished}
                  aria-label={t.guidedReplay.prevStepAria}
                  className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 flex items-center justify-center transition"
                >
                  <SkipBack className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? t.guidedReplay.pauseAria : t.guidedReplay.playAria}
                  className="w-14 h-14 rounded-full bg-[#FAF6F2] text-[#1E2742] hover:bg-[#F7E6EA] shadow-lg flex items-center justify-center transition"
                >
                  {finished ? (
                    <RotateCcw className="w-5 h-5" />
                  ) : isPlaying ? (
                    <Pause className="w-5 h-5 fill-current" />
                  ) : (
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleJump(activeIndex + 1)}
                  disabled={activeIndex >= playlist.length - 1}
                  aria-label={t.guidedReplay.nextStepAria}
                  className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 flex items-center justify-center transition"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <div className="hidden sm:flex justify-end min-w-[120px]">
                <button
                  type="button"
                  onClick={() => {
                    abortRef.current?.abort();
                    audioEngine.stopAllPlayback();
                    onClose();
                  }}
                  className="rounded-full bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-semibold text-[#FAF6F2] transition"
                >
                  {t.guidedReplay.backToDay}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
