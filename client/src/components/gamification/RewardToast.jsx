import React, { useEffect } from 'react';
import { Award } from 'lucide-react';

export default function RewardToast({ reward, onDismiss }) {
  useEffect(() => {
    if (!reward) return;
    const timer = setTimeout(() => {
      onDismiss();
    }, 3800);
    return () => clearTimeout(timer);
  }, [reward, onDismiss]);

  if (!reward) return null;

  return (
    <div role="status" className="pointer-events-none fixed top-20 right-5 ml-5 z-50 studio-sheet border-l-2 border-accent flex items-center gap-3 px-4 py-3 max-w-sm text-xs text-ink">
      <div className="w-9 h-9 rounded-card bg-accent-soft flex items-center justify-center text-ink shrink-0">
        <Award className="w-5 h-5" />
      </div>
      <div>
        <div className="flex items-center gap-1.5 font-medium text-ink">
          <span>{reward.title || 'Phần thưởng học tập!'}</span>
          {reward.xpGained && (
            <span className="px-1.5 py-0.5 rounded-card bg-paper-2 text-ink-2 text-[10px] font-medium tabular-nums">
              +{reward.xpGained} XP
            </span>
          )}
        </div>
        <p className="text-[11px] text-muted mt-0.5 leading-snug">
          {reward.message}
        </p>
      </div>
    </div>
  );
}
