import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Check, Feather, Sparkles, Volume2, X } from 'lucide-react';
import type { AppLanguage } from '../types/leadme';
import { getTranslations } from '../i18n/translations';

export interface ToastNotice {
  id: string;
  variant: 'celebrate' | 'gentle' | 'reminder';
  title: string;
  message: string;
  sparksDelta?: number;
  actionLabel?: string;
  onAction?: () => void;
}

interface ReinforcementToastProps {
  notice: ToastNotice | null;
  language: AppLanguage;
  onDismiss: () => void;
}

export const ReinforcementToast: React.FC<ReinforcementToastProps> = ({
  notice,
  language,
  onDismiss,
}) => {
  const t = getTranslations(language);
  return (
    <AnimatePresence>
      {notice && (
        <motion.div
          key={notice.id}
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          className="fixed bottom-24 lg:bottom-6 right-4 left-4 sm:left-auto sm:w-[410px] z-40"
        >
          <div
            className={`rounded-[24px] p-4 shadow-2xl border backdrop-blur-xl flex items-start gap-3 ${
              notice.variant === 'reminder'
                ? 'bg-[#1E2742]/95 text-[#FAF6F2] border-[#C28B9A]/40'
                : notice.variant === 'celebrate'
                  ? 'bg-[#FDFBF9]/95 text-[#1E2742] border-[#DFB5C1]'
                  : 'bg-[#FCF4F6]/95 text-[#1E2742] border-[#EED4DB]'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                notice.variant === 'reminder'
                  ? 'bg-[#C28B9A]/25 text-[#DFB5C1]'
                  : notice.variant === 'celebrate'
                    ? 'bg-[#EAF2EC] text-[#3E6650]'
                    : 'bg-[#F7E6EA] text-[#825364]'
              }`}
            >
              {notice.variant === 'reminder' ? (
                <Bell className="w-4 h-4" />
              ) : notice.variant === 'celebrate' ? (
                <Check className="w-4 h-4 stroke-[2.5]" />
              ) : (
                <Feather className="w-4 h-4" />
              )}
            </div>

            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold tracking-wide">{notice.title}</p>
                {notice.sparksDelta && notice.sparksDelta > 0 && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-[#F7E6EA] text-[#683F4E] px-2 py-0.5 text-[10px] font-bold">
                    <Sparkles className="w-2.5 h-2.5" />+{notice.sparksDelta} {t.common.sparksUnit}
                  </span>
                )}
              </div>
              <p
                className={`text-xs leading-relaxed ${
                  notice.variant === 'reminder' ? 'text-[#EED4DB]' : 'text-[#39466A]'
                }`}
              >
                {notice.message}
              </p>

              {notice.actionLabel && notice.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    notice.onAction?.();
                    onDismiss();
                  }}
                  className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    notice.variant === 'reminder'
                      ? 'bg-[#FAF6F2] text-[#1E2742] hover:bg-[#F7E6EA]'
                      : 'bg-[#1E2742] text-[#FAF6F2] hover:bg-[#293452]'
                  }`}
                >
                  <Volume2 className="w-3 h-3" />
                  {notice.actionLabel}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onDismiss}
              aria-label={t.toast.dismissAria}
              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition ${
                notice.variant === 'reminder'
                  ? 'hover:bg-white/10 text-[#DFB5C1]'
                  : 'hover:bg-[#F7E6EA] text-[#825364]'
              }`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
