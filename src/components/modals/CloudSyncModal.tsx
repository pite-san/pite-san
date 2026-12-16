import { FormEvent, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  LogIn,
  LogOut,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../../services/firebase';
import { Translations } from '../../i18n/translations';
import { GlassModal } from '../ui/GlassModal';

interface CloudSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  syncStatus: 'local' | 'syncing' | 'synced' | 'offline';
  t: Translations;
}

export function CloudSyncModal({
  isOpen,
  onClose,
  user,
  syncStatus,
  t,
}: CloudSyncModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleGoogleSignIn = async () => {
    if (!auth || !googleProvider) return;
    setError('');
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed');
    } finally {
      setBusy(false);
    }
  };

  const handleEmailAuth = async (e: FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setError('');
    setBusy(true);
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    setBusy(true);
    try {
      await signOut(auth);
    } finally {
      setBusy(false);
    }
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title={t.cloudAuthTitle}
      subtitle={t.cloudAuthSubtitle}
      maxWidthClass="max-w-md"
    >
      {!isFirebaseConfigured ? (
        <div className="space-y-4">
          <div className="neu-inset rounded-2xl p-4 flex items-start gap-3">
            <span className="neu-icon-well w-10 h-10 rounded-xl flex items-center justify-center text-amber-600 shrink-0">
              <CloudOff className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                {t.cloudNotConfiguredTitle}
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {t.cloudNotConfiguredDesc}
              </p>
            </div>
          </div>

          <pre className="neu-inset rounded-2xl p-3.5 text-[11px] text-slate-700 overflow-x-auto leading-relaxed">
{`VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...`}
          </pre>
        </div>
      ) : user ? (
        <div className="space-y-4">
          <div className="neu-inset rounded-2xl p-4 flex items-center gap-3.5">
            <span className="neu-icon-well w-11 h-11 rounded-2xl flex items-center justify-center text-emerald-600 shrink-0">
              <Cloud className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-xs text-slate-500">{t.signedInAs}</div>
              <div className="text-sm font-bold text-slate-800 truncate">
                {user.displayName || user.email || user.uid}
              </div>
              {user.email && user.displayName && (
                <div className="text-xs text-slate-500 truncate">{user.email}</div>
              )}
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100/80 text-emerald-700 flex items-center gap-1 shrink-0">
              <CheckCircle2 className="w-3 h-3" />
              <span>
                {syncStatus === 'syncing'
                  ? t.cloudSyncing
                  : syncStatus === 'offline'
                  ? t.cloudOffline
                  : t.cloudSynced}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-sky-50/75 border border-sky-200/70 text-xs text-sky-800">
            <ShieldCheck className="w-4 h-4 shrink-0 text-sky-600" />
            <span>{t.syncOfflineCacheNote}</span>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            disabled={busy}
            onClick={handleSignOut}
            className="neu-btn w-full py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold text-rose-600 flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.signOutBtn}</span>
          </motion.button>
        </div>
      ) : (
        <div className="space-y-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            disabled={busy}
            onClick={handleGoogleSignIn}
            className="neu-btn w-full py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold text-slate-800 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Cloud className="w-4 h-4 text-sky-600" />
            <span>{t.continueWithGoogle}</span>
          </motion.button>

          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <span className="flex-1 h-px bg-slate-300/60" />
            <span>OR</span>
            <span className="flex-1 h-px bg-slate-300/60" />
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t.emailLabel}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full neu-inset rounded-2xl pl-10 pr-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t.passwordLabel}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full neu-inset rounded-2xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
              />
            </div>

            {error && (
              <div className="px-3 py-2 rounded-xl bg-rose-100/80 text-rose-700 text-xs font-medium">
                {error}
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              type="submit"
              disabled={busy}
              className="neu-btn-primary w-full py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{isSignUp ? t.createAccountBtn : t.signInBtn}</span>
            </motion.button>
          </form>

          <button
            type="button"
            onClick={() => {
              setIsSignUp((prev) => !prev);
              setError('');
            }}
            className="w-full text-center text-xs font-semibold text-sky-600 hover:underline cursor-pointer"
          >
            {isSignUp ? t.switchToSignIn : t.switchToSignUp}
          </button>
        </div>
      )}
    </GlassModal>
  );
}
