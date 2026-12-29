import { GERMAN_NOUN_DICTIONARY } from '../../data/germanNounDictionary';
import { useState } from 'react';
import { getCardState, reviewCard, getCardKey } from '../../utils/flashcards';
import { readCoach, saveCoach } from '../../utils/coaching';
import { Listen, Feedback, useTutor } from './shared';
import { clean } from './practice';

const sample = {
  word: 'Entscheidung',
  language: 'de',
  nounInfo: { article: 'die', plural: 'Entscheidungen', vi: 'quyết định' },
  context: 'Ich muss heute eine Entscheidung treffen.',
};
export default function Context({ username, savedWords, go }) {
  const words = savedWords.filter((w) => w.word && (!w.language || w.language === 'de'));
  const [index, set] = useState(0);
  const [hidden, mask] = useState(false);
  const item = words[index] || words[0] || sample;
  return (
    <>
      {!hidden &&
        (words.length ? (
          <select aria-label="Từ đã lưu" value={index} onChange={(e) => set(+e.target.value)}>
            {words.map((w, i) => (
              <option key={i} value={i}>
                {w.word}
              </option>
            ))}
          </select>
        ) : (
          <p>Thẻ minh họa · Lưu một từ tiếng Đức trong bài học để luyện bằng từ của bạn.</p>
        ))}
      <Entry mask={mask} key={getCardKey(item)} {...{ username, item }} />
      <button onClick={() => go('review')}>Ôn flashcard</button>
    </>
  );
}
function Entry({ username, item, mask }) {
  const { word, context } = item;
  const info = { ...GERMAN_NOUN_DICTIONARY[word.toLowerCase()], ...item.nounInfo };
  const key = 'entry-' + getCardKey(item);
  const [entry, set] = useState(() => readCoach(username, key, null));
  const [test, hide] = useState(false);
  const [answer, type] = useState(''),
    [text, write] = useState(''),
    [grade, mark] = useState(null);
  const ai = useTutor(username);
  const sentence = [entry?.model, context, 'Das Wort „' + word + '“ steht in meinem Notizbuch.'].find(
    (s) => typeof s === 'string' && s.toLowerCase().includes(word.toLowerCase()),
  );

  const due = getCardState(username, item).dueAt;
  return (
    <>
      {!test && (
        <div className="lab-note">
          <h2>
            {info.article || info.gender} {word}
          </h2>
          <p>
            {info?.vi || item.definition} {info?.plural && ' · die ' + info.plural}
          </p>
          {item === sample && <p>entscheiden · eine Entscheidung treffen · gần nghĩa với der Beschluss</p>}
          <Listen text={word} label="Phát âm" />
          {entry && <p className="whitespace-pre-wrap">{entry.feedback}</p>}
          <button
            disabled={ai.busy}
            onClick={async () => {
              const r = await ai.ask('context', { word, context });
              if (r) {
                saveCoach(username, key, r);
                set(r);
                ai.reset();
                mark(null);
                type('');
              }
            }}
          >
            {entry ? 'Cập nhật' : 'Bổ sung'} hồ sơ bằng AI
          </button>
        </div>
      )}
      {test && grade === null && (
        <button
          onClick={() => {
            mask(false);
            hide(false);
          }}
        >
          Quay lại hồ sơ
        </button>
      )}
      {ai.status}
      {!test && (
        <button
          className="primary"
          onClick={() => {
            mask(true);
            hide(true);
            mark(null);
            type('');
          }}
        >
          Luyện điền từ
        </button>
      )}
      {test && (
        <>
          <p lang="de">
            {grade === null
              ? sentence.replaceAll(new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '____')
              : sentence}
          </p>
          <Listen text={sentence} />
          <div className="lab-line">
            <input placeholder="Điền từ" value={answer} onChange={(e) => type(e.target.value)} />
            <button
              disabled={!answer.trim() || grade !== null}
              onClick={() => {
                const ok = clean(answer) === clean(word);
                mark(ok);
                if (item !== sample) reviewCard(username, item, ok ? 'good' : 'again');
              }}
            >
              Kiểm tra
            </button>
          </div>
          {grade !== null && (
            <button
              onClick={() => {
                mask(false);
                hide(false);
              }}
            >
              Xem lại hồ sơ
            </button>
          )}
          {grade !== null && <b>{grade ? 'Chính xác' : 'Thử lại ở lượt ôn tiếp theo'}</b>}
        </>
      )}
      {item !== sample && <p>Ôn tập · {due <= Date.now() ? 'Đến hạn' : new Date(due).toLocaleString('vi-VN')}</p>}
      <textarea
        placeholder="Đặt câu với từ này"
        maxLength={600}
        value={text}
        onChange={(e) => write(e.target.value)}
      />
      <button disabled={!text.trim() || ai.busy} onClick={() => ai.ask('sentence', { word, text })}>
        AI kiểm tra câu
      </button>
      {!test && <Feedback result={ai.result} />}
    </>
  );
}
