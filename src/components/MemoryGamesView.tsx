import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CheckCircle2, Clock3, Flame, Layers3, RotateCcw, Sparkles, Trophy, Zap } from 'lucide-react';
import { GameScore, LessonData, SubjectId } from '../types';
import { SUBJECTS } from '../data/subjects';
import { VoiceButton } from './VoiceButton';
import { ParentAnswerGate, useParentMode } from '../lib/parentMode';

interface MemoryGamesViewProps {
  lessons: LessonData[];
  gameScores: Record<string, GameScore>;
  voiceSpeed: number;
  onSaveGameScore: (gameId: string, score: number) => void;
  onToast: (msg: string) => void;
}

type GameMode = 'match' | 'flashcards' | 'quiz' | 'rush';
type SubjectFilter = 'all' | SubjectId;

interface VocabCard {
  id: string;
  term: string;
  meaning: string;
  example: string;
  subjectId: SubjectId;
  lessonTitle: string;
}

interface MatchTile {
  id: string;
  pairId: string;
  label: string;
  kind: 'term' | 'meaning';
}

interface QuizItem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanationSi: string;
  lessonTitle: string;
  subjectId: SubjectId;
}

interface RushQuestion {
  term: string;
  correct: string;
  options: string[];
}

const shuffle = <T,>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const makeMatchDeck = (pool: VocabCard[]): MatchTile[] => {
  const picked = shuffle(pool).slice(0, 6);
  return shuffle(picked.flatMap((v) => [
    { id: `${v.id}-term`, pairId: v.id, label: v.term, kind: 'term' as const },
    { id: `${v.id}-meaning`, pairId: v.id, label: v.meaning, kind: 'meaning' as const },
  ]));
};

export const MemoryGamesView: React.FC<MemoryGamesViewProps> = ({
  lessons,
  gameScores,
  voiceSpeed,
  onSaveGameScore,
  onToast,
}) => {
  const [mode, setMode] = useState<GameMode>('quiz');
  const { parentUnlocked } = useParentMode();
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('all');
  const scoreScope = subjectFilter === 'all' ? 'all' : subjectFilter;
  const scoreKey = (gameId: string) => `${gameId}-${scoreScope}`;

  const filteredLessons = useMemo(
    () => subjectFilter === 'all' ? lessons : lessons.filter((lesson) => lesson.subjectId === subjectFilter),
    [lessons, subjectFilter]
  );

  const vocabPool = useMemo<VocabCard[]>(
    () => filteredLessons.flatMap((lesson) =>
      lesson.vocabulary
        .filter((item) => item.word.trim() && item.meaningSi.trim())
        .map((item, index) => ({
          id: `${lesson.id}-vocab-${index}`,
          term: item.word,
          meaning: item.meaningSi,
          example: item.example,
          subjectId: lesson.subjectId,
          lessonTitle: lesson.title,
        }))
    ),
    [filteredLessons]
  );

  const quizPool = useMemo<QuizItem[]>(
    () => filteredLessons.flatMap((lesson) =>
      lesson.mcqs
        .filter((item) => item.question.trim() && item.options.length >= 2 && item.correctIndex >= 0 && item.correctIndex < item.options.length)
        .map((item, index) => ({
          id: item.id || `${lesson.id}-quiz-${index}`,
          question: item.question,
          options: item.options,
          correctIndex: item.correctIndex,
          explanationSi: item.explanationSi,
          lessonTitle: lesson.title,
          subjectId: lesson.subjectId,
        }))
    ),
    [filteredLessons]
  );

  const [tiles, setTiles] = useState<MatchTile[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [matchMoves, setMatchMoves] = useState(0);
  const matchScoreSaved = useRef(false);

  const resetMatch = () => {
    setTiles(makeMatchDeck(vocabPool));
    setSelectedIds([]);
    setMatchedPairIds([]);
    setMatchMoves(0);
    matchScoreSaved.current = false;
  };

  useEffect(() => {
    resetMatch();
    setCardIdx(0);
    setMasteredIds([]);
    setCardRevealed(false);
    setQuizDeck(shuffle(quizPool));
    setQuizIndex(0);
    setQuizScore(0);
    setQuizChoice(null);
    setQuizFinished(false);
    setRushActive(false);
    setRushTime(45);
    setRushScore(0);
  // Reset every game when the player changes the subject filter.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectFilter, vocabPool, quizPool]);

  useEffect(() => {
    if (selectedIds.length !== 2) return;
    const first = tiles.find((tile) => tile.id === selectedIds[0]);
    const second = tiles.find((tile) => tile.id === selectedIds[1]);
    if (!first || !second) {
      setSelectedIds([]);
      return;
    }
    if (first.pairId === second.pairId && first.kind !== second.kind) {
      const nextMatched = [...matchedPairIds, first.pairId];
      setMatchedPairIds(nextMatched);
      setSelectedIds([]);
      if (nextMatched.length === tiles.length / 2 && !matchScoreSaved.current) {
        matchScoreSaved.current = true;
        const score = Math.max(20, 140 - matchMoves * 8);
        onSaveGameScore(scoreKey('match-pairs'), score);
        onToast(`Round complete! ${matchMoves} moves · ${score} points`);
      }
      return;
    }
    const timer = window.setTimeout(() => setSelectedIds([]), 750);
    return () => window.clearTimeout(timer);
  }, [selectedIds, tiles, matchedPairIds, matchMoves, onSaveGameScore, onToast]);

  const [cardIdx, setCardIdx] = useState(0);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [cardRevealed, setCardRevealed] = useState(false);
  const currentCard = vocabPool.length ? vocabPool[cardIdx % vocabPool.length] : null;

  const markCardMastered = () => {
    if (!currentCard) return;
    const alreadyMastered = masteredIds.includes(currentCard.id);
    const nextMastered = alreadyMastered ? masteredIds : [...masteredIds, currentCard.id];
    setMasteredIds(nextMastered);
    onSaveGameScore(scoreKey('flashcards'), nextMastered.length);
    setCardRevealed(false);
    setCardIdx((index) => (index + 1) % vocabPool.length);
  };

  const [quizDeck, setQuizDeck] = useState<QuizItem[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [quizFinished, setQuizFinished] = useState(false);
  const currentQuiz = quizDeck[quizIndex];

  const chooseQuizAnswer = (index: number) => {
    if (quizChoice !== null || !currentQuiz) return;
    setQuizChoice(index);
    if (index === currentQuiz.correctIndex) setQuizScore((score) => score + 1);
  };

  const nextQuizQuestion = () => {
    if (quizIndex + 1 >= quizDeck.length) {
      // Include the answer selected on the final question; React state updates
      // from chooseQuizAnswer are asynchronous and quizScore may still be stale.
      const finalCorrect = quizScore + (quizChoice === currentQuiz?.correctIndex ? 1 : 0);
      const finalScore = Math.round((finalCorrect / Math.max(1, quizDeck.length)) * 100);
      setQuizFinished(true);
      onSaveGameScore(scoreKey('quiz-arena'), finalScore);
      onToast(`Quiz finished · ${finalCorrect}/${quizDeck.length} correct`);
      return;
    }
    setQuizIndex((index) => index + 1);
    setQuizChoice(null);
  };

  const restartQuiz = () => {
    setQuizDeck(shuffle(quizPool));
    setQuizIndex(0);
    setQuizScore(0);
    setQuizChoice(null);
    setQuizFinished(false);
  };

  const buildRushQuestion = (): RushQuestion | null => {
    if (vocabPool.length < 4) return null;
    const distinct = shuffle(vocabPool.filter((item, index, all) =>
      all.findIndex((candidate) => candidate.meaning === item.meaning) === index
    ));
    if (distinct.length < 4) return null;
    const [target, ...rest] = distinct;
    return {
      term: target.term,
      correct: target.meaning,
      options: shuffle([target.meaning, ...rest.slice(0, 3).map((item) => item.meaning)]),
    };
  };

  const [rushActive, setRushActive] = useState(false);
  const [rushTime, setRushTime] = useState(45);
  const [rushScore, setRushScore] = useState(0);
  const [rushStreak, setRushStreak] = useState(0);
  const [rushQuestion, setRushQuestion] = useState<RushQuestion | null>(null);
  const rushSaved = useRef(false);

  useEffect(() => {
    if (!rushActive) return;
    if (rushTime <= 0) {
      setRushActive(false);
      if (!rushSaved.current) {
        rushSaved.current = true;
        onSaveGameScore(scoreKey('rapid-recall'), rushScore);
        onToast(`Time's up! Final score: ${rushScore}`);
      }
      return;
    }
    const timer = window.setTimeout(() => setRushTime((time) => time - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [rushActive, rushTime, rushScore, onSaveGameScore, onToast]);

  const startRush = () => {
    const question = buildRushQuestion();
    if (!question) {
      onToast('This subject needs at least four different vocabulary meanings for Rapid Recall.');
      return;
    }
    rushSaved.current = false;
    setRushScore(0);
    setRushStreak(0);
    setRushTime(45);
    setRushQuestion(question);
    setRushActive(true);
  };

  const answerRush = (option: string) => {
    if (!rushQuestion || !rushActive) return;
    if (option === rushQuestion.correct) {
      setRushStreak((streak) => streak + 1);
      setRushScore((score) => score + 10 + Math.min((rushStreak + 1) * 2, 10));
    } else {
      setRushStreak(0);
    }
    setRushQuestion(buildRushQuestion());
  };

  const gameModes: { id: GameMode; title: string; subtitle: string; icon: React.ReactNode }[] = [
    { id: 'quiz', title: 'Quiz Arena', subtitle: 'Real lesson questions', icon: <Trophy className="h-5 w-5" /> },
    { id: 'match', title: 'Match Lab', subtitle: 'Pair terms and meanings', icon: <Layers3 className="h-5 w-5" /> },
    { id: 'flashcards', title: 'Flashcard Lab', subtitle: 'Learn at your pace', icon: <BookOpen className="h-5 w-5" /> },
    { id: 'rush', title: '45s Challenge', subtitle: 'Beat the clock', icon: <Zap className="h-5 w-5" /> },
  ];

  return (
    <div className="hs-games space-y-6 pb-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#172554] via-[#1D4ED8] to-[#0E7490] p-6 sm:p-8 text-white shadow-lg">
        <div className="absolute -right-10 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5" /> SACHEE LEARNING ARCADE
            </div>
            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">Play. Practice. Level up.</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-50 sinhala-text">
              පාඩම්වල තියෙන සැබෑ ප්‍රශ්න සහ වචන එක්ක සෙල්ලම් කරලා දැනුම ශක්තිමත් කරගමු!
            </p>
          </div>
          <div className="w-full sm:w-64">
            <label htmlFor="game-subject-filter" className="mb-2 block text-xs font-semibold text-blue-100">Choose your subject</label>
            <select
              id="game-subject-filter"
              value={subjectFilter}
              onChange={(event) => setSubjectFilter(event.target.value as SubjectFilter)}
              className="min-h-11 w-full rounded-xl border border-white/25 bg-white/95 px-3 text-sm font-semibold text-slate-900 outline-none focus:ring-2 focus:ring-white"
            >
              <option value="all">All available subjects</option>
              {SUBJECTS.map((subject) => (
                <option key={subject.id} value={subject.id}>{subject.name} · {subject.nameSi}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Available lessons</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{filteredLessons.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Vocabulary cards</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{vocabPool.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Practice questions</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{quizPool.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Cards mastered</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">{masteredIds.length}</p>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {gameModes.map((game) => (
          <button
            key={game.id}
            onClick={() => setMode(game.id)}
            className={`rounded-2xl border p-4 text-left transition ${mode === game.id ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100' : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'}`}
          >
            <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${mode === game.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>{game.icon}</span>
            <span className="mt-3 block text-sm font-bold text-slate-900">{game.title}</span>
            <span className="mt-1 block text-xs text-slate-500">{game.subtitle}</span>
          </button>
        ))}
      </section>

      {mode === 'quiz' && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Quiz Arena</p>
              <h2 className="mt-1 text-xl font-extrabold text-slate-900">Test what you learned</h2>
            </div>
            <div className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-bold text-blue-800">
              {quizDeck.length ? `${quizFinished ? quizDeck.length : quizIndex + 1} / ${quizDeck.length}` : 'No questions'}
            </div>
          </div>
          {quizDeck.length === 0 ? (
            <EmptyState message="No verified MCQ questions are available for this subject yet. Choose another subject with lesson questions." />
          ) : quizFinished ? (
            <div className="py-10 text-center">
              <Trophy className="mx-auto h-12 w-12 text-amber-500" />
              <h3 className="mt-3 text-2xl font-extrabold text-slate-900">Challenge complete!</h3>
              <p className="mt-2 text-slate-600">You answered {quizScore} of {quizDeck.length} questions correctly.</p>
              <p className="mt-1 text-3xl font-black text-blue-700">{Math.round((quizScore / quizDeck.length) * 100)}%</p>
              <button onClick={restartQuiz} className="mt-5 min-h-11 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white hover:bg-blue-700">Play another round</button>
            </div>
          ) : currentQuiz ? (
            <div className="mt-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>{currentQuiz.lessonTitle}</span><span>Score: {quizScore}</span>
              </div>
              <h3 className="text-lg font-bold leading-relaxed text-slate-900">{currentQuiz.question}</h3>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {currentQuiz.options.map((option, index) => {
                  const correct = index === currentQuiz.correctIndex;
                  const chosen = quizChoice === index;
                  const style = quizChoice === null ? 'border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-blue-50' : (parentUnlocked || chosen) && correct ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : chosen ? 'border-rose-300 bg-rose-50 text-rose-900' : 'border-slate-200 bg-white text-slate-400';
                  return (
                    <button key={`${currentQuiz.id}-${index}`} disabled={quizChoice !== null} onClick={() => chooseQuizAnswer(index)} className={`min-h-14 rounded-2xl border p-4 text-left text-sm font-semibold transition disabled:cursor-default ${style}`}>
                      <span className="mr-2 text-xs opacity-60">{String.fromCharCode(65 + index)}.</span>{option}
                    </button>
                  );
                })}
              </div>
              {quizChoice !== null && (
                <div className="mt-5 rounded-2xl bg-slate-50 p-4">
                  <p className={`text-sm font-bold ${quizChoice === currentQuiz.correctIndex ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {quizChoice === currentQuiz.correctIndex
                      ? 'හරි! ✅ Correct!'
                      : parentUnlocked
                        ? `Correct answer: ${currentQuiz.options[currentQuiz.correctIndex]}`
                        : 'වැරදියි පුතේ, ආයෙත් උත්සාහ කරන්න. ❌'}
                  </p>
                  {parentUnlocked && currentQuiz.explanationSi && <p className="mt-2 text-sm leading-6 text-slate-700 sinhala-text">{currentQuiz.explanationSi}</p>}
                  {!parentUnlocked && quizChoice !== currentQuiz.correctIndex && (
                    <div className="mt-3"><ParentAnswerGate label="හරි උත්තරය දෙමාපියන්ට පමණයි" /></div>
                  )}
                  <button onClick={nextQuizQuestion} className="mt-4 min-h-11 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700">
                    {quizIndex + 1 === quizDeck.length ? 'Finish challenge' : 'Next question'}
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </section>
      )}

      {mode === 'match' && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-xs font-bold uppercase tracking-wider text-blue-700">Match Lab</p><h2 className="mt-1 text-xl font-extrabold text-slate-900">Find the matching pairs</h2></div>
            <div className="text-right text-xs text-slate-500">Pairs {matchedPairIds.length}/{tiles.length / 2} · Moves {matchMoves}</div>
          </div>
          {tiles.length === 0 ? (
            <EmptyState message="No vocabulary cards are available for this subject yet. Choose another subject." />
          ) : (
            <>
              {matchedPairIds.length === tiles.length / 2 && (
                <div className="my-4 rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">All pairs matched! Great work.</div>
              )}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {tiles.map((tile) => {
                  const matched = matchedPairIds.includes(tile.pairId);
                  const selected = selectedIds.includes(tile.id);
                  return (
                    <button key={tile.id} disabled={matched || selectedIds.length === 2} onClick={() => { if (!matched && !selected && selectedIds.length < 2) { if (selectedIds.length === 1) setMatchMoves((moves) => moves + 1); setSelectedIds((ids) => [...ids, tile.id]); } }} className={`min-h-24 rounded-2xl border p-3 text-center transition ${matched ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : selected ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-blue-300'}`}>
                      <span className={`mb-1 block text-[10px] font-bold uppercase tracking-wider ${selected ? 'text-blue-100' : 'text-slate-400'}`}>{tile.kind === 'term' ? 'Term' : 'Sinhala meaning'}</span>
                      <span className={`text-sm font-semibold leading-snug ${tile.kind === 'meaning' ? 'sinhala-text' : ''}`}>{tile.label}</span>
                    </button>
                  );
                })}
              </div>
              <button onClick={resetMatch} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700 hover:bg-slate-50"><RotateCcw className="h-4 w-4" /> New shuffled round</button>
            </>
          )}
        </section>
      )}

      {mode === 'flashcards' && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-xs font-bold uppercase tracking-wider text-blue-700">Flashcard Lab</p><h2 className="mt-1 text-xl font-extrabold text-slate-900">Remember one card at a time</h2></div>
            <span className="text-xs font-semibold text-slate-500">{vocabPool.length ? `Card ${cardIdx + 1} of ${vocabPool.length}` : 'No cards'}</span>
          </div>
          {!currentCard ? <EmptyState message="No vocabulary cards are available for this subject yet." /> : (
            <>
              <div className="mt-5 rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-7 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Term</p>
                <h3 className="mt-3 text-3xl font-black text-slate-900">{currentCard.term}</h3>
                <p className="mt-3 text-xs text-slate-500">{currentCard.lessonTitle}</p>
                <VoiceButton text={currentCard.term} label="වචනය අහන්න" language="en-US" speed={voiceSpeed} variant="subtle" onError={onToast} />
                <div className="my-5 border-t border-blue-100" />
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Recall check</p>
                {cardRevealed ? (
                  <><p className="mt-2 text-xl font-bold text-slate-900 sinhala-text">{currentCard.meaning}</p><VoiceButton text={`තේරුම තමයි, ${currentCard.meaning}.`} label="තේරුම අහන්න" language="si-LK" speed={voiceSpeed} variant="subtle" onError={onToast} />{currentCard.example && <p className="mt-3 text-sm text-slate-600">{currentCard.example}</p>}</>
                ) : (
                  <button onClick={() => setCardRevealed(true)} className="mt-3 min-h-11 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700">Reveal Sinhala meaning</button>
                )}
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button onClick={() => { setCardRevealed(false); setCardIdx((index) => (index + 1) % vocabPool.length); }} className="min-h-11 rounded-xl border border-slate-200 px-5 text-sm font-bold text-slate-700">Review later</button>
                <button disabled={!cardRevealed} onClick={markCardMastered} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700"><CheckCircle2 className="h-4 w-4" /> I know this</button>
              </div>
            </>
          )}
        </section>
      )}

      {mode === 'rush' && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-xs font-bold uppercase tracking-wider text-blue-700">45-second challenge</p><h2 className="mt-1 text-xl font-extrabold text-slate-900">How many can you recall?</h2></div>
            <div className="flex gap-3 text-sm font-bold"><span className="inline-flex items-center gap-1 text-rose-600"><Clock3 className="h-4 w-4" /> {rushTime}s</span><span className="inline-flex items-center gap-1 text-amber-600"><Flame className="h-4 w-4" /> {rushStreak}</span><span className="text-blue-700">{rushScore} pts</span></div>
          </div>
          {!rushActive ? (
            <div className="py-9 text-center">
              <Zap className="mx-auto h-12 w-12 text-blue-600" />
              <p className="mx-auto mt-3 max-w-md text-sm text-slate-600">Choose the correct Sinhala meaning before the timer ends. Correct answers build your combo.</p>
              <button disabled={vocabPool.length < 4} onClick={startRush} className="mt-5 min-h-12 rounded-xl bg-blue-600 px-7 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300">Start challenge</button>
              {vocabPool.length < 4 && <p className="mt-2 text-xs text-slate-500">At least four vocabulary cards are needed.</p>}
            </div>
          ) : rushQuestion ? (
            <div className="mt-7">
              <div className="flex items-center justify-center gap-3 py-4"><h3 className="text-3xl font-black text-slate-900">{rushQuestion.term}</h3><VoiceButton text={rushQuestion.term} label="වචනය අහන්න" language="en-US" speed={voiceSpeed} variant="icon" onError={onToast} /></div>
              <div className="grid gap-3 sm:grid-cols-2">
                {rushQuestion.options.map((option, index) => <button key={`${option}-${index}`} onClick={() => answerRush(option)} className="min-h-14 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-900 hover:border-blue-300 hover:bg-blue-50 sinhala-text">{option}</button>)}
              </div>
            </div>
          ) : (
            <div className="py-10 text-center"><Trophy className="mx-auto h-10 w-10 text-amber-500" /><p className="mt-3 font-bold text-slate-900">Challenge ended</p><p className="mt-1 text-sm text-slate-600">Final score: {rushScore}</p><button onClick={startRush} className="mt-4 min-h-11 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white">Play again</button></div>
          )}
        </section>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <h3 className="text-sm font-bold text-slate-900">Personal best scores</h3>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { id: 'quiz-arena', label: 'Quiz Arena' },
            { id: 'match-pairs', label: 'Match Lab' },
            { id: 'flashcards', label: 'Flashcards' },
            { id: 'rapid-recall', label: '45s Challenge' },
          ].map((item) => (
            <div key={item.id} className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs text-slate-500">{item.label}</p>
              <p className="mt-1 text-xl font-extrabold text-slate-900">{gameScores[scoreKey(item.id)]?.bestScore || 0}</p>
              <p className="text-[10px] text-slate-400">{gameScores[scoreKey(item.id)]?.gamesPlayed || 0} rounds played</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const EmptyState: React.FC<{ message: string }> = ({ message }) => (
  <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center">
    <BookOpen className="mx-auto h-8 w-8 text-slate-400" />
    <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-600">{message}</p>
  </div>
);
