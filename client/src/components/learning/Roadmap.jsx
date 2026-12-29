import { logScore } from '../../utils/coaching';
import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Circle, GraduationCap, Map as MapIcon, PlayCircle, RotateCcw, Sparkles } from 'lucide-react';
import { ALL_CURRICULA } from '../../data/curriculumRegistry.js';
import { ROADMAP_EXERCISES, ROADMAP_LEVELS, SKILL_LABELS } from '../../data/roadmapExercises.js';
import { getUserStorageKey } from '../../utils/userStorage.js';

const STORAGE_BASE = 'roadmap_practice';
const LETTERS = ['A', 'B', 'C', 'D', 'E'];

function readDone(username) {
  if (!username || typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(getUserStorageKey(username, STORAGE_BASE));
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (e) {
    return {};
  }
}

function writeDone(username, done) {
  if (!username || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(getUserStorageKey(username, STORAGE_BASE), JSON.stringify(done));
  } catch (e) {}
}

function isEpisodeDone(entry, episode) {
  if (!entry) return false;
  const total = entry.totalSentences || entry.sentenceCount || episode?.sentenceCount || 0;
  const completed = entry.completedCount || 0;
  if (typeof entry.practiceCount === 'number' && entry.practiceCount > 0) return true;
  return total > 0 && completed >= total;
}

function ProgressBar({ percent }) {
  const safe = Math.max(0, Math.min(100, percent || 0));
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper-2" role="progressbar" aria-valuenow={safe} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-accent transition-all" style={{ width: safe + '%' }} />
    </div>
  );
}

export default function Roadmap({ award, username, history = [], onResume, onBack }) {
  const [activeLevelId, setActiveLevelId] = useState('A1');
  const [doneMap, setDoneMap] = useState(() => readDone(username));
  const [selectedId, setSelectedId] = useState(null);
  const [picked, setPicked] = useState(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setDoneMap(readDone(username));
    setSelectedId(null);
    setPicked(null);
    setChecked(false);
  }, [username]);

  const historyMap = useMemo(() => {
    return (Array.isArray(history) ? history : []).reduce((acc, item) => {
      if (item?.videoId) acc[item.videoId] = item;
      return acc;
    }, {});
  }, [history]);

  const a1Episodes = useMemo(() => {
    const episodes = ALL_CURRICULA?.nicos_weg?.playlist?.episodes || [];
    return episodes
      .filter((ep) => ep?.videoId && ep.category === 'Bài học A1')
      .sort((a, b) => (a.episodeNumber || 0) - (b.episodeNumber || 0));
  }, []);

  const a1DoneCount = useMemo(
    () => a1Episodes.filter((ep) => isEpisodeDone(historyMap[ep.videoId], ep)).length,
    [a1Episodes, historyMap]
  );
  const a1Next = useMemo(
    () => a1Episodes.find((ep) => !isEpisodeDone(historyMap[ep.videoId], ep)) || null,
    [a1Episodes, historyMap]
  );

  const activeLevel = ROADMAP_LEVELS.find((level) => level.id === activeLevelId) || ROADMAP_LEVELS[0];
  const isPractice = activeLevel.mode === 'practice';
  const practiceList = useMemo(
    () => (isPractice ? ROADMAP_EXERCISES[activeLevel.id] || [] : []),
    [isPractice, activeLevel.id]
  );

  const getStats = (level) => {
    if (level.mode === 'video') {
      const total = a1Episodes.length;
      return { total, done: a1DoneCount, percent: total ? Math.round((a1DoneCount / total) * 100) : 0 };
    }
    const list = ROADMAP_EXERCISES[level.id] || [];
    const done = list.filter((ex) => doneMap[ex.id]).length;
    return { total: list.length, done, percent: list.length ? Math.round((done / list.length) * 100) : 0 };
  };

  const practiceDoneCount = practiceList.filter((ex) => doneMap[ex.id]).length;
  const selectedExercise =
    practiceList.find((ex) => ex.id === selectedId) || practiceList.find((ex) => !doneMap[ex.id]) || practiceList[0] || null;
  const nextExercise = practiceList.find((ex) => ex.id !== selectedExercise?.id && !doneMap[ex.id]) || null;

  const resetAnswer = () => {
    setPicked(null);
    setChecked(false);
  };
  const handleSelectLevel = (levelId) => {
    setActiveLevelId(levelId);
    setSelectedId(null);
    resetAnswer();
  };
  const handleSelectExercise = (exerciseId) => {
    setSelectedId(exerciseId);
    resetAnswer();
  };
  const handleResume = (episode) => {
    if (!episode?.videoId || typeof onResume !== 'function') return;
    onResume({ videoId: episode.videoId, language: 'de' });
  };
  const markDone = (exerciseId) => {
    setDoneMap((prev) => {
      if (prev[exerciseId]) return prev;
      const next = { ...prev, [exerciseId]: true };
      writeDone(username, next);
      return next;
    });
  };
  const handleCheck = () => {
    if (picked === null || !selectedExercise) return;
    setSelectedId(selectedExercise.id);
    setChecked(true);
    logScore(username, selectedExercise.skill, picked === selectedExercise.answer ? 100 : 0);
    award?.({ type: 'answer', correct: picked === selectedExercise.answer });
    if (picked === selectedExercise.answer) markDone(selectedExercise.id);
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-1 text-ink">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-rule pb-5">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
            <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Lộ trình học tiếng Đức</span>
          </p>
          <h1 className="font-display text-3xl leading-tight tracking-tight text-ink sm:text-4xl">Con đường từ A1 đến B2</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-2">
            Học A1 theo giáo trình Nicos Weg (DW) và luyện thêm A2, B1, B2 bằng bài tập ngắn. Đây là công cụ luyện tập
            để tự kiểm tra tiến độ, không phải kỳ thi hay chứng nhận trình độ.
          </p>
        </div>
        {onBack && (
          <button type="button" onClick={onBack} className="studio-btn focus-ring inline-flex items-center gap-1.5 text-sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Quay lại</span>
          </button>
        )}
      </header>

      <section aria-label="Chọn cấp độ" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {ROADMAP_LEVELS.map((level) => {
          const stats = getStats(level);
          const active = level.id === activeLevel.id;
          const tone = active ? 'border-accent bg-accent-soft' : 'border-rule bg-paper-hi hover:bg-paper-2';
          return (
            <button key={level.id} type="button" onClick={() => handleSelectLevel(level.id)} aria-pressed={active}
              className={'focus-ring rounded-xl border p-4 text-left transition-colors ' + tone}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display text-2xl leading-none text-ink">{level.title}</span>
                <span className="text-xs font-medium text-ink-2">{stats.percent}%</span>
              </div>
              <p className="mt-2 text-xs leading-snug text-ink-2">{level.subtitle}</p>
              <div className="mt-3"><ProgressBar percent={stats.percent} /></div>
              <p className="mt-2 text-[11px] text-muted">
                {stats.done}/{stats.total} {level.mode === 'video' ? 'bài học' : 'bài luyện tập'}
              </p>
            </button>
          );
        })}
      </section>

      {!isPractice ? (
        <section className="space-y-5 rounded-2xl border border-rule bg-paper-hi p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>A1 · Nicos Weg (DW) · tiếng Đức</span>
              </p>
              <h2 className="font-display text-2xl text-ink">Học theo bài giảng thật</h2>
              <p className="text-sm text-ink-2">
                Tiến độ được tính từ lịch sử học các tập Nicos Weg của bạn ({a1DoneCount}/{a1Episodes.length} bài đã hoàn thành).
              </p>
            </div>
            <span className="rounded-full border border-rule bg-paper-2 px-3 py-1 text-xs font-medium text-ink-2">
              {a1DoneCount}/{a1Episodes.length} bài
            </span>
          </div>

          <div className="rounded-xl border border-rule bg-paper-2 p-4">
            {a1Next ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted">Bài gợi ý tiếp theo</p>
                  <p className="text-base font-semibold text-ink">
                    {a1Next.episodeNumber ? 'Tập ' + a1Next.episodeNumber + ': ' : ''}{a1Next.title}
                  </p>
                  <p className="text-xs text-ink-2">{a1Next.category || 'Bài học A1'}</p>
                </div>
                <button type="button" onClick={() => handleResume(a1Next)} className="studio-btn-primary focus-ring inline-flex items-center gap-2">
                  <PlayCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Học tiếp A1</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-ink">Bạn đã hoàn thành toàn bộ {a1Episodes.length} bài A1.</p>
                  <p className="text-xs text-ink-2">Có thể ôn lại từ tập đầu tiên hoặc chuyển sang luyện A2.</p>
                </div>
                <button type="button" onClick={() => handleResume(a1Episodes[0])} className="studio-btn focus-ring inline-flex items-center gap-2">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Ôn lại từ đầu</span>
                </button>
              </div>
            )}
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-ink">Danh sách bài học A1</h3>
            <div className="grid max-h-80 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {a1Episodes.map((ep) => {
                const done = isEpisodeDone(historyMap[ep.videoId], ep);
                const isNext = a1Next?.videoId === ep.videoId;
                const tone = isNext ? 'border-accent bg-accent-soft text-ink' : 'border-rule bg-paper-hi text-ink-2 hover:bg-paper-2';
                return (
                  <button key={ep.videoId} type="button" onClick={() => handleResume(ep)}
                    className={'focus-ring flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors ' + tone}>
                    <span className="truncate">
                      {ep.episodeNumber ? ep.episodeNumber + '. ' : ''}{ep.title}
                    </span>
                    {done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-label="Đã hoàn thành" />
                      : isNext ? <PlayCircle className="h-4 w-4 shrink-0 text-accent" aria-label="Bài tiếp theo" />
                        : <Circle className="h-4 w-4 shrink-0 text-muted" aria-label="Chưa học" />}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      ) : (
        <section className="space-y-5 rounded-2xl border border-rule bg-paper-hi p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{activeLevel.title} · Bài luyện tập tự biên soạn</span>
              </p>
              <h2 className="font-display text-2xl text-ink">{activeLevel.subtitle}</h2>
              <p className="max-w-2xl text-sm text-ink-2">
                Làm từng bài ngắn về ngữ pháp, từ vựng và đọc hiểu. Trả lời đúng sẽ được lưu vào tiến độ của bạn; có
                thể làm lại bất cứ lúc nào.
              </p>
            </div>
            <span className="rounded-full border border-rule bg-paper-2 px-3 py-1 text-xs font-medium text-ink-2">
              {practiceDoneCount}/{practiceList.length} bài đúng
            </span>
          </div>

          <div className="space-y-2">
            <ProgressBar percent={practiceList.length ? (practiceDoneCount / practiceList.length) * 100 : 0} />
            <div className="flex flex-wrap gap-2">
              {practiceList.map((ex) => {
                const isDone = Boolean(doneMap[ex.id]);
                const isSelected = selectedExercise?.id === ex.id;
                const tone = isSelected ? 'border-accent bg-accent-soft text-ink' : 'border-rule bg-paper-hi text-ink-2 hover:bg-paper-2';
                return (
                  <button key={ex.id} type="button" onClick={() => handleSelectExercise(ex.id)} aria-pressed={isSelected}
                    className={'focus-ring inline-flex max-w-full items-center gap-1.5 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ' + tone}>
                    {isDone ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
                      : <Circle className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />}
                    <span className="truncate">{ex.unit}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedExercise && (
            <article className="space-y-4 rounded-xl border border-rule bg-paper-2 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-ink">{selectedExercise.unit}</h3>
                <span className="rounded-full border border-rule bg-paper-hi px-2.5 py-0.5 text-[11px] font-medium text-ink-2">
                  {SKILL_LABELS[selectedExercise.skill] || 'Luyện tập'}
                </span>
              </div>

              {selectedExercise.passage && (
                <blockquote className="rounded-lg border-l-2 border-accent bg-paper-hi px-4 py-3 text-sm leading-relaxed text-ink-2">
                  {selectedExercise.passage}
                </blockquote>
              )}

              <p className="text-sm font-medium leading-relaxed text-ink">{selectedExercise.prompt}</p>

              <div className="space-y-2" role="group" aria-label="Các phương án trả lời">
                {selectedExercise.options.map((option, index) => {
                  const isPicked = picked === index;
                  const isCorrectOption = checked && index === selectedExercise.answer;
                  const isWrongPick = checked && isPicked && index !== selectedExercise.answer;
                  let tone = 'border-rule bg-paper-hi text-ink hover:bg-paper-2';
                  if (!checked && isPicked) tone = 'border-accent bg-accent-soft text-ink';
                  if (isCorrectOption) tone = 'border-success bg-success-bg text-ink';
                  if (isWrongPick) tone = 'border-error bg-error-bg text-ink';
                  return (
                    <button key={index} type="button" disabled={checked} aria-pressed={isPicked}
                      onClick={() => { if (!checked) setPicked(index); }}
                      className={'focus-ring flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm leading-snug transition-colors disabled:cursor-default ' + tone}>
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-rule bg-paper-hi text-[11px] font-semibold text-ink-2">
                        {LETTERS[index] || index + 1}
                      </span>
                      <span className="flex-1">{option}</span>
                      {isCorrectOption && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>

              {!checked ? (
                <div className="flex flex-wrap items-center gap-3">
                  <button type="button" onClick={handleCheck} disabled={picked === null} className="studio-btn-primary focus-ring inline-flex items-center gap-2">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>Kiểm tra đáp án</span>
                  </button>
                  <span className="text-xs text-muted">Chọn một phương án rồi kiểm tra.</span>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className={'text-sm font-semibold ' + (picked === selectedExercise.answer ? 'text-success' : 'text-error')}>
                    {picked === selectedExercise.answer
                      ? 'Chính xác! Bạn đã ghi nhận bài này vào tiến độ.'
                      : 'Chưa đúng. Đọc giải thích rồi thử lại nhé.'}
                  </p>
                  <div className="rounded-lg border border-rule bg-paper-hi p-3 text-sm leading-relaxed text-ink-2">
                    <span className="font-semibold text-ink">Giải thích: </span>
                    {selectedExercise.explanation}
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button type="button" onClick={resetAnswer} className="studio-btn focus-ring inline-flex items-center gap-2">
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Thử lại</span>
                    </button>
                    {nextExercise && (
                      <button type="button" onClick={() => handleSelectExercise(nextExercise.id)} className="studio-btn-primary focus-ring inline-flex items-center gap-2">
                        <span>Bài chưa làm tiếp theo</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </article>
          )}

          {practiceList.length > 0 && practiceDoneCount === practiceList.length && (
            <p className="inline-flex items-center gap-2 text-sm font-medium text-success">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Bạn đã hoàn thành tất cả bài luyện tập cấp {activeLevel.title}. Có thể chọn cấp độ tiếp theo.</span>
            </p>
          )}
        </section>
      )}
    </div>
  );
}
