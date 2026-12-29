import React, { useState } from 'react';
import { X, Flame, Target, Trophy, Award, CheckCircle2, Sparkles, ShieldCheck } from 'lucide-react';
import { calculateLevel, ALL_BADGES, updateDailyGoalTarget } from '../../utils/gamification';

export default function GamificationModal({
  isOpen,
  onClose,
  gamificationData,
  onUpdateData,
  currentUser
}) {
  const [activeTab, setActiveTab] = useState('streak'); // 'streak' | 'goals' | 'badges'

  if (!isOpen || !gamificationData) return null;

  const { streak, dailyGoal, xp, unlockedBadges = [] } = gamificationData;
  const levelInfo = calculateLevel(xp.totalXp);

  // Generate current week days (Mon-Sun)
  const today = new Date();
  const currentDayIndex = (today.getDay() + 6) % 7; // 0: Mon, 6: Sun
  const weekDayNames = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

  const weekDays = weekDayNames.map((name, idx) => {
    const isToday = idx === currentDayIndex;
    const isPast = idx < currentDayIndex;
    const dayOffset = idx - currentDayIndex;
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + dayOffset);
    const dateStr = targetDate.toISOString().split('T')[0];
    const isCompleted = streak.activityDates?.includes(dateStr);

    return {
      name,
      isToday,
      isCompleted,
      isPast
    };
  });

  const handleSelectGoal = (target) => {
    const updated = updateDailyGoalTarget(target, currentUser?.username);
    if (onUpdateData) onUpdateData(updated);
  };

  const goalProgressPct = Math.min(100, Math.round((dailyGoal.completedToday / dailyGoal.targetSentences) * 100));

  const tabClass = (tab) => `focus-ring flex-1 py-2 px-3 rounded-card text-xs font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
    activeTab === tab ? 'bg-paper-hi text-ink' : 'text-muted hover:text-ink'
  }`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-scrim overflow-y-auto">
      <div className="studio-sheet relative w-full max-w-3xl overflow-hidden flex flex-col my-auto">

        {/* Modal Top Bar */}
        <div className="px-6 sm:px-8 pt-6 pb-4 flex items-center justify-between border-b border-rule">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-card bg-paper-2 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5 text-ink-2" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-medium text-muted">Trung tâm thành tích</span>
                <span className="px-2 py-0.5 rounded-card bg-paper-2 text-ink-2 text-[11px] font-medium tabular-nums">
                  Level {levelInfo.level} ({levelInfo.title})
                </span>
              </div>
              <h2 className="font-display font-normal tracking-tight text-ink text-base sm:text-lg">
                Trung tâm Thói quen & Thành tích
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="focus-ring w-9 h-9 rounded-card bg-paper-2 hover:bg-paper-3 text-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Hero Highlight Strip: Streak, XP & Goals */}
        <div className="px-6 sm:px-8 py-4 mx-6 sm:mx-8 mt-5 rounded-card bg-paper-2 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex items-center justify-center w-12 h-12 bg-paper-hi shrink-0">
              <Flame className="w-6 h-6 text-accent" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display font-normal text-base sm:text-lg text-ink tabular-nums">
                  {streak.currentStreak} Ngày liên tiếp
                </span>
                <span className="inline-flex items-center px-2 py-0.5 bg-paper-hi text-ink-2 text-[11px] font-medium">
                  <ShieldCheck className="w-3 h-3 mr-1 text-ink-2" /> Chuỗi đang cháy
                </span>
              </div>
              <span className="text-xs text-ink-2">
                Học ít nhất 5 câu mỗi ngày để duy trì ngọn lửa phản xạ!
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <div className="pl-4 border-l border-rule flex flex-col items-end">
              <span className="text-[10px] text-muted font-medium">Tổng điểm tích lũy</span>
              <div className="flex items-center gap-1 text-ink">
                <Sparkles className="w-3.5 h-3.5 text-accent" />
                <span className="font-medium text-sm sm:text-base tabular-nums">{xp.totalXp} XP</span>
              </div>
            </div>

            <div className="pl-4 border-l border-rule flex flex-col items-end">
              <span className="text-[10px] text-muted font-medium">Mục tiêu hôm nay</span>
              <div className="flex items-center gap-1 text-ink">
                <Target className="w-3.5 h-3.5 text-ink-2" />
                <span className="font-medium text-sm sm:text-base tabular-nums">{goalProgressPct}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 sm:px-8 mt-6">
          <div className="flex items-center gap-1 p-1 rounded-card bg-paper-2">
            <button type="button" onClick={() => setActiveTab('streak')} className={tabClass('streak')}>
              <Flame className="w-3.5 h-3.5" />
              <span>1. Chuỗi học tập</span>
            </button>

            <button type="button" onClick={() => setActiveTab('goals')} className={tabClass('goals')}>
              <Target className="w-3.5 h-3.5" />
              <span>2. Mục tiêu mỗi ngày</span>
            </button>

            <button type="button" onClick={() => setActiveTab('badges')} className={tabClass('badges')}>
              <Award className="w-3.5 h-3.5" />
              <span>3. Bộ sưu tập huy hiệu</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="px-6 sm:px-8 py-6 overflow-y-auto max-h-[50vh]">

          {/* TAB 1: STREAK CALENDAR */}
          {activeTab === 'streak' && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <h3 className="font-display font-normal text-base text-ink">Lịch hoạt động tuần này</h3>
                  <p className="text-xs text-muted">Mỗi ngày hoàn thành ít nhất 5 câu để đánh dấu tích xanh</p>
                </div>
                <span className="px-3 py-1 rounded-card bg-paper-2 text-xs font-medium text-ink-2 tabular-nums">
                  Kỷ lục: {streak.longestStreak || 1} ngày
                </span>
              </div>

              {/* 7-Day Visual Calendar */}
              <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col items-center justify-between p-3 rounded-card transition-colors ${
                      day.isCompleted
                        ? 'bg-success-bg'
                        : day.isToday
                        ? 'bg-accent-soft'
                        : 'bg-paper-2 opacity-70'
                    }`}
                  >
                    <span className="text-xs font-medium text-ink-2">{day.name}</span>
                    <div className="my-2">
                      {day.isCompleted ? (
                        <CheckCircle2 className="w-6 h-6 text-success" />
                      ) : day.isToday ? (
                        <Flame className="w-6 h-6 text-accent" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border border-dashed border-rule" />
                      )}
                    </div>
                    <span className="text-[10px] font-body text-muted tabular-nums">
                      {day.isCompleted ? 'Hoàn thành' : day.isToday ? 'Hôm nay' : '—'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: DAILY GOALS */}
          {activeTab === 'goals' && (
            <div className="flex flex-col gap-5">
              <div>
                <h3 className="font-display font-normal text-base text-ink">Chọn mục tiêu câu mỗi ngày</h3>
                <p className="text-xs text-muted">Tùy biến nhịp độ học tập phù hợp với quỹ thời gian của bạn</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { target: 5, label: 'Khởi động', desc: '5 câu / ngày (~5 phút)' },
                  { target: 10, label: 'Tiêu chuẩn', desc: '10 câu / ngày (~10 phút)' },
                  { target: 20, label: 'Cường độ cao', desc: '20 câu / ngày (~20 phút)' }
                ].map(({ target, label, desc }) => {
                  const isSelected = dailyGoal.targetSentences === target;
                  return (
                    <button
                      key={target}
                      type="button"
                      onClick={() => handleSelectGoal(target)}
                      className={`focus-ring p-4 rounded-card text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-accent-soft'
                          : 'bg-paper-2 hover:bg-paper-3'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-xs text-ink">{label}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-ink" />}
                      </div>
                      <p className="text-xs text-muted tabular-nums">{desc}</p>
                    </button>
                  );
                })}
              </div>

              {/* Progress bar */}
              <div className="p-4 rounded-card bg-paper-2 flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-ink-2 tabular-nums">Tiến độ hôm nay ({dailyGoal.completedToday} / {dailyGoal.targetSentences} câu)</span>
                  <span className="text-ink font-medium tabular-nums">{goalProgressPct}%</span>
                </div>
                <div className="w-full h-2 rounded-pill bg-paper-3 overflow-hidden">
                  <div
                    style={{ width: `${goalProgressPct}%` }}
                    className="h-full bg-accent rounded-pill transition-colors"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ACHIEVEMENT BADGES */}
          {activeTab === 'badges' && (
            <div className="flex flex-col gap-4">
              <div>
                <h3 className="font-display font-normal text-base text-ink">Bộ sưu tập 8 Huy hiệu Thành tích</h3>
                <p className="text-xs text-muted tabular-nums">Đã mở khóa: {unlockedBadges.length} / {ALL_BADGES.length} huy hiệu</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ALL_BADGES.map((badge) => {
                  const isUnlocked = unlockedBadges.includes(badge.id);
                  return (
                    <div
                      key={badge.id}
                      className={`p-3.5 rounded-card flex items-start gap-3 transition-colors ${
                        isUnlocked ? 'bg-paper-2' : 'bg-paper-2 opacity-60'
                      }`}
                    >
                      <div className="w-10 h-10 shrink-0 bg-paper-hi flex items-center justify-center">
                        <Award className={`w-5 h-5 ${isUnlocked ? 'text-ink' : 'text-muted'}`} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-medium text-xs text-ink truncate">{badge.title}</h4>
                          {isUnlocked && <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />}
                        </div>
                        <p className="text-[11px] text-muted mt-0.5 leading-snug">{badge.description}</p>
                        <span className={`text-[10px] font-medium mt-1 block tabular-nums ${isUnlocked ? 'text-success' : 'text-ink-2'}`}>
                          {isUnlocked ? 'Đã đạt được' : `+${badge.xpReward || 50} XP khi mở khóa`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
