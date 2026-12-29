import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Award, Brain, Check, ChevronRight, Compass, Gamepad2, Lock, Map as MapIcon, Mic, Play, Puzzle, RotateCcw, Sparkles, Star, Trophy, Volume2 } from 'lucide-react';
import { shuffle } from './gameKit';
import Game, { games } from './Game';
import { cities } from './cities';

const PASS = 70;
const PRACTICE = [
  { kind: 'listening', icon: Volume2, hint: 'Nghe và chọn đáp án đúng.' },
  { kind: 'pronunciation', icon: Mic, hint: 'Nói to, rõ và đúng ngữ điệu.' },
  { kind: 'puzzle', icon: Puzzle, hint: 'Sắp xếp các từ thành câu hoàn chỉnh.' },
];
const TOPIC_LABEL = { greetings: 'Chào hỏi', home: 'Nhà cửa', food: 'Ẩm thực', travel: 'Du lịch', work: 'Công việc', final: 'Tổng kết' };
const GAME_META = {
  gender: { icon: Sparkles, hint: 'Chọn đúng mạo từ der, die hoặc das.' },
  builder: { icon: Puzzle, hint: 'Sắp xếp chữ cái thành một từ.' },
  puzzle: { icon: Brain, hint: 'Ghép các mảnh để hoàn thành câu.' },
  listening: { icon: Volume2, hint: 'Nghe và nhận diện từ tiếng Đức đúng.' },
  missing: { icon: Sparkles, hint: 'Điền từ còn thiếu vào chỗ trống.' },
  memory: { icon: Brain, hint: 'Lật thẻ và tìm cặp từ với nghĩa.' },
  pronunciation: { icon: Mic, hint: 'Luyện phát âm rõ từng từ tiếng Đức.' },
  survival: { icon: Trophy, hint: 'Vượt qua chuỗi câu hỏi liên tiếp.' },
};
const ALL_ITEMS = cities.flatMap((city) => city.items);
const MAP_POINTS = [{ x: 15, y: 18 }, { x: 46, y: 12 }, { x: 83, y: 31 }, { x: 66, y: 50 }, { x: 26, y: 67 }, { x: 63, y: 84 }];
const MAP_PATH = 'M15 18 C27 7, 38 7, 46 12 C58 20, 72 20, 83 31 C90 42, 78 45, 66 50 C52 56, 42 58, 26 67 C12 76, 42 89, 63 84';

function gameTitle(kind) {
  const entry = games?.[kind];
  return typeof entry === 'string' ? entry : entry?.title || kind;
}

function rotateOptions(correct, pool, seed) {
  const unique = [...new Set([correct, ...pool.filter((value) => value !== correct)])];
  const options = unique.slice(0, Math.min(4, unique.length));
  const shift = seed % options.length;
  return [...options.slice(shift), ...options.slice(0, shift)];
}

function buildBossQuestions(city) {
  const words = city.items.map((item) => item.word);
  return city.items.map((item, index) => {
    const distractors = words.filter((word) => word !== item.word);
    const base = { answer: item.word, explain: `${item.gender} ${item.word} — ${item.vi}` };
    const seed = item.word.length + index;
    if (index % 3 === 0) return { ...base, label: 'Mạo từ', prompt: `“${item.word}” đi với mạo từ nào?`, options: rotateOptions(item.gender, ['der', 'die', 'das'], seed), answer: item.gender };
    if (index % 3 === 1) return { ...base, label: 'Nghĩa từ', prompt: `Từ tiếng Đức nào có nghĩa là “${item.vi}”?`, options: rotateOptions(item.word, distractors, seed) };
    return { ...base, label: 'Câu ví dụ', prompt: `Điền từ còn thiếu: “${item.sentence.replace(item.word, '_____')}”`, options: rotateOptions(item.word, distractors, seed), explain: `${item.gender} ${item.word} — ${item.vi}. ${item.translation}` };
  });
}

function BossQuiz({ city, onAnswer, onFinish, onExit }) {
  const questions = useMemo(() => buildBossQuestions(city), [city]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const q = questions[index];
  const total = questions.length;
  const answered = picked !== null;
  const ok = answered && picked === q.answer;
  const progress = ((index + (answered ? 1 : 0)) / total) * 100;
  function choose(option) {
    if (answered) return;
    const right = option === q.answer;
    setPicked(option);
    if (right) setCorrectCount((count) => count + 1);
    onAnswer?.(right);
  }
  function goNext() {
    if (!answered) return;
    if (index + 1 >= total) return onFinish({ correct: correctCount, total });
    setIndex(index + 1);
    setPicked(null);
  }
  return (
    <div className="rounded-card overflow-hidden border border-rule bg-paper-hi text-ink">
      <header className="border-b border-rule bg-paper-hi">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <button type="button" onClick={onExit} className="studio-btn focus-ring"><ArrowLeft className="h-4 w-4" /> Thoát</button>
          <div className="flex items-center gap-2 text-sm font-bold text-ink-2"><Trophy className="h-4 w-4 text-accent" /> Boss • {city.name}</div>
          <span className="rounded-full border border-rule bg-paper-2 px-3 py-1 text-xs font-bold text-ink-2">{index + 1}/{total}</span>
        </div>
      </header>
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-4 h-2 overflow-hidden rounded-full bg-rule"><div className="h-full rounded-full bg-accent motion-safe:transition-all" style={{ width: `${progress}%` }} /></div>
        <section className="rounded-card border border-rule bg-paper-2 p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-bold uppercase tracking-widest text-accent">{q.label}</span>
            <span className="text-xs font-semibold text-muted">Thử thách Boss • {city.name}</span>
          </div>
          <h1 className="mt-4 text-xl font-black leading-snug sm:text-2xl">{q.prompt}</h1>
          <div className="mt-5 grid gap-2.5">
            {q.options.map((option) => {
              const correctOption = answered && option === q.answer;
              const wrongChosen = answered && picked === option && !correctOption;
              const tone = correctOption ? 'border-success bg-success text-paper-hi' : wrongChosen ? 'border-error bg-paper-hi text-error' : answered ? 'border-rule bg-paper-hi text-muted' : 'border-rule bg-paper-hi text-ink hover:border-accent hover:bg-accent-soft';
              return (
                <button key={option} type="button" disabled={answered} onClick={() => choose(option)} className={`flex w-full items-center justify-between gap-3 rounded-card border px-4 py-3.5 text-left text-base font-bold focus-ring ${tone}`}>
                  <span>{option}</span>{correctOption ? <Check className="h-5 w-5" /> : wrongChosen ? <span className="text-sm font-black">✕</span> : null}
                </button>
              );
            })}
          </div>
          {answered && (
            <div className={`mt-5 rounded-card border p-4 ${ok ? 'border-success bg-paper-hi' : 'border-error bg-paper-hi'}`}>
              <p className={`text-sm font-black ${ok ? 'text-success' : 'text-error'}`}>{ok ? 'Chính xác!' : `Chưa đúng. Đáp án: ${q.answer}`}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-2">{q.explain}</p>
            </div>
          )}
          <button type="button" disabled={!answered} onClick={goNext} className={`mt-5 w-full justify-center focus-ring ${answered ? 'studio-btn-primary' : 'studio-btn cursor-not-allowed opacity-50'}`}>{index + 1 >= total ? 'Xem kết quả' : 'Câu tiếp theo'} <ChevronRight className="h-4 w-4" /></button>
        </section>
      </div>
    </div>
  );
}

export default function Journey({ profile, award, onBack }) {
  const passedSet = new Set(Array.isArray(profile?.passed) ? profile.passed : []);
  const best = profile?.best || {};
  const [selected, setSelected] = useState(null);
  const [arcadeOpen, setArcadeOpen] = useState(false);
  const [active, setActive] = useState(null);
  const [result, setResult] = useState(null);
  useEffect(() => { window.scrollTo(0, 0); }, [selected, arcadeOpen, active, result]);
  const doneCount = cities.filter((city) => passedSet.has(`${city.name}-boss`)).length;
  const currentIndex = cities.findIndex((city) => !passedSet.has(`${city.name}-boss`));
  const unlocked = (index) => index === 0 || cities.slice(0, index).every((city) => passedSet.has(`${city.name}-boss`));
  const gameEntries = Object.keys(games || {}).map((kind) => [kind, gameTitle(kind)]);
  function launch(mode, kind, cityIndex = null) { setResult(null); setActive({ mode, kind, cityIndex, deck: shuffle(ALL_ITEMS).slice(0, 8) }); }
  function finishRound({ correct, total }) {
    if (!active) return;
    const { mode, cityIndex, kind } = active;
    const percent = total ? Math.round((correct / total) * 100) : 0;
    const id = mode === 'arcade' ? `arcade-${kind}` : mode === 'boss' ? `${cities[cityIndex].name}-boss` : `${cities[cityIndex].name}-${kind}`;
    award?.({ type: 'game', id, correct, total });
    setActive(null);
    setResult({ mode, cityIndex, kind, id, correct, total, percent, passed: percent >= PASS });
  }
  if (active) {
    const { mode, cityIndex, kind } = active;
    const city = cityIndex !== null ? cities[cityIndex] : null;
    if (mode === 'boss' && city) return <BossQuiz key={`boss-${city.name}`} city={city} onAnswer={(ok) => award?.({ type: 'answer', correct: ok })} onFinish={finishRound} onExit={() => setActive(null)} />;
    if (kind) {
      const items = mode === 'arcade' ? active.deck : city.items;
      return <Game key={`${mode}-${city?.name || 'arcade'}-${kind}`} kind={kind} items={items} onAnswer={(ok) => award?.({ type: 'answer', correct: ok })} onFinish={finishRound} onExit={() => setActive(null)} />;
    }
  }
  if (result) {
    const city = result.cityIndex !== null ? cities[result.cityIndex] : null;
    const isArcade = result.mode === 'arcade', isBoss = result.mode === 'boss';
    const effective = new Set(passedSet); if (result.passed) effective.add(result.id);
    const title = isArcade ? gameTitle(result.kind) : isBoss ? `Thử thách Boss • ${city.name}` : `${gameTitle(result.kind)} • ${city.name}`;
    let next = null, nextLabel = '';
    if (result.passed) {
      if (isArcade) { next = { type: 'arcade' }; nextLabel = 'Chơi game khác'; }
      else if (isBoss) { const ni = result.cityIndex + 1; next = ni < cities.length ? { type: 'city', cityIndex: ni } : { type: 'map' }; nextLabel = ni < cities.length ? `Khám phá ${cities[ni].name}` : 'Về bản đồ hành trình'; }
      else {
        const pending = PRACTICE.find((p) => !effective.has(`${city.name}-${p.kind}`));
        if (pending) { next = { type: 'practice', kind: pending.kind }; nextLabel = `Tiếp tục: ${gameTitle(pending.kind)}`; }
        else { next = { type: 'boss' }; nextLabel = 'Vào Thử thách Boss'; }
      }
    }
    function goNext() {
      if (!next) return;
      if (next.type === 'practice') launch('city', next.kind, result.cityIndex);
      else if (next.type === 'boss') launch('boss', undefined, result.cityIndex);
      else { setResult(null); setArcadeOpen(next.type === 'arcade'); setSelected(next.type === 'city' ? next.cityIndex : null); }
    }
    function leaveResult() { setResult(null); setSelected(isArcade ? null : result.cityIndex); setArcadeOpen(isArcade); }
    const retry = () => launch(result.mode, result.kind, result.cityIndex);
    const message = result.passed ? (isArcade ? `Bạn đã hoàn thành ${title}.` : isBoss ? `Bạn đã vượt qua Boss của ${city.name} và nhận dấu hộ chiếu!` : `Bạn đã vượt qua vòng ${gameTitle(result.kind)} tại ${city.name}.`) : 'Cần đạt tối thiểu 70% để vượt qua. Hãy xem lại và thử lại nhé!';
    return (
      <div className="rounded-card overflow-hidden border border-rule bg-paper-hi text-ink">
        <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-4 py-8 sm:px-6">
          <section className="rounded-card border border-rule bg-paper-2 p-6 shadow-sm sm:p-8">
            <button type="button" onClick={leaveResult} className="studio-btn focus-ring" aria-label="Đóng kết quả"><ArrowLeft className="h-4 w-4" /></button>
            <div className="mt-3 flex flex-col items-center text-center">
              <div className={`grid h-20 w-20 place-items-center rounded-full border-2 ${result.passed ? 'border-success bg-success text-paper-hi' : 'border-error bg-paper-hi text-error'}`}>{result.passed ? <Trophy className="h-9 w-9" /> : <RotateCcw className="h-8 w-8" />}</div>
              {result.passed && <div className="mt-3 -rotate-3 rounded border-2 border-success px-3 py-1 text-xs font-black uppercase tracking-widest text-success">Đạt • {result.percent}%</div>}
              <p className="mt-4 text-xs font-bold uppercase tracking-widest text-accent">{isArcade ? 'Kho trò chơi' : city.name}</p>
              <h1 className="mt-1 text-2xl font-black sm:text-3xl">{title}</h1>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{message}</p>
              <div className="mt-5 w-full max-w-md">
                <div className="flex items-end justify-between"><span className="text-sm text-ink-2">Kết quả của bạn</span><span className={`text-2xl font-black ${result.passed ? 'text-success' : 'text-error'}`}>{result.percent}%</span></div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-rule"><div className={`h-full rounded-full ${result.passed ? 'bg-success' : 'bg-error'}`} style={{ width: `${result.percent}%` }} /></div>
                <div className="mt-2 flex justify-between text-xs text-muted"><span>Đúng {result.correct}/{result.total} câu</span><span>Ngưỡng đạt 70%</span></div>
              </div>
              <div className="mt-6 flex w-full max-w-md flex-col gap-2 sm:flex-row">
                {next && <button type="button" onClick={goNext} className="studio-btn-primary focus-ring flex-1 justify-center">{nextLabel} <ChevronRight className="h-4 w-4" /></button>}
                <button type="button" onClick={retry} className={`studio-btn focus-ring flex-1 justify-center ${next ? '' : 'studio-btn-primary'}`}><RotateCcw className="h-4 w-4" /> Thử lại</button>
              </div>
              <button type="button" onClick={leaveResult} className="focus-ring mt-3 rounded-card px-2 py-1 text-sm font-semibold text-ink-2 hover:text-accent">{isArcade ? 'Về kho trò chơi' : 'Về thành phố'}</button>
            </div>
          </section>
        </div>
      </div>
    );
  }
  if (arcadeOpen) {
    return (
      <div className="rounded-card overflow-hidden border border-rule bg-paper-hi text-ink">
        <header className="sticky top-0 z-10 border-b border-rule bg-paper-hi">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
            <button type="button" onClick={() => setArcadeOpen(false)} className="studio-btn focus-ring"><ArrowLeft className="h-4 w-4" /> Bản đồ</button>
            <span className="flex items-center gap-2 text-sm font-semibold text-ink-2"><Gamepad2 className="h-4 w-4 text-accent" /> Sân chơi tự do</span>
            <span className="rounded-full border border-rule px-3 py-1 text-xs font-bold text-ink-2">{gameEntries.length} game</span>
          </div>
        </header>
        <div className="mx-auto max-w-5xl px-4 py-7 sm:px-6">
          <div className="mb-6 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-accent">Không giới hạn</p>
            <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Kho trò chơi</h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-2 sm:text-base">Chọn bất kỳ game nào để luyện tập tự do với từ vựng của cả hành trình. Điểm cao nhất được lưu trong hồ sơ của bạn.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {gameEntries.map(([kind, title]) => {
              const meta = GAME_META[kind] || { icon: Gamepad2, hint: 'Luyện tập tự do.' };
              const Icon = meta.icon, score = Number(best[`arcade-${kind}`] || 0);
              return (
                <button key={kind} type="button" onClick={() => launch('arcade', kind)} className="group flex flex-col items-start rounded-card border border-rule bg-paper-2 p-4 text-left transition hover:border-accent hover:shadow-md focus-ring motion-safe:duration-200">
                  <span className="grid h-11 w-11 place-items-center rounded-card bg-accent-soft text-accent"><Icon className="h-5 w-5" /></span>
                  <span className="mt-4 font-black text-ink">{title}</span>
                  <span className="mt-1 flex-1 text-xs leading-relaxed text-ink-2">{meta.hint}</span>
                  <span className="mt-4 flex w-full items-center justify-between border-t border-rule pt-3 text-xs font-bold text-accent"><span>{score > 0 ? `Tốt nhất ${score}%` : 'Chưa chơi'}</span><span className="flex items-center gap-1">Chơi ngay <Play className="h-3.5 w-3.5" /></span></span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }
  if (selected !== null) {
    const city = cities[selected];
    const cityPassed = passedSet.has(`${city.name}-boss`);
    const practiceDone = PRACTICE.filter((p) => passedSet.has(`${city.name}-${p.kind}`)).length;
    const canBoss = practiceDone === PRACTICE.length || cityPassed;
    const nextIndex = selected + 1;
    return (
      <div className="rounded-card overflow-hidden border border-rule bg-paper-hi text-ink">
        <header className="sticky top-0 z-10 border-b border-rule bg-paper-hi">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
            <button type="button" onClick={() => setSelected(null)} className="studio-btn focus-ring"><ArrowLeft className="h-4 w-4" /> Bản đồ</button>
            <span className="flex items-center gap-2 text-sm font-semibold text-ink-2"><MapIcon className="h-4 w-4 text-accent" /> {selected + 1}/{cities.length}</span>
            <span className="rounded-full border border-rule bg-paper-2 px-3 py-1 text-xs font-bold text-ink-2">{practiceDone + (cityPassed ? 1 : 0)}/4</span>
          </div>
        </header>
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
          <section className="rounded-card border border-rule bg-paper-2 p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-accent px-3 py-1 text-xs font-bold uppercase tracking-widest text-accent">{TOPIC_LABEL[city.topic] || city.topic}</span>
              {cityPassed && <span className="rounded-full bg-success px-3 py-1 text-xs font-bold text-paper-hi">Đã chinh phục</span>}
            </div>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
              <div><h1 className="text-3xl font-black tracking-tight sm:text-4xl">{city.name}</h1><p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-2 sm:text-base">Hoàn thành 3 vòng luyện tập, sau đó vượt qua Thử thách Boss với tối thiểu 70% để đóng dấu thành phố.</p></div>
              <div className="flex items-center gap-3 rounded-card border border-rule bg-paper-hi px-4 py-3"><div className="grid h-11 w-11 place-items-center rounded-full bg-accent-soft text-accent"><Trophy className="h-5 w-5" /></div><div><p className="text-xs text-muted">Tiến độ</p><p className="text-lg font-black">{practiceDone + (cityPassed ? 1 : 0)}/4</p></div></div>
            </div>
            <div className="mt-5 grid grid-cols-4 gap-1.5">{PRACTICE.map((p) => <div key={p.kind} className={`h-2 rounded-full ${passedSet.has(`${city.name}-${p.kind}`) ? 'bg-success' : 'bg-rule'}`} />)}<div className={`h-2 rounded-full ${cityPassed ? 'bg-success' : 'bg-rule'}`} /></div>
          </section>
          <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
            <section>
              <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-black">3 vòng luyện tập</h2><span className="text-xs font-semibold text-muted">{practiceDone}/3 đã đạt</span></div>
              <div className="space-y-3">
                {PRACTICE.map((step, i) => {
                  const Icon = step.icon;
                  const id = `${city.name}-${step.kind}`;
                  const done = passedSet.has(id);
                  const score = Number(best[id] || 0);
                  return (
                    <div key={step.kind} className={`flex flex-col gap-3 rounded-card border bg-paper-2 p-4 sm:flex-row sm:items-center ${done ? 'border-success' : 'border-rule'}`}>
                      <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-card ${done ? 'bg-success text-paper-hi' : 'bg-accent-soft text-accent'}`}>{done ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}</div>
                      <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-ink">{i + 1}. {gameTitle(step.kind)}</h3>{done ? <span className="text-xs font-bold text-success">Đã đạt {score}%</span> : score > 0 && <span className="text-xs font-semibold text-muted">Tốt nhất {score}%</span>}</div><p className="mt-1 text-sm text-ink-2">{step.hint}</p></div>
                      <button type="button" onClick={() => launch('city', step.kind, selected)} className="studio-btn focus-ring justify-center sm:shrink-0"><Play className="h-4 w-4" /> {done ? 'Luyện lại' : 'Bắt đầu'}</button>
                    </div>
                  );
                })}
              </div>
            </section>
            <aside className="space-y-4">
              <section className={`rounded-card border bg-paper-2 p-5 ${canBoss ? 'border-accent' : 'border-rule'}`}>
                <div className="flex items-start gap-3">
                  <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-card ${canBoss ? 'bg-accent text-paper-hi' : 'bg-rule text-muted'}`}>{canBoss ? <Trophy className="h-5 w-5" /> : <Lock className="h-5 w-5" />}</div>
                  <div><p className="text-xs font-bold uppercase tracking-widest text-accent">Thử thách Boss</p><h2 className="mt-0.5 text-lg font-black">{canBoss ? 'Sẵn sàng!' : 'Đang khóa'}</h2></div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">{canBoss ? 'Câu hỏi tổng hợp về mạo từ, nghĩa từ và câu ví dụ. Đạt từ 70% để nhận dấu hộ chiếu.' : `Hoàn thành đủ 3 vòng luyện tập để mở khóa. Bạn còn ${3 - practiceDone} vòng.`}</p>
                {Number(best[`${city.name}-boss`] || 0) > 0 && <p className="mt-2 text-xs font-semibold text-muted">Tốt nhất: {best[`${city.name}-boss`]}%</p>}
                <button type="button" disabled={!canBoss} onClick={() => launch('boss', undefined, selected)} className={`mt-4 w-full justify-center focus-ring ${canBoss ? 'studio-btn-primary' : 'studio-btn cursor-not-allowed opacity-50'}`}>{cityPassed ? <RotateCcw className="h-4 w-4" /> : <Trophy className="h-4 w-4" />} {cityPassed ? 'Thử lại Boss' : 'Thách đấu Boss'}</button>
              </section>
              {cityPassed && <div className="flex items-center gap-3 rounded-card border-2 border-success bg-paper-2 p-4"><div className="grid h-11 w-11 place-items-center rounded-full bg-success text-paper-hi"><Check className="h-5 w-5" /></div><div><p className="text-xs font-bold uppercase tracking-widest text-success">Đã đóng dấu</p><p className="font-black text-ink">{city.name}</p></div></div>}
              {cityPassed && nextIndex < cities.length && <button type="button" onClick={() => setSelected(nextIndex)} className="studio-btn-primary focus-ring w-full justify-center">{cities[nextIndex].name} <ChevronRight className="h-4 w-4" /></button>}
            </aside>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="rounded-card overflow-hidden border border-rule bg-paper-hi text-ink">
      <style>{`
        @keyframes journeyDash { to { stroke-dashoffset: -36; } }
        .journey-path { animation: journeyDash 2.4s linear 2; }
        @media (prefers-reduced-motion: reduce) { .journey-path { animation: none; } }
      `}</style>
      <header className="relative border-b border-rule bg-paper-hi">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <button type="button" onClick={onBack} className="studio-btn focus-ring"><ArrowLeft className="h-4 w-4" /> Quay lại</button>
          <span className="hidden items-center gap-2 text-sm font-semibold text-ink-2 sm:flex"><MapIcon className="h-4 w-4 text-accent" /> Bản đồ hành trình</span>
          <span className="flex items-center gap-2 rounded-full border border-rule bg-paper-2 px-3 py-1.5 text-sm font-bold text-ink"><Trophy className="h-4 w-4 text-accent" /> {doneCount}/{cities.length} dấu</span>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <section className="mb-6 grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-accent bg-accent-soft px-3 py-1 text-xs font-bold uppercase tracking-widest text-accent"><Sparkles className="h-3.5 w-3.5" /> Hành trình 6 thành phố</div>
            <h1 className="mt-3 text-3xl font-black leading-tight tracking-tight sm:text-4xl">Lên đường khám phá nước Đức</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-2 sm:text-base">Mỗi thành phố mở ra một chủ đề từ vựng. Hoàn thành 3 vòng luyện tập và vượt qua Thử thách Boss để đóng dấu hộ chiếu và mở thành phố tiếp theo.</p>
          </div>
          <button type="button" onClick={() => setArcadeOpen(true)} className="studio-btn-primary focus-ring w-full justify-center md:w-auto"><Gamepad2 className="h-4 w-4" /> Kho trò chơi <span className="rounded-full bg-paper-hi px-2 py-0.5 text-xs font-black text-accent">{gameEntries.length}</span></button>
        </section>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="rounded-card border border-rule bg-paper-2 p-3 shadow-sm sm:p-5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
              <div><h2 className="font-black text-ink">Bản đồ lộ trình</h2><p className="text-xs text-muted">Chạm vào thành phố đã mở khóa để bắt đầu.</p></div>
              <div className="flex items-center gap-3 text-[11px] font-semibold text-ink-2"><span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-success" /> Đã qua</span><span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-accent" /> Hiện tại</span><span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full border border-rule bg-paper-2" /> Khóa</span></div>
            </div>
            <div className="relative h-[470px] overflow-hidden rounded-card border border-rule bg-paper-hi sm:h-[520px]">
              <Compass className="pointer-events-none absolute -bottom-12 -right-12 h-56 w-56 text-rule sm:h-72 sm:w-72" aria-hidden="true" />
              <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={MAP_PATH} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2.2 2.8" vectorEffect="non-scaling-stroke" className="journey-path text-accent" strokeOpacity="0.45" /></svg>
              {cities.map((city, index) => {
                const open = unlocked(index);
                const done = passedSet.has(`${city.name}-boss`);
                const current = index === currentIndex && open;
                const point = MAP_POINTS[index];
                return (
                  <button key={city.name} type="button" disabled={!open} onClick={() => setSelected(index)} style={{ left: `${point.x}%`, top: `${point.y}%` }} aria-label={open ? `Khám phá ${city.name}` : `${city.name} chưa mở khóa`} className={`group absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-card focus-ring ${open ? 'cursor-pointer' : 'cursor-not-allowed'}`}>
                    <span className={`relative grid h-14 w-14 place-items-center rounded-full border-2 shadow-sm motion-safe:transition-transform sm:h-16 sm:w-16 ${done ? 'border-success bg-success text-paper-hi' : current ? 'border-accent bg-accent-soft text-accent shadow-sheet' : open ? 'border-accent bg-paper-hi text-accent group-hover:scale-105' : 'border-rule bg-paper-2 text-muted'}`}>{done ? <Check className="h-6 w-6" /> : !open ? <Lock className="h-5 w-5" /> : <span className="text-lg font-black">{index + 1}</span>}</span>
                    <span className={`mt-1.5 max-w-[92px] rounded-full border px-2 py-0.5 text-center text-[11px] font-bold leading-tight shadow-sm sm:text-xs ${done ? 'border-success bg-paper-hi text-success' : current ? 'border-accent bg-accent-soft text-accent' : open ? 'border-rule bg-paper-hi text-ink' : 'border-rule bg-paper-2 text-muted'}`}>{city.name}</span>
                    {done && <span className="absolute -right-5 -top-3 -rotate-12 rounded border-2 border-success bg-paper-hi px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wider text-success shadow-sm">Đã qua</span>}
                  </button>
                );
              })}
            </div>
          </section>
          <aside className="space-y-4">
            <section className="rounded-card border border-rule bg-paper-2 p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2"><div className="grid h-9 w-9 place-items-center rounded-card bg-accent-soft text-accent"><Award className="h-5 w-5" /></div><div><p className="text-sm font-black">Hộ chiếu</p><p className="text-xs text-muted">{doneCount}/{cities.length} dấu thành phố</p></div></div>
                <span className="text-2xl font-black text-accent">{doneCount}</span>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-rule"><div className="h-full rounded-full bg-accent" style={{ width: `${(doneCount / cities.length) * 100}%` }} /></div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {cities.map((city, index) => passedSet.has(`${city.name}-boss`) ? (
                  <div key={city.name} className={`rounded-card border-2 border-success bg-paper-hi px-2.5 py-2 shadow-sm ${index % 2 ? 'rotate-1' : '-rotate-1'}`}><p className="text-[9px] font-black uppercase tracking-widest text-success">Đã đóng dấu</p><p className="truncate text-sm font-black text-success">{city.name}</p></div>
                ) : (
                  <div key={city.name} className="flex items-center gap-1.5 rounded-card border border-dashed border-rule bg-paper-hi px-2.5 py-2 text-muted"><Lock className="h-3.5 w-3.5 shrink-0" /><span className="truncate text-xs font-semibold">{city.name}</span></div>
                ))}
              </div>
            </section>
            <section className="rounded-card border border-rule bg-paper-2 p-5">
              <h3 className="flex items-center gap-2 text-sm font-black"><Star className="h-4 w-4 text-accent" /> Cách nhận dấu</h3>
              <ol className="mt-3 space-y-2.5 text-sm text-ink-2">
                <li className="flex gap-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-soft text-[11px] font-black text-accent">1</span>Đạt 3 vòng: nghe, phát âm, ghép câu.</li>
                <li className="flex gap-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-soft text-[11px] font-black text-accent">2</span>Vượt qua Thử thách Boss từ 70%.</li>
                <li className="flex gap-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-soft text-[11px] font-black text-accent">3</span>Nhận dấu và mở thành phố kế tiếp.</li>
              </ol>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
