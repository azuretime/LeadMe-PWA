import type { DailyTask } from '../types/leadme';
import { formatSpokenTime } from '../utils/time';
import { voiceVaultService } from './voiceVaultService';

/**
 * LeadMe Audio Engine
 * Handles:
 * 1. Gentle synthesized chimes via Web Audio API (zero external audio files needed)
 * 2. Real microphone recording via MediaRecorder + live RMS waveform level
 * 3. Playback of recorded personal voice blobs (IndexedDB)
 * 4. Natural first-person Web Speech API fallback (for defaults & time announcements)
 */

class LeadMeAudioEngine {
  private audioCtx: AudioContext | null = null;
  private activeAudio: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;
  private playbackAbortController: AbortController | null = null;

  private mediaRecorder: MediaRecorder | null = null;
  private mediaStream: MediaStream | null = null;
  private recordedChunks: Blob[] = [];
  private analyser: AnalyserNode | null = null;
  private levelRafId: number | null = null;

  /** Unlock Web Audio + Speech Synthesis inside a user gesture (required by mobile/desktop browsers) */
  async unlockAudio(): Promise<boolean> {
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!this.audioCtx && AudioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      }
      if ('speechSynthesis' in window) {
        // Warm up voice list
        window.speechSynthesis.getVoices();
      }
      return true;
    } catch {
      return false;
    }
  }

  /** Soft spa-like harmonic bell chime */
  async playGentleChime(variant: 'reminder' | 'complete' | 'cinema' = 'reminder'): Promise<void> {
    try {
      await this.unlockAudio();
      if (!this.audioCtx) return;

      const ctx = this.audioCtx;
      const now = ctx.currentTime;

      const chord =
        variant === 'complete'
          ? [523.25, 659.25, 783.99] // C5 E5 G5 warm major lift
          : variant === 'cinema'
            ? [440, 554.37] // A4 C#5 gentle transition
            : [392.0, 523.25, 659.25]; // G4 C5 E5 calm chime

      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.07, now + idx * 0.08 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.72);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.78);
      });

      await new Promise((r) => setTimeout(r, 420));
    } catch {
      // Ignore if audio context is unavailable
    }
  }

  stopAllPlayback(): void {
    if (this.playbackAbortController) {
      this.playbackAbortController.abort();
      this.playbackAbortController = null;
    }
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.activeAudio = null;
    }
    if (this.activeObjectUrl) {
      URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  private pickWarmVoice(): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    // Prioritize natural/neural warm female English voices over legacy robotic voices
    const preferredPatterns = [
      'ava online',
      'emma online',
      'aria online',
      'jenny online',
      'sonia online',
      'libby online',
      'natural',
      'google uk english female',
      'google us english',
      'samantha',
      'serena',
      'karen',
      'moira',
      'tessa',
      'fiona',
      'sfg',
      'tpf',
      'aria',
      'jenny',
      'ava',
      'emma',
      'female',
    ];

    const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
    const pool = enVoices.length > 0 ? enVoices : voices;

    for (const pattern of preferredPatterns) {
      const match = pool.find(
        (v) =>
          v.name.toLowerCase().includes(pattern) &&
          !v.name.toLowerCase().includes('espeak') &&
          !v.name.toLowerCase().includes('david') &&
          !v.name.toLowerCase().includes('mark') &&
          !v.name.toLowerCase().includes('male')
      );
      if (match) return match;
    }

    // Fallback to any non-robotic English voice before legacy Zira
    return (
      pool.find((v) => !v.name.toLowerCase().includes('zira')) ??
      pool[0] ??
      voices[0]
    );
  }

  speakText(text: string, rate = 1.0, signal?: AbortSignal): Promise<void> {
    return new Promise((resolve) => {
      if (signal?.aborted) {
        resolve();
        return;
      }
      if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
        // Fallback timed pause so Guided Cinema still animates gracefully
        const timer = window.setTimeout(resolve, Math.min(2600, Math.max(1200, text.length * 38)));
        signal?.addEventListener('abort', () => {
          window.clearTimeout(timer);
          resolve();
        });
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const voice = this.pickWarmVoice();
        if (voice) utterance.voice = voice;
        utterance.rate = Math.min(1.75, Math.max(0.75, rate * 0.96));
        utterance.pitch = 1.0;
        utterance.volume = 0.95;

        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          resolve();
        };

        // Safety watchdog in case some browsers don't fire onend reliably
        const estimatedMs = Math.max(4000, Math.round((text.length / 10) * 1000 / rate) + 3500);
        const watchdog = window.setTimeout(finish, estimatedMs);

        utterance.onend = () => {
          window.clearTimeout(watchdog);
          finish();
        };
        utterance.onerror = () => {
          window.clearTimeout(watchdog);
          finish();
        };

        signal?.addEventListener('abort', () => {
          window.clearTimeout(watchdog);
          try {
            window.speechSynthesis.cancel();
          } catch {
            // ignore
          }
          finish();
        });

        window.speechSynthesis.speak(utterance);
      } catch {
        resolve();
      }
    });
  }

  async playRecordedNote(
    voiceNoteId: string,
    playbackRate = 1.0,
    signal?: AbortSignal
  ): Promise<boolean> {
    if (signal?.aborted) return false;
    const blob = await voiceVaultService.getBlob(voiceNoteId);
    if (!blob || signal?.aborted) return false;

    return new Promise<boolean>((resolve) => {
      const url = URL.createObjectURL(blob);
      this.activeObjectUrl = url;
      const audio = new Audio(url);
      audio.playbackRate = Math.min(1.6, Math.max(0.8, playbackRate));
      this.activeAudio = audio;

      let settled = false;
      const cleanup = (ok: boolean) => {
        if (settled) return;
        settled = true;
        if (this.activeAudio === audio) this.activeAudio = null;
        if (this.activeObjectUrl === url) {
          URL.revokeObjectURL(url);
          this.activeObjectUrl = null;
        }
        resolve(ok);
      };

      audio.onended = () => cleanup(true);
      audio.onerror = () => cleanup(false);

      signal?.addEventListener('abort', () => {
        try {
          audio.pause();
        } catch {
          // ignore
        }
        cleanup(false);
      });

      audio.play().catch(() => cleanup(false));
    });
  }

  /**
   * Plays a task's full voice guidance:
   * optional gentle chime -> spoken time/title cue -> user's recorded voice clip (if linked) OR first-person script via Web Speech.
   */
  async playTaskGuidance(
    task: DailyTask,
    options: {
      chime?: boolean;
      chimeVariant?: 'reminder' | 'cinema';
      includeTimeIntro?: boolean;
      rate?: number;
      signal?: AbortSignal;
    } = {}
  ): Promise<void> {
    const ownController = !options.signal;
    if (ownController) {
      this.stopAllPlayback();
      this.playbackAbortController = new AbortController();
    }
    const signal = options.signal ?? this.playbackAbortController?.signal;
    const rate = options.rate ?? 1.0;

    if (options.chime !== false) {
      await this.playGentleChime(options.chimeVariant ?? 'reminder');
      if (signal?.aborted) return;
    }

    if (options.includeTimeIntro) {
      const spokenIntro = `${formatSpokenTime(task.time)}. ${task.title}.`;
      await this.speakText(spokenIntro, Math.min(1.4, rate + 0.05), signal);
      if (signal?.aborted) return;
    }

    // Priority 1: User's own recorded voice blob
    if (task.voiceNoteId) {
      const played = await this.playRecordedNote(task.voiceNoteId, rate, signal);
      if (played || signal?.aborted) return;
    }

    // Priority 2: First-person motivational voice script via Web Speech API
    const spokenBody = options.includeTimeIntro
      ? task.voiceScript
      : `${task.reminderPrompt} ${task.voiceScript}`;
    await this.speakText(spokenBody, rate, signal);
  }

  /** Begin microphone recording and stream live normalized audio volume (0..1) for waveform UI */
  async startRecording(onLevel?: (level: number) => void): Promise<void> {
    this.stopAllPlayback();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Microphone recording is not supported in this browser.');
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
    this.mediaStream = stream;
    this.recordedChunks = [];

    const preferredTypes = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/ogg;codecs=opus',
    ];
    const mimeType =
      typeof MediaRecorder !== 'undefined'
        ? preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) ?? ''
        : '';

    const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    this.mediaRecorder = recorder;

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        this.recordedChunks.push(event.data);
      }
    };

    // Live audio level meter
    if (onLevel) {
      try {
        await this.unlockAudio();
        if (this.audioCtx) {
          const source = this.audioCtx.createMediaStreamSource(stream);
          const analyser = this.audioCtx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          this.analyser = analyser;

          const data = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            if (!this.analyser) return;
            this.analyser.getByteTimeDomainData(data);
            let sumSq = 0;
            for (let i = 0; i < data.length; i++) {
              const v = (data[i] - 128) / 128;
              sumSq += v * v;
            }
            const rms = Math.sqrt(sumSq / data.length);
            onLevel(Math.min(1, rms * 3.8));
            this.levelRafId = window.requestAnimationFrame(tick);
          };
          tick();
        }
      } catch {
        // Waveform meter optional
      }
    }

    recorder.start(120);
  }

  stopRecording(): Promise<{ blob: Blob; mimeType: string }> {
    return new Promise((resolve, reject) => {
      if (this.levelRafId !== null) {
        window.cancelAnimationFrame(this.levelRafId);
        this.levelRafId = null;
      }
      this.analyser = null;

      const recorder = this.mediaRecorder;
      if (!recorder || recorder.state === 'inactive') {
        this.releaseMicStream();
        reject(new Error('No active recording.'));
        return;
      }

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(this.recordedChunks, { type: mimeType });
        this.recordedChunks = [];
        this.mediaRecorder = null;
        this.releaseMicStream();
        resolve({ blob, mimeType });
      };

      recorder.onerror = () => {
        this.releaseMicStream();
        reject(new Error('Recording failed.'));
      };

      recorder.stop();
    });
  }

  cancelRecording(): void {
    if (this.levelRafId !== null) {
      window.cancelAnimationFrame(this.levelRafId);
      this.levelRafId = null;
    }
    this.analyser = null;
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try {
        this.mediaRecorder.stop();
      } catch {
        // ignore
      }
    }
    this.mediaRecorder = null;
    this.recordedChunks = [];
    this.releaseMicStream();
  }

  private releaseMicStream(): void {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }
  }
}

export const audioEngine = new LeadMeAudioEngine();
