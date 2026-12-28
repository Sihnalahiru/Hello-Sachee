import { DailyStat, GameScore, LessonProgress, UserProfile, WeakTopic } from '../types';

/**
 * On-device progress snapshot so guest progress survives app close, and the
 * first Google connect merges local + cloud instead of replacing (no data
 * loss). Merge rule everywhere: keep the best/max value, never downgrade.
 */

const SNAPSHOT_KEY = 'hs-local-progress-v1';

export interface ProgressSnapshot {
  profile: Partial<UserProfile>;
  todayStat: DailyStat | null;
  progressMap: Record<string, LessonProgress>;
  weakTopics: WeakTopic[];
  gameScores: Record<string, GameScore>;
}

export function loadProgressSnapshot(): ProgressSnapshot | null {
  try {
    const raw = localStorage.getItem(SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ProgressSnapshot;
    return {
      profile: parsed.profile || {},
      todayStat: parsed.todayStat || null,
      progressMap: parsed.progressMap || {},
      weakTopics: Array.isArray(parsed.weakTopics) ? parsed.weakTopics : [],
      gameScores: parsed.gameScores || {},
    };
  } catch {
    return null;
  }
}

export function saveProgressSnapshot(snapshot: ProgressSnapshot): void {
  try {
    localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot));
  } catch {
    // Storage full/blocked — cloud sync remains the backup when signed in.
  }
}

export function mergeProfile(local: UserProfile, cloud: UserProfile): UserProfile {
  return {
    ...cloud,
    studentName: cloud.studentName || local.studentName,
    dailyTarget: cloud.dailyTarget || local.dailyTarget,
    streak: Math.max(local.streak || 0, cloud.streak || 0),
    xp: Math.max(local.xp || 0, cloud.xp || 0),
    lastStudyDate:
      (local.lastStudyDate || '') > (cloud.lastStudyDate || '')
        ? local.lastStudyDate
        : cloud.lastStudyDate,
  };
}

export function mergeTodayStat(local: DailyStat | null, cloud: DailyStat): DailyStat {
  if (!local || local.dateKey !== cloud.dateKey) return cloud;
  const questionsAnswered = Math.max(local.questionsAnswered, cloud.questionsAnswered);
  const correctCount = Math.min(
    questionsAnswered,
    Math.max(local.correctCount, cloud.correctCount)
  );
  return {
    dateKey: cloud.dateKey,
    questionsAnswered,
    correctCount,
    targetMet: local.targetMet || cloud.targetMet,
  };
}

export function mergeProgressMaps(
  local: Record<string, LessonProgress>,
  cloud: Record<string, LessonProgress>
): Record<string, LessonProgress> {
  const merged: Record<string, LessonProgress> = { ...local };
  for (const [id, cloudProgress] of Object.entries(cloud)) {
    const localProgress = merged[id];
    if (!localProgress) {
      merged[id] = cloudProgress;
      continue;
    }
    merged[id] = {
      lessonId: id,
      subjectId: cloudProgress.subjectId || localProgress.subjectId,
      completed: localProgress.completed || cloudProgress.completed,
      mcqBest: Math.max(localProgress.mcqBest, cloudProgress.mcqBest),
      practicalBest: Math.max(localProgress.practicalBest, cloudProgress.practicalBest),
      speakingBest: Math.max(localProgress.speakingBest, cloudProgress.speakingBest),
      readingBest: Math.max(localProgress.readingBest, cloudProgress.readingBest),
      attemptsCount: Math.max(localProgress.attemptsCount, cloudProgress.attemptsCount),
      masteryPercent: Math.max(localProgress.masteryPercent, cloudProgress.masteryPercent),
    };
  }
  return merged;
}

export function mergeWeakTopics(local: WeakTopic[], cloud: WeakTopic[]): WeakTopic[] {
  const byId = new Map<string, WeakTopic>();
  for (const topic of [...local, ...cloud]) {
    const prev = byId.get(topic.topicId);
    if (!prev) {
      byId.set(topic.topicId, topic);
      continue;
    }
    byId.set(topic.topicId, {
      ...prev,
      ...topic,
      wrongCount: Math.max(prev.wrongCount, topic.wrongCount),
      correctStreak: Math.max(prev.correctStreak, topic.correctStreak),
      resolved: prev.resolved && topic.resolved,
    });
  }
  return Array.from(byId.values());
}

export function mergeGameScores(
  local: Record<string, GameScore>,
  cloud: Record<string, GameScore>
): Record<string, GameScore> {
  const merged: Record<string, GameScore> = { ...local };
  for (const [id, cloudScore] of Object.entries(cloud)) {
    const localScore = merged[id];
    merged[id] = localScore
      ? {
          gameId: id,
          bestScore: Math.max(localScore.bestScore, cloudScore.bestScore),
          gamesPlayed: Math.max(localScore.gamesPlayed, cloudScore.gamesPlayed),
        }
      : cloudScore;
  }
  return merged;
}
