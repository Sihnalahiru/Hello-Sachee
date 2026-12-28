export type TermLabel = 'Term 1' | 'Term 2' | 'Term 3';

export type SubjectId =
  | 'english'
  | 'science'
  | 'maths'
  | 'history'
  | 'sinhala'
  | 'geography'
  | 'ict'
  | 'civic'
  | 'health'
  | 'buddhism';

export interface SubjectInfo {
  id: SubjectId;
  name: string;
  nameSi: string;
  color: string;
  accentBg: string;
  accentText: string;
  description: string;
  totalUnits: number;
  featured?: boolean;
}

export interface StudyNote {
  heading: string;
  contentEn: string;
  contentSi: string;
  pageRef?: string;
}

export interface TextbookSection {
  title: string;
  type: 'reading' | 'dialogue' | 'poem' | 'grammar' | 'table' | 'summary' | 'note';
  pageRef?: string;
  contentEn: string;
  explanationSi: string;
}

export interface TextbookActivity {
  activityNumber: string;
  title: string;
  pageRef?: string;
  instruction: string;
  items: string[];
  hintSi: string;
  modelAnswer: string;
}

export interface VocabItem {
  word: string;
  meaningSi: string;
  example: string;
  image?: string;
  imageCaption?: string;
}

export interface WorkedExample {
  title: string;
  problem: string;
  solutionSteps: string;
  explanationSi: string;
}

export interface HomeworkItem {
  task: string;
  hintSi: string;
  modelAnswer: string;
}

export interface McqQuestion {
  id?: string;
  question: string;
  options: string[];
  correctIndex: number;
  topic: string;
  explanationSi: string;
}

export interface PracticalTask {
  title: string;
  prompt: string;
  instructionSi: string;
  checklist?: string[];
}

export interface FillBlankItem {
  prompt: string;
  answer: string;
  alternatives?: string[];
  hintSi?: string;
}

export interface FillBlankExercise {
  id: string;
  title: string;
  source?: string;
  instruction: string;
  wordBank?: string[];
  items: FillBlankItem[];
}

export interface TrueFalseItem {
  statement: string;
  answer: boolean;
  explanationSi: string;
  source?: string;
}

export interface MatchingExercise {
  id: string;
  title: string;
  source?: string;
  instruction: string;
  pairs: { left: string; right: string }[];
}

export interface WordSortExercise {
  id: string;
  title: string;
  source?: string;
  instruction: string;
  categories: string[];
  items: { word: string; category: string }[];
}

export interface WritingPrompt {
  title: string;
  targetText?: string;
  instruction: string;
  instructionSi: string;
  source?: string;
}

export interface TeacherMessage {
  id: string;
  role: 'user' | 'teacher';
  text: string;
  voiceScript?: string;
  miniTip?: string;
  followUpQuestion?: string;
  timestamp: number;
}

export interface HandwritingCheckResult {
  detectedText: string;
  score: number;
  isCorrect: boolean;
  feedbackSi: string;
  neatnessNote: string;
  correctionTip: string;
  voiceScript: string;
}

export interface LessonData {
  id: string;
  subjectId: SubjectId;
  term: TermLabel;
  unitNumber: number;
  title: string;
  titleSi: string;
  overview: string;
  overviewSi: string;
  pageRange?: string;
  pbPdfUrl?: string;
  pbPdfPage?: number;
  wbPdfUrl?: string;
  wbPdfPage?: number;
  pbPageRange?: [number, number];
  wbPageRange?: [number, number];
  pbFolder?: string;
  pbBookLabel?: string;
  wbFolder?: string;
  wbBookLabel?: string;
  image?: string;
  isCustom?: boolean;
  fileName?: string;
  imageCount?: number;
  hasPdf?: boolean;
  notes: StudyNote[];
  sections?: TextbookSection[];
  activities?: TextbookActivity[];
  workbookActivities?: TextbookActivity[];
  fillBlanks?: FillBlankExercise[];
  trueFalseItems?: TrueFalseItem[];
  matchingExercises?: MatchingExercise[];
  wordSorts?: WordSortExercise[];
  writingPrompts?: WritingPrompt[];
  vocabulary: VocabItem[];
  examples: WorkedExample[];
  homework: HomeworkItem[];
  mcqs: McqQuestion[];
  readingPassage: string;
  speakingPrompt: string;
  practicalTask: PracticalTask;
}

export interface ScannedUnitInfo {
  unitNumber: number;
  title: string;
  titleSi: string;
  term: TermLabel;
  pageRange: string;
  topics: string[];
  activityCountEstimate: number;
}

export interface StudiedAreaRecord {
  subjectId: SubjectId;
  lessonId: string;
  title: string;
  tab: string;
  timestamp: number;
}

export interface QuestionAttemptHistoryEntry {
  attempt: number;
  answer: string;
  correct: boolean;
  timestamp: number;
}

export interface QuestionAttemptRecord {
  questionKey: string;
  lessonId: string;
  subjectId: SubjectId;
  topic: string;
  attemptCount: number;
  lastAnswer: string;
  locked: boolean;
  history: QuestionAttemptHistoryEntry[];
}

export interface UserProfile {
  uid: string;
  studentName: string;
  grade: string;
  dailyTarget: number;
  subjectDailyTargets?: Record<string, number>;
  streak: number;
  lastStudyDate: string;
  xp: number;
  voiceSpeed: number;
  reminderTime: string;
  notificationsEnabled: boolean;
}

export interface LessonProgress {
  lessonId: string;
  subjectId: string;
  completed: boolean;
  mcqBest: number;
  practicalBest: number;
  speakingBest: number;
  readingBest: number;
  attemptsCount: number;
  masteryPercent: number;
}

export interface DailyStat {
  dateKey: string;
  questionsAnswered: number;
  correctCount: number;
  targetMet: boolean;
  studySeconds?: number;
  subjectQuestions?: Record<string, number>;
  subjectMinutes?: Record<string, number>;
  studiedAreas?: StudiedAreaRecord[];
}

export interface WeakTopic {
  topicId: string;
  subjectId: string;
  lessonId: string;
  topicTitle: string;
  lastMistakeQuestion: string;
  lastExplanationSi: string;
  wrongCount: number;
  correctStreak: number;
  resolved: boolean;
}

export interface GameScore {
  gameId: string;
  bestScore: number;
  gamesPlayed: number;
}

export interface SpeechEvaluationResult {
  transcript: string;
  overallScore: number;
  fluencyScore: number;
  clarityScore: number;
  strengths: string;
  feedbackSi: string;
  wordsToPractice: string[];
  suggestedResponse: string;
  voiceScript: string;
}

export interface PracticalEvaluationResult {
  score: number;
  strengths: string;
  correctionsSi: string;
  modelAnswer: string;
  voiceScript: string;
}

export interface TutorExplanationResult {
  explanationSi: string;
  whyMistakeHappened: string;
  memoryTrick: string;
  extraExample: string;
  voiceScript: string;
}

export type AppView =
  | 'dashboard'
  | 'subjects'
  | 'lesson'
  | 'practice'
  | 'games'
  | 'profile';
