import BuilderGame from './BuilderGame';
import GenderGame from './GenderGame';
import ListeningGame from './ListeningGame';
import MemoryGame from './MemoryGame';
import MissingGame from './MissingGame';
import PronunciationGame from './PronunciationGame';
import PuzzleGame from './PuzzleGame';
import SurvivalGame from './SurvivalGame';
import { secondaryButton } from './gameKit';

export const games = {
  gender: 'Der Die Das Rush',
  builder: 'Ghép chữ',
  puzzle: 'Xếp câu',
  listening: 'Nghe nhanh',
  missing: 'Điền từ',
  memory: 'Ghép cặp',
  pronunciation: 'Thử thách phát âm',
  survival: 'Sinh tồn',
};

const COMPONENTS = {
  gender: GenderGame,
  builder: BuilderGame,
  puzzle: PuzzleGame,
  listening: ListeningGame,
  missing: MissingGame,
  memory: MemoryGame,
  pronunciation: PronunciationGame,
  survival: SurvivalGame,
};

export default function Game({ kind, items = [], onAnswer, onFinish, onExit }) {
  const list = Array.isArray(items) ? items : [];
  const Component = COMPONENTS[kind];

  if (!Component || list.length === 0) {
    return (
      <section className="rounded-card border border-rule bg-paper-hi p-5 text-ink" aria-label="Trò chơi không khả dụng">
        <h2 className="text-lg font-bold text-ink">Không thể bắt đầu trò chơi</h2>
        <p className="mt-1 text-sm text-ink-2">
          Loại trò chơi “{String(kind)}” không hợp lệ hoặc chưa có dữ liệu câu hỏi.
        </p>
        {onExit && (
          <button type="button" onClick={onExit} className={`${secondaryButton} mt-4`}>
            Quay lại
          </button>
        )}
      </section>
    );
  }

  return <Component key={kind} items={list} onAnswer={onAnswer} onFinish={onFinish} onExit={onExit} />;
}
