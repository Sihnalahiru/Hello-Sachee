import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { KeyRound, Lock, ShieldCheck, X } from 'lucide-react';

/**
 * Parent Mode gate.
 *
 * Student mode is the default on every launch: answers, explanations,
 * solutions and model answers are hidden. A parent sets a 4-digit PIN on
 * first use and unlocks Parent Mode to view them.
 *
 * Honest limits: this is a kid-deterrent gate on a static app, not real
 * security. The PIN is stored salted+hashed (SHA-256) in localStorage and
 * the unlocked state lives only in memory (app close = locked, plus a
 * 5-minute inactivity auto-lock), but answer data still exists inside the
 * JS bundle for anyone technical enough to look.
 */

const PIN_STORAGE_KEY = 'hs-parent-pin-v1';
const AUTO_LOCK_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 30 * 1000;

interface StoredPin {
  salt: string;
  hash: string;
}

interface ParentModeContextValue {
  parentUnlocked: boolean;
  hasPin: boolean;
  /** Open the PIN modal. onSuccess runs after a successful unlock. */
  requestUnlock: (onSuccess?: () => void) => void;
  lockParentMode: () => void;
  /** App tells the gate which account is signed in (for PIN reset). */
  setAccountEmail: (email: string | null) => void;
  accountEmail: string | null;
  /** Change PIN while unlocked. Returns error message or null. */
  changePin: (currentPin: string, nextPin: string) => Promise<string | null>;
}

const ParentModeContext = createContext<ParentModeContextValue>({
  parentUnlocked: false,
  hasPin: false,
  requestUnlock: () => {},
  lockParentMode: () => {},
  setAccountEmail: () => {},
  accountEmail: null,
  changePin: async () => 'Parent Mode is not ready.',
});

export function useParentMode(): ParentModeContextValue {
  return useContext(ParentModeContext);
}

function loadStoredPin(): StoredPin | null {
  try {
    const raw = localStorage.getItem(PIN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredPin;
    if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

async function hashPin(pin: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${pin}:hello-sachee-parent`);
  if (crypto?.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Very old browser fallback: simple FNV-style obfuscation (deterrent only).
  let h1 = 0x811c9dc5;
  for (const byte of data) {
    h1 ^= byte;
    h1 = Math.imul(h1, 0x01000193);
  }
  return `fnv-${(h1 >>> 0).toString(16)}`;
}

function newSalt(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function storePin(pin: string): Promise<void> {
  const salt = newSalt();
  const hash = await hashPin(pin, salt);
  localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify({ salt, hash } satisfies StoredPin));
}

async function verifyPin(pin: string): Promise<boolean> {
  const stored = loadStoredPin();
  if (!stored) return false;
  return (await hashPin(pin, stored.salt)) === stored.hash;
}

type ModalStep = 'enter' | 'set' | 'confirm' | 'reset';

export const ParentModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [hasPin, setHasPin] = useState<boolean>(() => loadStoredPin() !== null);
  const [accountEmail, setAccountEmailState] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [step, setStep] = useState<ModalStep>('enter');
  const [pin, setPin] = useState('');
  const [firstPin, setFirstPin] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(0);
  const successRef = useRef<(() => void) | null>(null);
  const lastActivityRef = useRef(Date.now());

  const lockParentMode = useCallback(() => {
    setParentUnlocked(false);
  }, []);

  const setAccountEmail = useCallback((email: string | null) => {
    setAccountEmailState(email);
  }, []);

  const requestUnlock = useCallback((onSuccess?: () => void) => {
    successRef.current = onSuccess || null;
    setPin('');
    setFirstPin('');
    setResetEmail('');
    setError(null);
    setStep(loadStoredPin() ? 'enter' : 'set');
    setModalOpen(true);
  }, []);

  const finishUnlock = useCallback(() => {
    setParentUnlocked(true);
    setHasPin(true);
    setAttempts(0);
    lastActivityRef.current = Date.now();
    setModalOpen(false);
    setPin('');
    const cb = successRef.current;
    successRef.current = null;
    cb?.();
  }, []);

  // Auto-lock after inactivity while unlocked. Unlocked state is memory-only,
  // so closing the app always returns to student mode.
  useEffect(() => {
    if (!parentUnlocked) return;
    lastActivityRef.current = Date.now();
    const bump = () => {
      lastActivityRef.current = Date.now();
    };
    const events: (keyof WindowEventMap)[] = ['pointerdown', 'keydown', 'touchstart'];
    events.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    const timer = window.setInterval(() => {
      if (Date.now() - lastActivityRef.current > AUTO_LOCK_MS) {
        setParentUnlocked(false);
      }
    }, 15000);
    return () => {
      events.forEach((e) => window.removeEventListener(e, bump));
      window.clearInterval(timer);
    };
  }, [parentUnlocked]);

  const submitPin = useCallback(async () => {
    if (busy) return;
    if (!/^\d{4}$/.test(pin)) {
      setError('PIN එක ඉලක්කම් 4ක් වෙන්න ඕනෑ. · PIN must be 4 digits.');
      return;
    }
    if (Date.now() < lockoutUntil) {
      setError('ටිකක් ඉන්න… තත්පර 30කින් නැවත උත්සාහ කරන්න. · Too many tries — wait 30 seconds.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (step === 'set') {
        setFirstPin(pin);
        setPin('');
        setStep('confirm');
        return;
      }
      if (step === 'confirm') {
        if (pin !== firstPin) {
          setError('PIN දෙක ගැළපෙන්නේ නැහැ. නැවත දාන්න. · PINs do not match. Try again.');
          setPin('');
          setFirstPin('');
          setStep('set');
          return;
        }
        await storePin(pin);
        finishUnlock();
        return;
      }
      // step === 'enter'
      if (await verifyPin(pin)) {
        finishUnlock();
      } else {
        const next = attempts + 1;
        setAttempts(next);
        setPin('');
        if (next >= MAX_ATTEMPTS) {
          setLockoutUntil(Date.now() + LOCKOUT_MS);
          setAttempts(0);
          setError('වැරදි PIN ගොඩක්. තත්පර 30ක් ඉන්න. · Too many wrong PINs — wait 30 seconds.');
        } else {
          setError('වැරදි PIN එකක්. · Wrong PIN.');
        }
      }
    } finally {
      setBusy(false);
    }
  }, [busy, pin, step, firstPin, attempts, lockoutUntil, finishUnlock]);

  const submitReset = useCallback(async () => {
    // Reset path so the family is never locked out forever: type the signed-in
    // Google account email exactly, then set a fresh PIN. If nobody is signed
    // in, the documented local reset is clearing this site's browser data.
    if (!accountEmail) {
      setError(
        'මුලින්ම Google account එකෙන් sign in වෙන්න. නැත්නම් browser එකේ මේ site එකේ data clear කරන්න. · Sign in with Google first, or clear this site’s browser data to reset.'
      );
      return;
    }
    if (resetEmail.trim().toLowerCase() !== accountEmail.trim().toLowerCase()) {
      setError('Email එක ගැළපෙන්නේ නැහැ. · That email does not match the signed-in account.');
      return;
    }
    localStorage.removeItem(PIN_STORAGE_KEY);
    setHasPin(false);
    setResetEmail('');
    setPin('');
    setError(null);
    setStep('set');
  }, [accountEmail, resetEmail]);

  const changePin = useCallback(
    async (currentPin: string, nextPin: string): Promise<string | null> => {
      if (!parentUnlocked) return 'Parent Mode is locked.';
      if (!/^\d{4}$/.test(nextPin)) return 'අලුත් PIN එක ඉලක්කම් 4ක් වෙන්න ඕනෑ. · New PIN must be 4 digits.';
      if (!(await verifyPin(currentPin))) return 'වත්මන් PIN එක වැරදියි. · Current PIN is wrong.';
      await storePin(nextPin);
      setHasPin(true);
      return null;
    },
    [parentUnlocked]
  );

  const value = useMemo<ParentModeContextValue>(
    () => ({
      parentUnlocked,
      hasPin,
      requestUnlock,
      lockParentMode,
      setAccountEmail,
      accountEmail,
      changePin,
    }),
    [parentUnlocked, hasPin, requestUnlock, lockParentMode, setAccountEmail, accountEmail, changePin]
  );

  const titles: Record<ModalStep, { si: string; en: string }> = {
    enter: { si: 'දෙමාපිය PIN එක දාන්න', en: 'Enter Parent PIN' },
    set: { si: 'අලුත් දෙමාපිය PIN එකක් හදන්න', en: 'Create a Parent PIN' },
    confirm: { si: 'PIN එක නැවත දාන්න', en: 'Confirm Parent PIN' },
    reset: { si: 'PIN එක reset කරන්න', en: 'Reset Parent PIN' },
  };

  return (
    <ParentModeContext.Provider value={value}>
      {children}

      {parentUnlocked && (
        <div className="fixed left-1/2 top-[calc(env(safe-area-inset-top)+60px)] lg:top-4 z-40 -translate-x-1/2">
          <button
            type="button"
            onClick={lockParentMode}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-violet-700 px-4 text-xs font-black text-white shadow-lg shadow-violet-700/30 cursor-pointer"
            aria-label="Parent Mode is unlocked. Tap to lock."
          >
            <ShieldCheck className="h-4 w-4" />
            Parent Mode · උත්තර පේනවා — Lock
          </button>
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-[2px] p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Parent PIN"
        >
          <div className="w-full max-w-sm rounded-t-[28px] sm:rounded-[28px] bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl animate-scale-in">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-100 text-violet-700">
                  <KeyRound className="h-6 w-6" />
                </span>
                <div>
                  <h2 className="text-base font-black text-slate-900 sinhala-text">{titles[step].si}</h2>
                  <p className="text-xs font-semibold text-slate-500">{titles[step].en}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="grid h-11 w-11 place-items-center rounded-xl text-slate-400 hover:bg-slate-50 hover:text-slate-700 cursor-pointer"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-xs leading-5 text-slate-600 sinhala-text">
              උත්තර, විසඳුම් සහ model answers බලන්න පුළුවන් දෙමාපියන්ට විතරයි.
              Parent Mode එක විනාඩි 5කින් auto-lock වෙනවා.
            </p>

            {step === 'reset' ? (
              <div className="mt-4 space-y-3">
                <p className="text-xs leading-5 text-slate-600 sinhala-text">
                  Sign in වෙලා තියෙන Google email එක type කරන්න
                  {accountEmail ? ` (${accountEmail.replace(/(.).+(@.+)/, '$1•••$2')})` : ''}.
                  ඊට පස්සේ අලුත් PIN එකක් හදන්න පුළුවන්.
                </p>
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="parent@gmail.com"
                  autoComplete="email"
                  className="min-h-[52px] w-full rounded-2xl border border-slate-300 px-4 text-base font-semibold outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                />
                <button
                  type="button"
                  onClick={submitReset}
                  className="min-h-[52px] w-full rounded-2xl bg-violet-700 text-sm font-black text-white hover:bg-violet-800 cursor-pointer"
                >
                  Reset PIN
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep(hasPin ? 'enter' : 'set');
                    setError(null);
                  }}
                  className="min-h-[44px] w-full text-xs font-bold text-slate-500 cursor-pointer"
                >
                  ← ආපසු · Back
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="flex justify-center gap-2.5" aria-hidden="true">
                  {[0, 1, 2, 3].map((i) => (
                    <span
                      key={i}
                      className={`h-4 w-4 rounded-full border-2 ${
                        pin.length > i ? 'border-violet-700 bg-violet-700' : 'border-slate-300 bg-white'
                      }`}
                    />
                  ))}
                </div>
                <input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={4}
                  value={pin}
                  autoFocus
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void submitPin();
                  }}
                  placeholder="••••"
                  aria-label="Parent PIN, 4 digits"
                  className="min-h-[56px] w-full rounded-2xl border border-slate-300 px-4 text-center text-2xl font-black tracking-[0.5em] outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                />
                <button
                  type="button"
                  disabled={busy || pin.length !== 4}
                  onClick={() => void submitPin()}
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-violet-700 text-sm font-black text-white hover:bg-violet-800 disabled:opacity-40 cursor-pointer"
                >
                  <Lock className="h-4 w-4" />
                  {step === 'enter' ? 'Unlock Parent Mode' : step === 'set' ? 'ඊළඟට · Next' : 'PIN එක හදන්න · Set PIN'}
                </button>
                {step === 'enter' && (
                  <button
                    type="button"
                    onClick={() => {
                      setStep('reset');
                      setError(null);
                    }}
                    className="min-h-[44px] w-full text-xs font-bold text-slate-500 cursor-pointer"
                  >
                    PIN එක අමතක වුණාද? · Forgot PIN?
                  </button>
                )}
              </div>
            )}

            {error && (
              <p className="mt-3 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-800 sinhala-text" role="alert">
                {error}
              </p>
            )}
          </div>
        </div>
      )}
    </ParentModeContext.Provider>
  );
};

/**
 * Wrap any answer/explanation/solution content. Students see a locked
 * parent-only card; unlocked parents see the content.
 */
export const ParentAnswerGate: React.FC<{
  children?: React.ReactNode;
  label?: string;
}> = ({ children, label }) => {
  const { parentUnlocked, requestUnlock } = useParentMode();
  if (parentUnlocked) return <>{children}</>;
  return (
    <button
      type="button"
      onClick={() => requestUnlock()}
      className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50 px-4 text-sm font-black text-violet-800 cursor-pointer"
    >
      <Lock className="h-4 w-4 shrink-0" />
      <span className="sinhala-text">{label || 'උත්තරය දෙමාපියන්ට පමණයි'} · Parent only</span>
    </button>
  );
};
