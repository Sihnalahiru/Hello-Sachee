import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  BookOpen,
  Gamepad2,
  GraduationCap,
  Home,
  Mic,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import type { LessonTab } from './components/LessonView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { SubjectsView } from './components/SubjectsView';
import { SinhalaVoicePrompt } from './components/SinhalaVoicePrompt';

// Heavy views lazy-load so first paint on a phone is fast. Lesson data still
// ships with the app (offline), but view code splits into separate chunks.
const LessonView = React.lazy(() =>
  import('./components/LessonView').then((m) => ({ default: m.LessonView }))
);
const MemoryGamesView = React.lazy(() =>
  import('./components/MemoryGamesView').then((m) => ({ default: m.MemoryGamesView }))
);
const ProfileView = React.lazy(() =>
  import('./components/ProfileView').then((m) => ({ default: m.ProfileView }))
);
const VoiceTutor = React.lazy(() =>
  import('./components/VoiceTutor').then((m) => ({ default: m.VoiceTutor }))
);
const ParentDashboard = React.lazy(() =>
  import('./components/ParentDashboard').then((m) => ({ default: m.ParentDashboard }))
);

const ViewLoading: React.FC = () => (
  <div className="grid min-h-[40vh] place-items-center" role="status" aria-label="Loading">
    <div className="text-center">
      <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-amber-200 border-t-amber-600" />
      <p className="mt-3 text-sm font-black text-slate-600 sinhala-text">පොඩ්ඩක් ඉන්න පුතේ…</p>
    </div>
  </div>
);
import { APP_LOGO } from './data/subjects';
import {
  auth,
  authPersistenceReady,
  db,
  describeAuthError,
  describeFirestoreError,
  googleProvider,
  handleFirestoreError,
  OperationType,
  shouldUseRedirectSignIn,
  testFirestoreConnection,
} from './lib/firebase';
import {
  loadProgressSnapshot,
  mergeGameScores,
  mergeProfile,
  mergeProgressMaps,
  mergeTodayStat,
  mergeWeakTopics,
  saveProgressSnapshot,
} from './lib/localProgress';
import { ParentModeProvider, useParentMode } from './lib/parentMode';
import {
  TutorMemory,
  loadTutorMemory,
  mergeTutorMemory,
  saveTutorMemory,
} from './lib/tutorBrain';
import {
  requestStudyNotificationPermission,
  sendStudyNotification,
} from './lib/notifications';
import {
  AppView,
  DailyStat,
  GameScore,
  LessonData,
  LessonProgress,
  SubjectId,
  UserProfile,
  WeakTopic,
} from './types';

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function safeId(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'item'
  );
}

const DEFAULT_PROFILE: UserProfile = {
  uid: 'guest',
  studentName: 'Sachee',
  grade: 'Grade 8',
  dailyTarget: 15,
  streak: 1,
  lastStudyDate: getTodayKey(),
  xp: 0,
  voiceSpeed: 1.0,
  reminderTime: '17:30',
  notificationsEnabled: false,
};

export default function App() {
  return (
    <ParentModeProvider>
      <AppInner />
    </ParentModeProvider>
  );
}

function AppInner() {
  const { parentUnlocked, requestUnlock, setAccountEmail } = useParentMode();
  const [parentDashboardOpen, setParentDashboardOpen] = useState(false);
  const initialSnapshotRef = useRef(loadProgressSnapshot());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [view, setView] = useState<AppView>('dashboard');
  const [selectedLesson, setSelectedLesson] = useState<LessonData | null>(null);
  const [lessonTab, setLessonTab] = useState<LessonTab>('notes');
  const [profile, setProfile] = useState<UserProfile>(() => ({
    ...DEFAULT_PROFILE,
    ...(initialSnapshotRef.current?.profile || {}),
    uid: 'guest',
  }));
  const [todayStat, setTodayStat] = useState<DailyStat>(() => {
    const saved = initialSnapshotRef.current?.todayStat;
    return saved && saved.dateKey === getTodayKey()
      ? saved
      : { dateKey: getTodayKey(), questionsAnswered: 0, correctCount: 0, targetMet: false };
  });
  const [progressMap, setProgressMap] = useState<Record<string, LessonProgress>>(
    () => initialSnapshotRef.current?.progressMap || {}
  );
  const [weakTopics, setWeakTopics] = useState<WeakTopic[]>(
    () => initialSnapshotRef.current?.weakTopics || []
  );
  const [customLessons, setCustomLessons] = useState<LessonData[]>([]);
  const [gameScores, setGameScores] = useState<Record<string, GameScore>>(
    () => initialSnapshotRef.current?.gameScores || {}
  );

  const [toast, setToast] = useState<string | null>(null);
  const [teacherOpen, setTeacherOpen] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Boot connection check & Auth listener. Clear account-scoped state
  // immediately on identity changes so the previous account is never shown
  // while the next account's Firestore reads are still loading.
  const activeUidRef = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    testFirestoreConnection();
    // Complete a redirect sign-in (iOS/PWA path) before trusting auth state.
    void (async () => {
      try {
        await authPersistenceReady;
        const result = await getRedirectResult(auth);
        if (result?.user) {
          showToast('ආයුබෝවන්! Login එක save වුණා. Sign out කරනකම් login එක තියෙනවා. · Signed in for good.');
        }
      } catch (err) {
        showToast(describeAuthError(err));
      }
    })();
    const unsub = onAuthStateChanged(auth, (u) => {
      const nextUid = u?.uid || null;
      const previousUid = activeUidRef.current;
      if (previousUid !== nextUid) {
        activeUidRef.current = nextUid;
        // Guest -> signed-in keeps local progress; cloud load merges into it
        // (no data loss on first connect). Switching between two different
        // accounts, or signing out, clears account-scoped state.
        const switchingAccounts = Boolean(previousUid && nextUid && previousUid !== nextUid);
        const signingOut = Boolean(previousUid && !nextUid);
        if (switchingAccounts || signingOut) {
          setProfile({ ...DEFAULT_PROFILE, uid: nextUid || 'guest', lastStudyDate: getTodayKey() });
          setTodayStat({
            dateKey: getTodayKey(),
            questionsAnswered: 0,
            correctCount: 0,
            targetMet: false,
          });
          setProgressMap({});
          setWeakTopics([]);
          setCustomLessons([]);
          setGameScores({});
        } else if (nextUid) {
          setProfile((current) => ({ ...current, uid: nextUid }));
        }
      }
      setUser(u);
      setAccountEmail(u?.email || null);
      setAuthReady(true);
    });
    return unsub;
  }, [setAccountEmail, showToast]);

  // Keep an on-device snapshot so progress survives app close even as guest.
  useEffect(() => {
    saveProgressSnapshot({ profile, todayStat, progressMap, weakTopics, gameScores });
  }, [profile, todayStat, progressMap, weakTopics, gameScores]);

  // Parent dashboard closes itself the moment Parent Mode locks/auto-locks.
  useEffect(() => {
    if (!parentUnlocked) setParentDashboardOpen(false);
  }, [parentUnlocked]);

  // Load user's Firestore data when signed in
  useEffect(() => {
    if (!authReady || !user) return;
    const uid = user.uid;
    const todayKey = getTodayKey();
    let cancelled = false;

    async function loadUserData() {
      // 1. Profile
      const profilePath = `users/${uid}`;
      try {
        const snap = await getDoc(doc(db, 'users', uid));
        if (cancelled) return;
        if (snap.exists()) {
          const d = snap.data();
          const cloudProfile: UserProfile = {
            uid,
            studentName: String(d.studentName || 'Sachee'),
            grade: String(d.grade || 'Grade 8'),
            dailyTarget: Number(d.dailyTarget) || 15,
            streak: Number(d.streak) || 1,
            lastStudyDate: String(d.lastStudyDate || todayKey),
            xp: Number(d.xp) || 0,
            voiceSpeed: Number(d.voiceSpeed) || 1.0,
            reminderTime: String(d.reminderTime || '17:30'),
            notificationsEnabled: Boolean(d.notificationsEnabled),
          };
          // Merge local + cloud, keep the best of both.
          setProfile((local) => mergeProfile(local, cloudProfile));
        } else {
          // First connect: keep whatever the child earned as guest.
          let fresh: UserProfile = { ...DEFAULT_PROFILE, uid, lastStudyDate: todayKey };
          setProfile((local) => {
            fresh = mergeProfile(local, fresh);
            return fresh;
          });
          await setDoc(doc(db, 'users', uid), {
            ...fresh,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          if (cancelled) return;
        }
      } catch (err) {
        if (cancelled) return;
        handleFirestoreError(err, OperationType.GET, profilePath);
      }

      // 2. Daily Stat
      try {
        const dsSnap = await getDoc(doc(db, 'users', uid, 'dailyStats', todayKey));
        if (cancelled) return;
        if (dsSnap.exists()) {
          const d = dsSnap.data();
          const cloudStat: DailyStat = {
            dateKey: todayKey,
            questionsAnswered: Number(d.questionsAnswered) || 0,
            correctCount: Number(d.correctCount) || 0,
            targetMet: Boolean(d.targetMet),
          };
          setTodayStat((local) => mergeTodayStat(local, cloudStat));
        }
      } catch (err) {
        if (cancelled) return;
        handleFirestoreError(err, OperationType.GET, `users/${uid}/dailyStats/${todayKey}`);
      }

      // 3. Progress
      try {
        const pQuery = query(
          collection(db, 'users', uid, 'progress'),
          where('uid', '==', uid),
          limit(100)
        );
        const pSnap = await getDocs(pQuery);
        if (cancelled) return;
        const nextMap: Record<string, LessonProgress> = {};
        pSnap.forEach((docSnap) => {
          const d = docSnap.data();
          nextMap[docSnap.id] = {
            lessonId: docSnap.id,
            subjectId: String(d.subjectId || 'english'),
            completed: Boolean(d.completed),
            mcqBest: Number(d.mcqBest) || 0,
            practicalBest: Number(d.practicalBest) || 0,
            speakingBest: Number(d.speakingBest) || 0,
            readingBest: Number(d.readingBest) || 0,
            attemptsCount: Number(d.attemptsCount) || 0,
            masteryPercent: Number(d.masteryPercent) || 0,
          };
        });
        setProgressMap((local) => mergeProgressMaps(local, nextMap));
      } catch (err) {
        if (cancelled) return;
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/progress`);
      }

      // 4. Weak Topics
      try {
        const wQuery = query(
          collection(db, 'users', uid, 'weakTopics'),
          where('uid', '==', uid),
          limit(50)
        );
        const wSnap = await getDocs(wQuery);
        if (cancelled) return;
        const list: WeakTopic[] = [];
        wSnap.forEach((docSnap) => {
          const d = docSnap.data();
          list.push({
            topicId: docSnap.id,
            subjectId: String(d.subjectId || 'english'),
            lessonId: String(d.lessonId || ''),
            topicTitle: String(d.topicTitle || ''),
            lastMistakeQuestion: String(d.lastMistakeQuestion || ''),
            lastExplanationSi: String(d.lastExplanationSi || ''),
            wrongCount: Number(d.wrongCount) || 0,
            correctStreak: Number(d.correctStreak) || 0,
            resolved: Boolean(d.resolved),
          });
        });
        setWeakTopics((local) => mergeWeakTopics(local, list));
      } catch (err) {
        if (cancelled) return;
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/weakTopics`);
      }

      // 5. Custom Uploaded Lessons
      try {
        const cQuery = query(
          collection(db, 'users', uid, 'customLessons'),
          where('uid', '==', uid),
          limit(50)
        );
        const cSnap = await getDocs(cQuery);
        if (cancelled) return;
        const loaded: LessonData[] = [];
        cSnap.forEach((docSnap) => {
          const d = docSnap.data();
          const payload = (d.contentPayload || {}) as Partial<LessonData>;
          loaded.push({
            id: docSnap.id,
            subjectId: (d.subjectId as SubjectId) || 'english',
            term: (d.term as LessonData['term']) || 'Term 1',
            unitNumber: Number(d.unitNumber) || 1,
            title: String(d.title || ''),
            titleSi: String(d.titleSi || ''),
            overview: String(d.overview || ''),
            overviewSi: String(d.overviewSi || ''),
            fileName: String(d.fileName || ''),
            imageCount: Number(d.imageCount) || 0,
            pageRange: String(payload.pageRange || ''),
            isCustom: true,
            readingPassage: String(d.readingPassage || ''),
            speakingPrompt: String(d.speakingPrompt || ''),
            sections: Array.isArray(payload.sections) ? payload.sections : [],
            notes: Array.isArray(payload.notes) ? payload.notes : [],
            activities: Array.isArray(payload.activities) ? payload.activities : [],
            vocabulary: Array.isArray(payload.vocabulary) ? payload.vocabulary : [],
            examples: Array.isArray(payload.examples) ? payload.examples : [],
            homework: Array.isArray(payload.homework) ? payload.homework : [],
            mcqs: Array.isArray(payload.mcqs) ? payload.mcqs : [],
            practicalTask: payload.practicalTask || {
              title: 'Practice Task',
              prompt: 'Review the key points from this chapter.',
              instructionSi: 'මේ පාඩමේ වැදගත් කරුණු ලියන්න.',
            },
          });
        });
        setCustomLessons(loaded);
      } catch (err) {
        if (cancelled) return;
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/customLessons`);
      }

      // 6. Game Scores
      try {
        const gQuery = query(
          collection(db, 'users', uid, 'gameScores'),
          where('uid', '==', uid),
          limit(20)
        );
        const gSnap = await getDocs(gQuery);
        if (cancelled) return;
        const scores: Record<string, GameScore> = {};
        gSnap.forEach((docSnap) => {
          const d = docSnap.data();
          scores[docSnap.id] = {
            gameId: docSnap.id,
            bestScore: Number(d.bestScore) || 0,
            gamesPlayed: Number(d.gamesPlayed) || 0,
          };
        });
        setGameScores((local) => mergeGameScores(local, scores));
      } catch (err) {
        if (cancelled) return;
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/gameScores`);
      }
    }

    loadUserData().catch((err) => {
      if (cancelled) return;
      console.error('Data load error:', err);
      showToast(describeFirestoreError(err));
    });

    // Tutor adaptive memory: merge cloud copy (if any) into on-device memory.
    void (async () => {
      try {
        const snap = await getDoc(doc(db, 'users', uid, 'tutorMemory', 'main'));
        if (cancelled || !snap.exists()) return;
        const cloud = snap.data() as Partial<TutorMemory>;
        const merged = mergeTutorMemory(loadTutorMemory(), {
          askedTopics: cloud.askedTopics || {},
          srs: Array.isArray(cloud.srs) ? cloud.srs : [],
          sessions: Number(cloud.sessions) || 0,
          lastSessionAt: Number(cloud.lastSessionAt) || 0,
          quizCorrect: Number(cloud.quizCorrect) || 0,
          quizTotal: Number(cloud.quizTotal) || 0,
        });
        saveTutorMemory(merged);
      } catch {
        // Rules may not allow tutorMemory yet; on-device memory still works.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, user, showToast]);

  // Daily study push notification check (when app stays open/installed)
  useEffect(() => {
    if (!profile.notificationsEnabled) return;
    const interval = window.setInterval(() => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const sentKey = `hs_notified_${getTodayKey()}`;
      if (currentHHMM === profile.reminderTime && !localStorage.getItem(sentKey)) {
        localStorage.setItem(sentKey, '1');
        sendStudyNotification(
          `Hello ${profile.studentName}! Study Time`,
          `Today's target: ${todayStat.questionsAnswered}/${profile.dailyTarget} questions done. Let's finish strong!`
        );
      }
    }, 30000);
    return () => window.clearInterval(interval);
  }, [profile.notificationsEnabled, profile.reminderTime, profile.studentName, profile.dailyTarget, todayStat.questionsAnswered]);

  // Lesson data (~4.5 MB) loads as its own chunk after first paint; the
  // splash/premium shell shows immediately on a phone.
  const [builtinLessons, setBuiltinLessons] = useState<LessonData[]>([]);
  useEffect(() => {
    let cancelled = false;
    void import('./data/syllabus').then((m) => {
      if (!cancelled) setBuiltinLessons(m.BUILTIN_LESSONS);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const allLessons = useMemo(
    () => [...builtinLessons, ...customLessons],
    [builtinLessons, customLessons]
  );

  const handleSignIn = async () => {
    try {
      // Lifetime persistence must be set BEFORE sign-in.
      await authPersistenceReady;
      if (shouldUseRedirectSignIn()) {
        // iOS Safari / installed PWA: popups fail, redirect survives.
        showToast('Google එකට යනවා… ආපහු ආවම login එක save වෙලා තියෙයි.');
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      await signInWithPopup(auth, googleProvider);
      showToast('ආයුබෝවන්! Login එක save වුණා. Sign out කරනකම් login එක තියෙනවා. · Signed in for good.');
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          showToast(describeAuthError(redirectErr));
          return;
        }
      }
      showToast(describeAuthError(err));
    }
  };

  // The ONLY sign-out in the app: this explicit button. Session otherwise
  // persists for life (browserLocalPersistence) across reload/app close.
  const handleSignOut = async () => {
    const ok = window.confirm(
      'Sign out කරන්නද? Login එක අයින් වෙනවා, ආයෙත් Google එකෙන් sign in වෙන්න ඕනෑ.\nSign out? You will need to sign in again.'
    );
    if (!ok) return;
    await signOut(auth);
    setUser(null);
    showToast('Sign out වුණා. · Signed out.');
  };

  const handleTutorMemoryChange = useCallback(
    (memory: TutorMemory) => {
      if (!user) return;
      // Best-effort mirror; if Firestore rules don't allow tutorMemory yet,
      // on-device memory still works and nothing breaks.
      void setDoc(
        doc(db, 'users', user.uid, 'tutorMemory', 'main'),
        { uid: user.uid, ...memory, updatedAt: serverTimestamp() },
        { merge: true }
      ).catch(() => undefined);
    },
    [user]
  );

  const openParentDashboard = useCallback(() => {
    if (parentUnlocked) setParentDashboardOpen(true);
    else requestUnlock(() => setParentDashboardOpen(true));
  }, [parentUnlocked, requestUnlock]);

  const handleSaveProfile = async (updates: Partial<UserProfile>) => {
    // Only persist editable preferences here. XP, streak and lastStudyDate are
    // owned by answer recording; writing render-time copies from this form can
    // otherwise overwrite a concurrent answer transaction.
    const sanitized = {
      studentName: String(updates.studentName ?? profile.studentName).slice(0, 80),
      grade: String(updates.grade ?? profile.grade).slice(0, 20),
      dailyTarget: Math.min(100, Math.max(5, Math.round(Number(updates.dailyTarget ?? profile.dailyTarget) || 15))),
      voiceSpeed: Math.min(2, Math.max(0.5, Number(updates.voiceSpeed ?? profile.voiceSpeed) || 1)),
      reminderTime: String(updates.reminderTime ?? profile.reminderTime).slice(0, 16),
      notificationsEnabled: Boolean(updates.notificationsEnabled ?? profile.notificationsEnabled),
    };
    setProfile((current) => ({ ...current, ...sanitized }));

    if (!user) {
      showToast('Saved locally! Sign in with Google to sync across devices.');
      return;
    }
    try {
      await setDoc(doc(db, 'users', user.uid), {
        ...sanitized,
        updatedAt: serverTimestamp(),
      }, { merge: true });
      showToast('Settings saved to Firebase!');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const handleEnableNotifications = async () => {
    const perm = await requestStudyNotificationPermission();
    if (perm === 'granted') {
      await handleSaveProfile({ notificationsEnabled: true });
      await sendStudyNotification(
        `Hello ${profile.studentName}!`,
        `Daily study reminders are now active at ${profile.reminderTime}.`
      );
      showToast('Push notifications enabled!');
    } else {
      showToast('Please allow notifications in your browser settings.');
    }
  };

  const handleTestPush = async () => {
    const ok = await sendStudyNotification(
      `Hello ${profile.studentName} — Study Check!`,
      `You've completed ${todayStat.questionsAnswered}/${profile.dailyTarget} questions today. Keep going!`
    );
    if (ok) showToast('Test notification sent!');
    else showToast('Enable notifications first to test reminders.');
  };

  const handleRecordAnswer = async (params: {
    lesson: LessonData;
    correct: boolean;
    topicTitle: string;
    question: string;
    explanationSi: string;
  }) => {
    const todayKey = getTodayKey();
    const answerUser = user;
    const topicId = safeId(`${params.lesson.subjectId}-${params.topicTitle}`);
    const xpEarned = params.correct ? 15 : 5;

    // Keep the UI responsive; the transaction below reconciles these values
    // against the latest server state so rapid answers/tabs cannot lose counts.
    setTodayStat((current) => {
      const questionsAnswered = current.dateKey === todayKey ? current.questionsAnswered + 1 : 1;
      const correctCount = (current.dateKey === todayKey ? current.correctCount : 0) + (params.correct ? 1 : 0);
      return {
        dateKey: todayKey,
        questionsAnswered,
        correctCount,
        targetMet: questionsAnswered >= profile.dailyTarget,
      };
    });
    setProfile((current) => ({
      ...current,
      xp: current.xp + xpEarned,
      streak: current.lastStudyDate === todayKey ? current.streak : current.streak + 1,
      lastStudyDate: todayKey,
    }));
    setWeakTopics((current) => {
      const existing = current.find((item) => item.topicId === topicId);
      if (!params.correct) {
        const next: WeakTopic = {
          topicId,
          subjectId: params.lesson.subjectId,
          lessonId: params.lesson.id,
          topicTitle: params.topicTitle.slice(0, 160),
          lastMistakeQuestion: params.question.slice(0, 600),
          lastExplanationSi: params.explanationSi.slice(0, 2000),
          wrongCount: (existing?.wrongCount || 0) + 1,
          correctStreak: 0,
          resolved: false,
        };
        return [next, ...current.filter((item) => item.topicId !== topicId)];
      }
      if (!existing || existing.resolved) return current;
      const correctStreak = existing.correctStreak + 1;
      const next = { ...existing, correctStreak, resolved: correctStreak >= 2 };
      return current.map((item) => item.topicId === topicId ? next : item);
    });

    if (!answerUser) return;

    const dailyRef = doc(db, 'users', answerUser.uid, 'dailyStats', todayKey);
    const userRef = doc(db, 'users', answerUser.uid);
    const weakRef = doc(db, 'users', answerUser.uid, 'weakTopics', topicId);

    try {
      const result = await runTransaction(db, async (transaction) => {
        const [dailySnap, userSnap, weakSnap] = await Promise.all([
          transaction.get(dailyRef),
          transaction.get(userRef),
          transaction.get(weakRef),
        ]);

        const dailyData = dailySnap.exists() ? dailySnap.data() : {};
        const userData = userSnap.exists() ? userSnap.data() : {};
        const weakData = weakSnap.exists() ? weakSnap.data() : null;

        const questionsAnswered = (Number(dailyData.questionsAnswered) || 0) + 1;
        const correctCount = (Number(dailyData.correctCount) || 0) + (params.correct ? 1 : 0);
        const dailyTarget = Math.max(1, Number(userData.dailyTarget) || profile.dailyTarget);
        const targetMet = questionsAnswered >= dailyTarget;
        const xp = (Number(userData.xp) || 0) + xpEarned;
        const previousStreak = Number(userData.streak) || 0;
        const streak = userData.lastStudyDate === todayKey ? previousStreak : previousStreak + 1;

        transaction.set(dailyRef, {
          uid: answerUser.uid,
          dateKey: todayKey,
          questionsAnswered,
          correctCount,
          targetMet,
          updatedAt: serverTimestamp(),
        }, { merge: true });
        transaction.set(userRef, {
          xp,
          streak,
          lastStudyDate: todayKey,
          updatedAt: serverTimestamp(),
        }, { merge: true });

        let savedWeak: WeakTopic | null = null;
        if (!params.correct) {
          savedWeak = {
            topicId,
            subjectId: params.lesson.subjectId,
            lessonId: params.lesson.id,
            topicTitle: params.topicTitle.slice(0, 160),
            lastMistakeQuestion: params.question.slice(0, 600),
            lastExplanationSi: params.explanationSi.slice(0, 2000),
            wrongCount: (Number(weakData?.wrongCount) || 0) + 1,
            correctStreak: 0,
            resolved: false,
          };
        } else if (weakData && !Boolean(weakData.resolved)) {
          const correctStreak = (Number(weakData.correctStreak) || 0) + 1;
          savedWeak = {
            topicId,
            subjectId: String(weakData.subjectId || params.lesson.subjectId),
            lessonId: String(weakData.lessonId || params.lesson.id),
            topicTitle: String(weakData.topicTitle || params.topicTitle).slice(0, 160),
            lastMistakeQuestion: String(weakData.lastMistakeQuestion || ''),
            lastExplanationSi: String(weakData.lastExplanationSi || ''),
            wrongCount: Number(weakData.wrongCount) || 0,
            correctStreak,
            resolved: correctStreak >= 2,
          };
        }

        if (savedWeak) {
          transaction.set(weakRef, {
            uid: answerUser.uid,
            ...savedWeak,
            updatedAt: serverTimestamp(),
          }, { merge: true });
        }

        return {
          stat: { dateKey: todayKey, questionsAnswered, correctCount, targetMet },
          xp,
          streak,
          savedWeak,
        };
      });

      if (activeUidRef.current !== answerUser.uid) return;
      setTodayStat(result.stat);
      setProfile((current) => ({
        ...current,
        xp: result.xp,
        streak: result.streak,
        lastStudyDate: todayKey,
      }));
      if (result.savedWeak) {
        setWeakTopics((current) => [
          result.savedWeak!,
          ...current.filter((item) => item.topicId !== topicId),
        ]);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${answerUser.uid}/dailyStats/${todayKey}`);
      showToast('Answer saved on screen, but cloud sync failed. Please reconnect and try again.');
    }
  };

  const handleUpdateSkillScore = async (
    lesson: LessonData,
    skill: 'mcq' | 'practical' | 'speaking' | 'reading',
    score: number
  ) => {
    const cleanScore = Math.min(100, Math.max(0, Math.round(score)));
    const lessonKey = safeId(lesson.id);
    const previous = progressMap[lesson.id] || {
      lessonId: lesson.id,
      subjectId: lesson.subjectId,
      completed: false,
      mcqBest: 0,
      practicalBest: 0,
      speakingBest: 0,
      readingBest: 0,
      attemptsCount: 0,
      masteryPercent: 0,
    };
    const optimistic: LessonProgress = {
      ...previous,
      mcqBest: skill === 'mcq' ? Math.max(previous.mcqBest, cleanScore) : previous.mcqBest,
      practicalBest: skill === 'practical' ? Math.max(previous.practicalBest, cleanScore) : previous.practicalBest,
      speakingBest: skill === 'speaking' ? Math.max(previous.speakingBest, cleanScore) : previous.speakingBest,
      readingBest: skill === 'reading' ? Math.max(previous.readingBest, cleanScore) : previous.readingBest,
      attemptsCount: previous.attemptsCount + 1,
    };
    optimistic.masteryPercent = Math.round(
      (optimistic.mcqBest + optimistic.practicalBest + optimistic.speakingBest + optimistic.readingBest) / 4
    );
    optimistic.completed = optimistic.mcqBest >= 60 || optimistic.masteryPercent >= 50;
    setProgressMap((current) => ({ ...current, [lesson.id]: optimistic }));

    if (!user) return;
    const uid = user.uid;
    const progressRef = doc(db, 'users', uid, 'progress', lessonKey);
    try {
      // Merge against the latest server record so rapid attempts or multiple
      // devices cannot lose a higher skill score or undercount attempts.
      const saved = await runTransaction(db, async (transaction) => {
        const snapshot = await transaction.get(progressRef);
        const data = snapshot.exists() ? snapshot.data() : {};
        const next: LessonProgress = {
          lessonId: lessonKey,
          subjectId: lesson.subjectId,
          completed: false,
          mcqBest: Math.max(Number(data.mcqBest) || 0, skill === 'mcq' ? cleanScore : 0),
          practicalBest: Math.max(Number(data.practicalBest) || 0, skill === 'practical' ? cleanScore : 0),
          speakingBest: Math.max(Number(data.speakingBest) || 0, skill === 'speaking' ? cleanScore : 0),
          readingBest: Math.max(Number(data.readingBest) || 0, skill === 'reading' ? cleanScore : 0),
          attemptsCount: (Number(data.attemptsCount) || 0) + 1,
          masteryPercent: 0,
        };
        next.masteryPercent = Math.round(
          (next.mcqBest + next.practicalBest + next.speakingBest + next.readingBest) / 4
        );
        next.completed = next.mcqBest >= 60 || next.masteryPercent >= 50;
        transaction.set(progressRef, {
          uid,
          ...next,
          updatedAt: serverTimestamp(),
        });
        return next;
      });
      setProgressMap((current) => ({
        ...current,
        [lesson.id]: {
          ...saved,
          mcqBest: Math.max(current[lesson.id]?.mcqBest || 0, saved.mcqBest),
          practicalBest: Math.max(current[lesson.id]?.practicalBest || 0, saved.practicalBest),
          speakingBest: Math.max(current[lesson.id]?.speakingBest || 0, saved.speakingBest),
          readingBest: Math.max(current[lesson.id]?.readingBest || 0, saved.readingBest),
          attemptsCount: Math.max(current[lesson.id]?.attemptsCount || 0, saved.attemptsCount),
        },
      }));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}/progress/${lessonKey}`);
    }
  };

  const handleSaveGameScore = async (gameId: string, score: number) => {
    const id = safeId(gameId);
    const normalizedScore = Number.isFinite(score) ? Math.max(0, Math.round(score)) : 0;

    // Update the visible score immediately; use the latest state rather than a
    // render-time snapshot so two game completions cannot overwrite each other.
    setGameScores((current) => {
      const previous = current[id] || { gameId: id, bestScore: 0, gamesPlayed: 0 };
      return {
        ...current,
        [id]: {
          gameId: id,
          bestScore: Math.max(previous.bestScore, normalizedScore),
          gamesPlayed: previous.gamesPlayed + 1,
        },
      };
    });

    if (!user) return;
    const uid = user.uid;
    const scoreRef = doc(db, 'users', uid, 'gameScores', id);
    try {
      // Firestore transactions prevent concurrent rounds/devices from losing
      // a game count or replacing a higher personal-best score.
      const saved = await runTransaction(db, async (transaction) => {
        const snapshot = await transaction.get(scoreRef);
        const data = snapshot.exists() ? snapshot.data() : {};
        const bestScore = Math.max(Number(data.bestScore) || 0, normalizedScore);
        const gamesPlayed = (Number(data.gamesPlayed) || 0) + 1;
        transaction.set(scoreRef, {
          uid,
          gameId: id,
          bestScore,
          gamesPlayed,
          updatedAt: serverTimestamp(),
        });
        return { bestScore, gamesPlayed };
      });
      setGameScores((current) => ({
        ...current,
        [id]: {
          gameId: id,
          bestScore: Math.max(current[id]?.bestScore || 0, saved.bestScore),
          gamesPlayed: Math.max(current[id]?.gamesPlayed || 0, saved.gamesPlayed),
        },
      }));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}/gameScores/${id}`);
    }
  };

  const openLesson = (lesson: LessonData, tab: LessonTab = 'notes') => {
    setSelectedLesson(lesson);
    setLessonTab(tab);
    setView('lesson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'subjects', label: 'Subjects', icon: BookOpen },
    { id: 'games', label: 'Games', icon: Gamepad2 },
    { id: 'profile', label: 'Settings', icon: Settings },
  ];

  const activeNav = view === 'lesson' || view === 'practice' ? 'subjects' : view;

  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#443B30] flex">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-[#FFFEFA] border-r border-[#F0E7D9] p-5 z-30">
        <button
          onClick={() => setView('dashboard')}
          className="flex items-center gap-3 px-2 py-1 text-left cursor-pointer"
        >
          <img
            src={APP_LOGO}
            alt="Hello Sachee logo"
            className="w-9 h-9 rounded-xl object-cover shrink-0"
          />
          <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            Hello Sachee
          </span>
        </button>

        <nav className="mt-8 space-y-1 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setView(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`w-full flex items-center gap-3 px-3.5 min-h-[44px] rounded-xl text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#FFF0D0] text-[#B36D21] shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <button
            type="button"
            onClick={() => setTeacherOpen(true)}
            className="w-full flex items-center justify-center gap-2 min-h-[44px] px-3.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition cursor-pointer whitespace-nowrap"
          >
            <Mic className="w-4 h-4 shrink-0" />
            <span className="sinhala-text">හඬ ගුරුතුමා</span>
          </button>
          <button
            type="button"
            onClick={openParentDashboard}
            className={`w-full flex items-center justify-center gap-2 min-h-[44px] px-3.5 rounded-xl text-sm font-semibold transition cursor-pointer whitespace-nowrap border ${
              parentUnlocked
                ? 'bg-violet-600 text-white border-violet-600'
                : 'bg-violet-50 text-violet-800 border-violet-200 hover:bg-violet-100'
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span className="sinhala-text">දෙමාපිය · Parent</span>
          </button>
          <PWAInstallButton />
          <div className="px-2">
            <p className="text-xs font-semibold text-slate-900">{profile.studentName}</p>
            <p className="text-[11px] text-slate-500">
              {profile.grade} · {todayStat.questionsAnswered}/{profile.dailyTarget} today
            </p>
            <p className="text-[11px] font-semibold text-slate-500 sinhala-text">
              {user
                ? `Login save වෙලා ✓ ${user.email || ''}`
                : 'Guest mode — Google login එකෙන් sync කරන්න'}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen w-full">
        {/* Mobile Compact Top App Bar (52px) */}
        <header className="lg:hidden sticky top-0 z-30 min-h-[56px] pt-[env(safe-area-inset-top)] bg-[#FFFEFA]/95 backdrop-blur-md border-b border-[#F0E7D9] px-4 flex items-center justify-between gap-3">
          <button
            onClick={() => setView('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
          >
            <img
              src={APP_LOGO}
              alt="Hello Sachee"
              className="w-7 h-7 rounded-lg object-cover shrink-0"
            />
            <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
              Hello Sachee
            </span>
          </button>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTeacherOpen(true)}
              aria-label="Open voice tutor"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-[#1D4ED8] text-white text-xs font-black hover:bg-[#1E40AF] transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Mic className="w-4 h-4 shrink-0" />
              <span className="sinhala-text">ගුරුතුමා</span>
            </button>
            <PWAInstallButton compact />
          </div>
        </header>

        {/* Scrollable Content */}
        <main key={view} className="hs-view-enter flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 pt-5 sm:pt-8 pb-28 lg:pb-12">
          <React.Suspense fallback={<ViewLoading />}>
          {view === 'dashboard' && (
            <DashboardView
              profile={profile}
              todayStat={todayStat}
              lessons={allLessons}
              progressMap={progressMap}
              weakTopics={weakTopics}
              voiceSpeed={profile.voiceSpeed}
              isSignedIn={!!user}
              onSignIn={handleSignIn}
              onOpenLesson={openLesson}
              onNavigate={setView}
              onEnableNotifications={profile.notificationsEnabled ? handleTestPush : handleEnableNotifications}
              onToast={showToast}
            />
          )}

          {view === 'subjects' && (
            <SubjectsView
              lessons={allLessons}
              progressMap={progressMap}
              voiceSpeed={profile.voiceSpeed}
              onOpenLesson={(l) => openLesson(l, 'notes')}
              onToast={showToast}
            />
          )}

          {view === 'lesson' && selectedLesson && (
            <LessonView
              lesson={selectedLesson}
              initialTab={lessonTab}
              voiceSpeed={profile.voiceSpeed}
              weakTopicTitles={weakTopics.filter((w) => !w.resolved).map((w) => w.topicTitle)}
              onBack={() => setView('subjects')}
              onOpenTeacher={() => setTeacherOpen(true)}
              onRecordAnswer={handleRecordAnswer}
              onUpdateSkillScore={handleUpdateSkillScore}
              onToast={showToast}
            />
          )}

          {view === 'games' && (
            <MemoryGamesView
              lessons={allLessons}
              gameScores={gameScores}
              voiceSpeed={profile.voiceSpeed}
              onSaveGameScore={handleSaveGameScore}
              onToast={showToast}
            />
          )}

          {view === 'profile' && (
            <ProfileView
              profile={profile}
              userEmail={user?.email}
              isSignedIn={!!user}
              onSaveProfile={handleSaveProfile}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onEnableNotifications={handleEnableNotifications}
              onTestPush={handleTestPush}
            />
          )}
          </React.Suspense>
        </main>
      </div>

      {/* Mobile Bottom Thumb-Zone Tab Bar (64px) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFEFA]/95 backdrop-blur-md border-t border-[#F0E7D9] shadow-[0_-8px_28px_rgba(92,70,39,0.08)] pb-safe">
        <div className="grid grid-cols-5 h-16 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setView(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-current={active ? 'page' : undefined}
                className="flex flex-col items-center justify-center min-h-[56px] transition cursor-pointer"
              >
                <span
                  className={`flex flex-col items-center justify-center rounded-2xl px-3.5 py-1.5 transition ${
                    active ? 'bg-[#FFF0D0] text-[#B36D21]' : 'text-slate-500'
                  }`}
                >
                  <Icon className="w-[21px] h-[21px]" />
                  <span className="text-[10px] font-bold mt-0.5 tracking-tight">{item.label}</span>
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={openParentDashboard}
            aria-label="Parent Mode"
            className="flex flex-col items-center justify-center min-h-[56px] transition cursor-pointer"
          >
            <span
              className={`flex flex-col items-center justify-center rounded-2xl px-3.5 py-1.5 transition ${
                parentUnlocked ? 'bg-violet-600 text-white' : 'text-violet-700'
              }`}
            >
              <ShieldCheck className="w-[21px] h-[21px]" />
              <span className="text-[10px] font-bold mt-0.5 tracking-tight sinhala-text">දෙමාපිය</span>
            </span>
          </button>
        </div>
      </nav>

      <SinhalaVoicePrompt />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-16 lg:top-6 right-4 z-50 max-w-sm rounded-2xl bg-slate-900 text-white px-4 py-3 shadow-xl flex items-center justify-between gap-3 text-xs font-medium">
          <span>{toast}</span>
          <button onClick={() => setToast(null)} className="text-slate-400 hover:text-white cursor-pointer" aria-label="Dismiss">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <React.Suspense fallback={null}>
        {teacherOpen && (
          <VoiceTutor
            isOpen={teacherOpen}
            onClose={() => setTeacherOpen(false)}
            studentName={profile.studentName}
            activeLesson={view === 'lesson' ? selectedLesson : null}
            lessons={allLessons}
            weakTopics={weakTopics}
            voiceSpeed={profile.voiceSpeed}
            onOpenLesson={(lesson) => {
              setTeacherOpen(false);
              openLesson(lesson, 'notes');
            }}
            onToast={showToast}
            onMemoryChange={handleTutorMemoryChange}
          />
        )}
        {parentDashboardOpen && (
          <ParentDashboard
            open={parentDashboardOpen}
            onClose={() => setParentDashboardOpen(false)}
            profile={profile}
            todayStat={todayStat}
            lessons={allLessons}
            progressMap={progressMap}
            weakTopics={weakTopics}
            gameScores={gameScores}
            accountEmail={user?.email || null}
            onOpenLesson={(lesson) => {
              setParentDashboardOpen(false);
              openLesson(lesson, 'notes');
            }}
          />
        )}
      </React.Suspense>

      <OfflineIndicator />
    </div>
  );
}
