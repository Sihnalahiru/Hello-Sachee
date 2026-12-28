import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Trophy, Zap } from 'lucide-react';
import { GameScore, LessonData } from '../types';
import { VoiceButton } from './VoiceButton';

interface MemoryGamesViewProps {
  lessons: LessonData[];
  gameScores: Record<string, GameScore>;
  voiceSpeed: number;
  onSaveGameScore: (gameId: string, score: number) => void;
  onToast: (msg: string) => void;
}

type GameMode = 'match' | 'flashcards' | 'rush';

interface MatchTile {
  id: string;
  pairId: string;
  label: string;
  kind: 'term' | 'meaning';
}

export const MemoryGamesView: React.FC<MemoryGamesViewProps> = ({
  lessons,
  gameScores,
  voiceSpeed,
  onSaveGameScore,
  onToast,
}) => {
  const [mode, setMode] = useState<GameMode>('match');

  // Build vocabulary pool from ALL built-in + uploaded textbook lessons!
  const vocabPool = useMemo(
    () =>
      lessons.flatMap((l) =>
        l.vocabulary.map((v, idx) => ({
          id: `${l.id}-v-${idx}`,
          term: v.word,
          meaning: v.meaningSi,
          example: v.example,
          subjectId: l.subjectId,
        }))
      ),
    [lessons]
  );

  // --- MATCH PAIRS STATE ---
  const buildMatchDeck = () => {
    const picked = [...vocabPool].sort(() => Math.random() - 0.5).slice(0, 6);
    const tiles: MatchTile[] = picked.flatMap((v) => [
      { id: `${v.id}-t`, pairId: v.id, label: v.term, kind: 'term' },
      { id: `${v.id}-m`, pairId: v.id, label: v.meaning, kind: 'meaning' },
    ]);
    return tiles.sort(() => Math.random() - 0.5);
  };

  const [tiles, setTiles] = useState<MatchTile[]>(() => buildMatchDeck());
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [matchMoves, setMatchMoves] = useState(0);
  const [lastSpoken, setLastSpoken] = useState<{ label: string; kind: 'term' | 'meaning'; speech: string } | null>(null);

  const handleTileClick = (tile: MatchTile) => {
    const pairEntry = vocabPool.find((v) => v.id === tile.pairId);
    setLastSpoken({
      label: tile.label,
      kind: tile.kind,
      speech: pairEntry && tile.kind === 'term' ? pairEntry.term : tile.label,
    });

    if (matchedPairIds.includes(tile.pairId)) return;
    if (selectedIds.includes(tile.id)) return;
    if (selectedIds.length === 2) return;

    const next = [...selectedIds, tile.id];
    setSelectedIds(next);

    if (next.length === 2) {
      setMatchMoves((m) => m + 1);
      const t1 = tiles.find((t) => t.id === next[0]);
      const t2 = tiles.find((t) => t.id === next[1]);
      if (t1 && t2 && t1.pairId === t2.pairId && t1.kind !== t2.kind) {
        const nextMatched = [...matchedPairIds, t1.pairId];
        setMatchedPairIds(nextMatched);
        setSelectedIds([]);
        if (nextMatched.length === tiles.length / 2) {
          const score = Math.max(20, 140 - matchMoves * 8);
          onSaveGameScore('match-pairs', score);
          onToast(`All pairs matched! Score: ${score}`);
        }
      } else {
        setTimeout(() => setSelectedIds([]), 650);
      }
    }
  };

  const resetMatch = () => {
    setTiles(buildMatchDeck());
    setSelectedIds([]);
    setMatchedPairIds([]);
    setMatchMoves(0);
    setLastSpoken(null);
  };

  // --- FLASHCARDS STATE ---
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [masteredCount, setMasteredCount] = useState(0);
  const currentCard = vocabPool[cardIdx % Math.max(1, vocabPool.length)];

  // --- RAPID RECALL RUSH STATE ---
  const [rushActive, setRushActive] = useState(false);
  const [rushTime, setRushTime] = useState(45);
  const [rushScore, setRushScore] = useState(0);
  const [rushStreak, setRushStreak] = useState(0);
  const [rushQ, setRushQ] = useState<{ term: string; correct: string; options: string[] } | null>(null);

  const buildRushQuestion = () => {
    if (vocabPool.length < 4) return null;
    const shuffled = [...vocabPool].sort(() => Math.random() - 0.5);
    const target = shuffled[0];
    const distractors = shuffled.slice(1, 4).map((x) => x.meaning);
    const options = [target.meaning, ...distractors].sort(() => Math.random() - 0.5);
    return { term: target.term, correct: target.meaning, options };
  };

  useEffect(() => {
    if (!rushActive) return;
    if (rushTime <= 0) {
      setRushActive(false);
      onSaveGameScore('rapid-recall', rushScore);
      onToast(`Time's up! Final score: ${rushScore}`);
      return;
    }
    const timer = window.setTimeout(() => setRushTime((t) => t - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [rushActive, rushTime, rushScore, onSaveGameScore, onToast]);

  const startRush = () => {
    setRushScore(0);
    setRushStreak(0);
    setRushTime(45);
    setRushQ(buildRushQuestion());
    setRushActive(true);
  };

  const handleRushAnswer = (opt: string) => {
    if (!rushQ || !rushActive) return;
    if (opt === rushQ.correct) {
      const nextStreak = rushStreak + 1;
      setRushStreak(nextStreak);
      setRushScore((s) => s + 10 + Math.min(nextStreak * 2, 10));
    } else {
      setRushStreak(0);
    }
    setRushQ(buildRushQuestion());
  };

  return (
    <div className="hs-games space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Memory Games
          </h1>
          <p className="mt-1 text-sm text-slate-600 sinhala-text">
            වචන, meanings සහ concepts සෙල්ලම් කරලා හොඳටම මතක තියාගමු Sachee!
          </p>
        </div>

        <div className="hs-game-switch inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
          {[
            { id: 'match', label: 'Match Pairs' },
            { id: 'flashcards', label: 'Flashcards' },
            { id: 'rush', label: 'Rapid Recall' },
          ].map((g) => (
            <button
              key={g.id}
              onClick={() => setMode(g.id as GameMode)}
              className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                mode === g.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* Best Scores Strip */}
      <div className="grid grid-cols-3 gap-4">
        <div className="hs-game-stat bg-white rounded-2xl border border-slate-200/90 p-4">
          <p className="text-xs text-slate-500">Match Pairs Best</p>
          <p className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">
            {gameScores['match-pairs']?.bestScore || 0}
          </p>
        </div>
        <div className="hs-game-stat bg-white rounded-2xl border border-slate-200/90 p-4">
          <p className="text-xs text-slate-500">Cards Mastered</p>
          <p className="mt-1 text-xl font-bold font-mono tabular-nums text-emerald-700">
            {masteredCount}
          </p>
        </div>
        <div className="hs-game-stat bg-white rounded-2xl border border-slate-200/90 p-4">
          <p className="text-xs text-slate-500">Rapid Recall Best</p>
          <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#1D4ED8]">
            {gameScores['rapid-recall']?.bestScore || 0}
          </p>
        </div>
      </div>

      {/* GAME 1: MATCH PAIRS */}
      {mode === 'match' && (
        <div className="hs-game-board bg-white rounded-3xl border border-slate-200/90 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600 font-mono tabular-nums">
              Matched {matchedPairIds.length}/{tiles.length / 2} · Moves {matchMoves}
            </p>
            <button
              onClick={resetMatch}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-slate-100 text-slate-800 hover:bg-slate-200 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Shuffle New Round</span>
            </button>
          </div>

          {lastSpoken && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200/90 px-4 py-2.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-500">
                  {lastSpoken.kind === 'term' ? 'Selected Word' : 'Selected Sinhala Meaning'}
                </p>
                <p
                  className={`text-sm font-semibold text-slate-900 truncate ${
                    lastSpoken.kind === 'meaning' ? 'sinhala-text' : ''
                  }`}
                >
                  {lastSpoken.label}
                </p>
              </div>
              <VoiceButton
                text={lastSpoken.speech}
                label="Hear it"
                language={lastSpoken.kind === 'term' ? 'en-US' : 'si-LK'}
                speed={voiceSpeed}
                variant="subtle"
                onError={onToast}
              />
            </div>
          )}

          {matchedPairIds.length === tiles.length / 2 && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-3 text-emerald-900">
              <Trophy className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <p className="text-sm font-bold">Awesome memory, Sachee!</p>
                <p className="text-xs">You matched all pairs in {matchMoves} moves. Tap Shuffle New Round to play again!</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {tiles.map((tile) => {
              const isMatched = matchedPairIds.includes(tile.pairId);
              const isSelected = selectedIds.includes(tile.id);

              return (
                <button
                  key={tile.id}
                  onClick={() => handleTileClick(tile)}
                  disabled={isMatched}
                  className={`min-h-[88px] p-4 rounded-2xl border text-center transition flex flex-col items-center justify-center cursor-pointer ${
                    isMatched
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800 opacity-75'
                      : isSelected
                      ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white scale-[0.98]'
                      : 'bg-slate-50 border-slate-200 text-slate-900 hover:border-blue-300 hover:bg-blue-50/50'
                  }`}
                >
                  <span className={`text-[11px] font-medium mb-1 ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                    {tile.kind === 'term' ? 'Word' : 'Sinhala'}
                  </span>
                  <span className={`text-sm font-semibold leading-snug ${tile.kind === 'meaning' ? 'sinhala-text' : ''}`}>
                    {tile.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* GAME 2: FLASHCARD FLIP */}
      {mode === 'flashcards' && currentCard && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs font-mono tabular-nums text-slate-500">
              Card {(cardIdx % vocabPool.length) + 1} / {vocabPool.length}
            </p>
            <VoiceButton
              text={`${currentCard.term}. ${currentCard.meaning}. ${currentCard.example}`}
              label="Hear Pronunciation"
              speed={voiceSpeed}
              onError={onToast}
            />
          </div>

          <button
            onClick={() => setFlipped((f) => !f)}
            className="w-full min-h-[220px] rounded-3xl border border-slate-200 bg-slate-50 hover:bg-blue-50/40 p-8 flex flex-col items-center justify-center text-center transition cursor-pointer"
          >
            {!flipped ? (
              <>
                <p className="text-xs font-medium text-slate-400 mb-3">Tap card to reveal Sinhala meaning</p>
                <h2 className="text-3xl font-bold text-slate-900">{currentCard.term}</h2>
              </>
            ) : (
              <>
                <p className="text-xs font-medium text-[#1D4ED8] mb-2">Meaning</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 sinhala-text">
                  {currentCard.meaning}
                </h2>
                <p className="mt-4 text-sm text-slate-600 max-w-md">{currentCard.example}</p>
              </>
            )}
          </button>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => {
                setFlipped(false);
                setCardIdx((i) => i + 1);
              }}
              className="min-h-[46px] px-6 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Practice Again
            </button>
            <button
              onClick={() => {
                setMasteredCount((m) => m + 1);
                onSaveGameScore('flashcards', masteredCount + 1);
                setFlipped(false);
                setCardIdx((i) => i + 1);
              }}
              className="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Got It!</span>
            </button>
          </div>
        </div>
      )}

      {/* GAME 3: RAPID RECALL RUSH */}
      {mode === 'rush' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 text-center space-y-6">
          {!rushActive ? (
            <div className="py-6 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center mx-auto">
                <Zap className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">45-Second Rapid Recall</h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Match as many English & Grade 8 subject words to their Sinhala meanings before the timer hits zero!
              </p>
              {rushScore > 0 && (
                <p className="text-base font-bold font-mono tabular-nums text-[#1D4ED8]">
                  Last Score: {rushScore}
                </p>
              )}
              <button
                onClick={startRush}
                className="min-h-[48px] px-8 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] cursor-pointer"
              >
                Start Sprint
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between text-sm font-mono tabular-nums">
                <span className="font-bold text-rose-600">{rushTime}s left</span>
                <span className="font-semibold text-slate-600">Combo ×{rushStreak}</span>
                <span className="font-bold text-[#1D4ED8]">Score {rushScore}</span>
              </div>

              {rushQ && (
                <>
                  <div className="py-6">
                    <p className="text-xs text-slate-400">Pick the matching meaning</p>
                    <div className="mt-2 flex items-center justify-center gap-3">
                      <h2 className="text-3xl font-bold text-slate-900">{rushQ.term}</h2>
                      <VoiceButton
                        text={rushQ.term}
                        label="Pronounce word"
                        language="mixed"
                        speed={voiceSpeed}
                        variant="icon"
                        onError={onToast}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {rushQ.options.map((opt, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleRushAnswer(opt)}
                        className="min-h-[58px] p-4 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-slate-900 text-sm font-semibold sinhala-text transition cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
