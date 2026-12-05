import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarPlus,
  Coffee,
  Play,
  Plus,
  Sparkles,
  Square,
  Timer,
  Volume2,
  X,
} from 'lucide-react';
import type { DopamineItem, DopamineTier } from '../types/leadme';
import { audioEngine } from '../services/audioEngine';
import { formatDurationSeconds } from '../utils/time';

interface DopamineMenuViewProps {
  items: DopamineItem[];
  sparkBalance: number;
  userName: string;
  onEnjoyItem: (item: DopamineItem) => void;
  onAddItem: (item: DopamineItem) => void;
  onScheduleItemToday: (item: DopamineItem) => void;
}

const TIER_META: Record<
  DopamineTier,
  { title: string; subtitle: string; badge: string }
> = {
  appetizer: {
    title: 'Appetizers',
    subtitle: '2–5 minute gentle boosts to shake off friction',
    badge: 'Quick Lift',
  },
  main: {
    title: 'Mains',
    subtitle: '15–30 minute deeply nourishing recharge rituals',
    badge: 'Deep Recharge',
  },
  side: {
    title: 'Sides',
    subtitle: 'Cozy pairings to make tedious tasks feel effortless',
    badge: 'Task Pairing',
  },
  treat: {
    title: 'Guilt-Free Treats',
    subtitle: 'Celebratory rewards after keeping your promises',
    badge: 'Celebration',
  },
};

export const DopamineMenuView: React.FC<DopamineMenuViewProps> = ({
  items,
  sparkBalance,
  userName,
  onEnjoyItem,
  onAddItem,
  onScheduleItemToday,
}) => {
  const [activeBreak, setActiveBreak] = useState<DopamineItem | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTier, setNewTier] = useState<DopamineTier>('appetizer');
  const [newDuration, setNewDuration] = useState(5);
  const [newSparkCost, setNewSparkCost] = useState(10);
  const [newEmoji, setNewEmoji] = useState('🌸');

  useEffect(() => {
    if (!isTimerRunning || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setIsTimerRunning(false);
          audioEngine.playGentleChime('complete');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isTimerRunning, secondsLeft]);

  const handleStartBreak = async (item: DopamineItem) => {
    onEnjoyItem(item);
    setActiveBreak(item);
    setSecondsLeft(item.durationMinutes * 60);
    setIsTimerRunning(true);
    await audioEngine.playGentleChime('reminder');
    await audioEngine.speakText(item.voiceEncouragement, 1.0);
  };

  const handleCreateItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item: DopamineItem = {
      id: `dop-${Date.now()}`,
      title: newTitle.trim(),
      description:
        newDesc.trim() || 'A mindful, feel-good break chosen intentionally by you.',
      tier: newTier,
      durationMinutes: Math.max(1, Number(newDuration) || 5),
      sparkCost: Math.max(0, Number(newSparkCost) || 10),
      voiceEncouragement: `I earned this warm pause. Enjoying ${newTitle.trim()} refills my energy with zero guilt.`,
      emoji: newEmoji.trim() || '🌸',
      timesEnjoyed: 0,
    };
    onAddItem(item);
    setNewTitle('');
    setNewDesc('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Spark Balance Card */}
      <section className="glass-card rounded-[30px] p-5 sm:p-7 relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-16 -right-12 w-56 h-56 rounded-full bg-[#F7E6EA]/85 blur-3xl"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#9E6C7D]">
              Reward-Linked Dopamine Menu
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E2742]">
              Healthy joy, zero guilt
            </h1>
            <p className="text-sm text-[#39466A]/85 max-w-xl leading-relaxed">
              Every completed step earns gentle sparks to celebrate with intentional breaks,{' '}
              {userName}. Need a lift even before earning sparks? Self-care is always open to you.
            </p>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
            <div className="rounded-3xl bg-[#1E2742] text-[#FAF6F2] px-5 py-3 text-center shadow-lg">
              <div className="flex items-center justify-center gap-1.5 text-[#DFB5C1] text-[10px] uppercase tracking-widest font-semibold">
                <Sparkles className="w-3.5 h-3.5" /> Earned Sparks
              </div>
              <p className="font-display text-3xl font-semibold leading-tight mt-0.5">
                {sparkBalance}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#DFB5C1] hover:bg-[#FCF4F6] px-4 py-2 text-xs font-semibold text-[#683F4E] transition"
            >
              <Plus className="w-3.5 h-3.5" /> Add Menu Item
            </button>
          </div>
        </div>

        {/* Inline Add Item Drawer */}
        <AnimatePresence>
          {showAddForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleCreateItem}
              className="relative z-10 mt-5 pt-5 border-t border-[#9E6C7D]/15 grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-hidden"
            >
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Break idea (e.g., Stretch by the balcony)"
                className="rounded-2xl bg-white border border-[#E6D8CC] px-3.5 py-2.5 text-xs text-[#1E2742] focus:outline-none focus:border-[#9E6C7D]"
              />
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={newTier}
                  onChange={(e) => setNewTier(e.target.value as DopamineTier)}
                  className="col-span-2 rounded-2xl bg-white border border-[#E6D8CC] px-3 py-2.5 text-xs text-[#1E2742]"
                >
                  <option value="appetizer">Appetizer</option>
                  <option value="main">Main</option>
                  <option value="side">Side</option>
                  <option value="treat">Treat</option>
                </select>
                <input
                  type="text"
                  value={newEmoji}
                  onChange={(e) => setNewEmoji(e.target.value)}
                  maxLength={2}
                  aria-label="Emoji"
                  className="rounded-2xl bg-white border border-[#E6D8CC] px-3 py-2.5 text-center text-sm"
                />
              </div>
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Short soothing description..."
                className="rounded-2xl bg-white border border-[#E6D8CC] px-3.5 py-2.5 text-xs text-[#1E2742]"
              />
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={newDuration}
                  onChange={(e) => setNewDuration(Number(e.target.value))}
                  className="w-20 rounded-2xl bg-white border border-[#E6D8CC] px-3 py-2.5 text-xs text-[#1E2742]"
                  title="Minutes"
                />
                <span className="text-[11px] text-[#825364]">min</span>
                <input
                  type="number"
                  min={0}
                  max={60}
                  step={5}
                  value={newSparkCost}
                  onChange={(e) => setNewSparkCost(Number(e.target.value))}
                  className="w-20 rounded-2xl bg-white border border-[#E6D8CC] px-3 py-2.5 text-xs text-[#1E2742]"
                  title="Suggested sparks"
                />
                <span className="text-[11px] text-[#825364]">sparks</span>
                <button
                  type="submit"
                  className="ml-auto rounded-full bg-[#1E2742] text-[#FAF6F2] px-4 py-2 text-xs font-semibold"
                >
                  Save
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </section>

      {/* Active Guilt-Free Break Timer Banner */}
      <AnimatePresence>
        {activeBreak && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-[26px] bg-[#1E2742] text-[#FAF6F2] p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl"
          >
            <div className="flex items-center gap-3.5">
              <span className="text-3xl">{activeBreak.emoji}</span>
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#DFB5C1] font-semibold">
                  Guilt-Free Break In Progress
                </p>
                <h3 className="font-display text-2xl font-semibold">{activeBreak.title}</h3>
                <p className="text-xs italic text-[#EED4DB]/85">
                  &ldquo;{activeBreak.voiceEncouragement}&rdquo;
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 font-mono text-lg font-semibold">
                <Timer className="w-4 h-4 text-[#DFB5C1]" />
                {formatDurationSeconds(secondsLeft)}
              </div>
              <button
                type="button"
                onClick={() => setIsTimerRunning((v) => !v)}
                className="w-10 h-10 rounded-full bg-[#FAF6F2] text-[#1E2742] flex items-center justify-center"
                aria-label={isTimerRunning ? 'Pause timer' : 'Resume timer'}
              >
                {isTimerRunning ? (
                  <Square className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveBreak(null);
                  setIsTimerRunning(false);
                  audioEngine.stopAllPlayback();
                }}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
                aria-label="Close break timer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Categorized Menu Tiers */}
      {(['appetizer', 'main', 'side', 'treat'] as DopamineTier[]).map((tier) => {
        const tierItems = items.filter((i) => i.tier === tier);
        if (tierItems.length === 0) return null;
        const meta = TIER_META[tier];

        return (
          <section key={tier} className="space-y-3">
            <div className="flex items-baseline justify-between px-1">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1E2742]">
                  {meta.title}
                </h2>
                <p className="text-xs text-[#825364]">{meta.subtitle}</p>
              </div>
              <span className="text-[11px] font-semibold text-[#9E6C7D] uppercase tracking-wider">
                {meta.badge}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tierItems.map((item) => {
                const canRedeemWithSparks = sparkBalance >= item.sparkCost;

                return (
                  <div
                    key={item.id}
                    className="glass-card rounded-[24px] p-4 sm:p-5 flex flex-col justify-between gap-3.5"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="w-10 h-10 rounded-2xl bg-[#FCF4F6] border border-[#EED4DB] flex items-center justify-center text-xl">
                            {item.emoji}
                          </span>
                          <div>
                            <h3 className="text-sm font-semibold text-[#1E2742]">
                              {item.title}
                            </h3>
                            <p className="text-[11px] text-[#825364]">
                              {item.durationMinutes} min · Enjoyed {item.timesEnjoyed}x
                            </p>
                          </div>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shrink-0 ${
                            canRedeemWithSparks
                              ? 'bg-[#EAF2EC] text-[#3E6650]'
                              : 'bg-[#F7E6EA] text-[#825364]'
                          }`}
                        >
                          <Sparkles className="w-3 h-3" />
                          {item.sparkCost} sparks
                        </span>
                      </div>

                      <p className="text-xs text-[#39466A]/85 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleStartBreak(item)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1E2742] hover:bg-[#293452] text-[#FAF6F2] px-4 py-2 text-xs font-semibold transition"
                      >
                        <Coffee className="w-3.5 h-3.5 text-[#DFB5C1]" />
                        {canRedeemWithSparks ? 'Redeem & Start Break' : 'Take Gentle Pause'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onScheduleItemToday(item)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E6D8CC] hover:bg-[#FCF4F6] px-3.5 py-2 text-xs font-semibold text-[#683F4E] transition"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" /> Add to Timeline
                      </button>

                      <button
                        type="button"
                        onClick={() => audioEngine.speakText(item.voiceEncouragement, 1.0)}
                        title="Hear voice encouragement"
                        className="ml-auto w-8 h-8 rounded-full bg-[#FCF4F6] text-[#825364] hover:bg-[#F7E6EA] flex items-center justify-center transition"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
};
