import { FormEvent, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  Download,
  GraduationCap,
  HardDriveDownload,
  HeartPulse,
  Mail,
  Palette,
  Phone,
  RotateCcw,
  Save,
  ShieldAlert,
  Trash2,
  User as UserIcon,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { ThemeId, UserProfile } from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { GlassModal } from '../ui/GlassModal';

export interface DeleteAccountResult {
  ok: boolean;
  needsPassword?: boolean;
  error?: string;
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: Translations;
  user: User | null;
  profile: UserProfile;
  onSaveProfile: (profile: UserProfile) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  hapticEnabled: boolean;
  onToggleHaptic: () => void;
  theme: ThemeId;
  onChangeTheme: (theme: ThemeId) => void;
  onDownloadBackup: () => void;
  onFactoryReset: () => void;
  onDeleteAccount: (password?: string) => Promise<DeleteAccountResult>;
  onOpenTutorial: () => void;
}

const THEME_OPTIONS: {
  id: ThemeId;
  swatches: string[];
  key:
    | 'themeAlabaster'
    | 'themeObsidian'
    | 'themeKyatGold'
    | 'themeMintFrost';
  descKey:
    | 'themeAlabasterDesc'
    | 'themeObsidianDesc'
    | 'themeKyatGoldDesc'
    | 'themeMintFrostDesc';
}[] = [
  {
    id: 'alabaster',
    swatches: ['#edf2f8', '#6b8f7a', '#1e293b'],
    key: 'themeAlabaster',
    descKey: 'themeAlabasterDesc',
  },
  {
    id: 'obsidian',
    swatches: ['#141821', '#3b82f6', '#e6ebf5'],
    key: 'themeObsidian',
    descKey: 'themeObsidianDesc',
  },
  {
    id: 'kyat-gold',
    swatches: ['#faf6ee', '#eab308', '#588b9b'],
    key: 'themeKyatGold',
    descKey: 'themeKyatGoldDesc',
  },
  {
    id: 'mint-frost',
    swatches: ['#eef7f4', '#059669', '#0f766e'],
    key: 'themeMintFrost',
    descKey: 'themeMintFrostDesc',
  },
];

export function SettingsModal({
  isOpen,
  onClose,
  t,
  user,
  profile,
  onSaveProfile,
  soundEnabled,
  onToggleSound,
  hapticEnabled,
  onToggleHaptic,
  theme,
  onChangeTheme,
  onDownloadBackup,
  onFactoryReset,
  onDeleteAccount,
  onOpenTutorial,
}: SettingsModalProps) {
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [profileJustSaved, setProfileJustSaved] = useState(false);

  const [resetStage, setResetStage] = useState<0 | 1 | 2>(0);
  const [deleteStage, setDeleteStage] = useState<0 | 1 | 2>(0);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [needsPassword, setNeedsPassword] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setUsername(profile.username || user?.displayName || '');
    setPhone(profile.phone || user?.phoneNumber || '');
    setEmail(profile.email || user?.email || '');
    setProfileJustSaved(false);
    setResetStage(0);
    setDeleteStage(0);
    setDeletePassword('');
    setNeedsPassword(false);
    setDeleteError('');
  }, [isOpen, profile, user]);

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      username: username.trim(),
      phone: phone.trim(),
      email: email.trim(),
    });
    setProfileJustSaved(true);
    window.setTimeout(() => setProfileJustSaved(false), 1800);
  };

  const handleDeleteConfirm = async () => {
    setDeleteError('');
    setDeleteBusy(true);
    try {
      const result = await onDeleteAccount(needsPassword ? deletePassword : undefined);
      if (result.ok) {
        setDeleteStage(0);
        setDeletePassword('');
        setNeedsPassword(false);
        onClose();
        return;
      }
      if (result.needsPassword) {
        setNeedsPassword(true);
        setDeleteStage(2);
        setDeleteError(result.error || t.deleteAccountReauthNote);
      } else {
        setDeleteError(result.error || t.imageShareError);
      }
    } finally {
      setDeleteBusy(false);
    }
  };

  const toggleBase =
    'relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0';
  const toggleKnob =
    'inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform';

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title={t.settingsTitle}
      subtitle={t.settingsSubtitle}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        {/* User Profile */}
        <section className="glass-neu rounded-2xl p-4 sm:p-5">
          <div className="flex items-center gap-2.5 mb-3">
            <span className="neu-icon-well w-9 h-9 rounded-xl flex items-center justify-center text-emerald-600 shrink-0">
              <UserIcon className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-800">{t.profileSectionTitle}</h3>
              <p className="text-[11px] text-slate-500">{t.profileSectionSubtitle}</p>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.usernameLabel}
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={t.usernamePlaceholder}
                    className="w-full neu-inset rounded-2xl pl-10 pr-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.phoneNumberLabel}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.phoneNumberPlaceholder}
                    className="w-full neu-inset rounded-2xl pl-10 pr-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                  />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t.emailAddressLabel}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailAddressPlaceholder}
                  className="w-full neu-inset rounded-2xl pl-10 pr-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                type="submit"
                className="neu-btn-primary px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{t.saveProfileBtn}</span>
              </motion.button>
              {profileJustSaved && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <Check className="w-3.5 h-3.5" />
                  {t.profileSavedToast}
                </span>
              )}
            </div>
          </form>
        </section>

        {/* Sound, Haptics, Theme */}
        <section className="glass-neu rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="neu-icon-well w-9 h-9 rounded-xl flex items-center justify-center text-sky-600 shrink-0">
              <Palette className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-slate-800">
              {t.preferencesSectionTitle}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="neu-inset rounded-2xl p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-white/60 flex items-center justify-center text-slate-600 shrink-0">
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800">{t.soundEffectsLabel}</div>
                  <div className="text-[11px] text-slate-500 leading-snug">
                    {t.soundEffectsDesc}
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={soundEnabled}
                aria-label={t.soundEffectsLabel}
                onClick={onToggleSound}
                className={`${toggleBase} ${soundEnabled ? 'bg-emerald-500' : 'bg-slate-300/70'}`}
              >
                <span
                  className={`${toggleKnob} ${soundEnabled ? 'translate-x-5' : 'translate-x-0.5'}`}
                />
              </button>
            </div>

            <div className="neu-inset rounded-2xl p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-white/60 flex items-center justify-center text-slate-600 shrink-0">
                  <HeartPulse className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800">
                    {t.hapticFeedbackLabel}
                  </div>
                  <div className="text-[11px] text-slate-500 leading-snug">
                    {t.hapticFeedbackDesc}
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={hapticEnabled}
                aria-label={t.hapticFeedbackLabel}
                onClick={onToggleHaptic}
                className={`${toggleBase} ${hapticEnabled ? 'bg-emerald-500' : 'bg-slate-300/70'}`}
              >
                <span
                  className={`${toggleKnob} ${hapticEnabled ? 'translate-x-5' : 'translate-x-0.5'}`}
                />
              </button>
            </div>
          </div>

          <div>
            <div className="mb-2">
              <div className="text-xs font-bold text-slate-800">{t.themeSectionTitle}</div>
              <div className="text-[11px] text-slate-500">{t.themeSectionSubtitle}</div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {THEME_OPTIONS.map((opt) => {
                const active = theme === opt.id;
                return (
                  <motion.button
                    key={opt.id}
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    data-theme-option={opt.id}
                    onClick={() => onChangeTheme(opt.id)}
                    className={`text-left rounded-2xl p-3.5 transition-colors cursor-pointer border ${
                      active
                        ? 'bg-white/85 border-sky-300/80 shadow-sm ring-2 ring-sky-300/40'
                        : 'neu-inset border-transparent hover:bg-white/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {opt.swatches.map((c) => (
                          <span
                            key={c}
                            className="w-4 h-4 rounded-full border border-white/70 shadow-xs"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                      {active && <Check className="w-4 h-4 text-sky-600" />}
                    </div>
                    <div className="text-xs font-bold text-slate-800 mt-2">{t[opt.key]}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      {t[opt.descKey]}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Data & Account Management */}
        <section className="glass-neu rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="neu-icon-well w-9 h-9 rounded-xl flex items-center justify-center text-violet-600 shrink-0">
              <HardDriveDownload className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-800">{t.dataSectionTitle}</h3>
              <p className="text-[11px] text-slate-500">{t.dataSectionSubtitle}</p>
            </div>
          </div>

          {/* Download Offline Data */}
          <div className="neu-inset rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-slate-800">{t.downloadOfflineData}</div>
              <div className="text-[11px] text-slate-500 leading-snug mt-0.5">
                {t.downloadOfflineDataDesc}
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={onDownloadBackup}
              className="neu-btn px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 text-sky-600" />
              <span>{t.downloadOfflineData}</span>
            </motion.button>
          </div>

          {/* Re-open Tutorial */}
          <div className="neu-inset rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <div className="text-xs font-bold text-slate-800">{t.reopenTutorialBtn}</div>
                <div className="text-[11px] text-slate-500">{t.reopenTutorialDesc}</div>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={onOpenTutorial}
              className="neu-btn px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 text-emerald-600" />
              <span>{t.reopenTutorialBtn}</span>
            </motion.button>
          </div>

          {/* Factory Reset */}
          <div className="neu-inset rounded-2xl p-3.5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <RotateCcw className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-slate-800">{t.resetFactoryTitle}</div>
                  <div className="text-[11px] text-slate-500 leading-snug mt-0.5">
                    {t.resetFactoryDesc}
                  </div>
                </div>
              </div>
              {resetStage === 0 && (
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => setResetStage(1)}
                  className="neu-btn px-4 py-2.5 rounded-2xl text-xs font-semibold text-amber-700 flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t.resetFactoryBtn}</span>
                </motion.button>
              )}
            </div>
            {resetStage === 1 && (
              <div className="rounded-2xl bg-amber-50/80 border border-amber-200/70 p-3.5 space-y-3">
                <div className="flex items-start gap-2 text-xs font-semibold text-amber-800">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{t.resetFactoryStep1}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setResetStage(0)}
                    className="neu-btn px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetStage(2)}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-500 text-white cursor-pointer"
                  >
                    {t.tutorialNext}
                  </button>
                </div>
              </div>
            )}
            {resetStage === 2 && (
              <div className="rounded-2xl bg-rose-50/80 border border-rose-200/70 p-3.5 space-y-3">
                <div className="flex items-start gap-2 text-xs font-semibold text-rose-700">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{t.resetFactoryStep2}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setResetStage(0)}
                    className="neu-btn px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onFactoryReset();
                      setResetStage(0);
                    }}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white cursor-pointer"
                  >
                    {t.resetFactoryConfirmBtn}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Delete Account */}
          <div className="neu-inset rounded-2xl p-3.5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-slate-800">{t.deleteAccountTitle}</div>
                  <div className="text-[11px] text-slate-500 leading-snug mt-0.5">
                    {t.deleteAccountDesc}
                  </div>
                </div>
              </div>
              {deleteStage === 0 && (
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => {
                    setDeleteStage(1);
                    setDeleteError('');
                    setNeedsPassword(false);
                  }}
                  className="neu-btn px-4 py-2.5 rounded-2xl text-xs font-semibold text-rose-600 flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{t.deleteAccountBtn}</span>
                </motion.button>
              )}
            </div>

            {deleteStage >= 1 && (
              <div className="rounded-2xl bg-rose-50/80 border border-rose-200/70 p-3.5 space-y-3">
                <div className="flex items-start gap-2 text-xs font-semibold text-rose-700">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <div>{t.deleteAccountConfirmPrompt}</div>
                    <div className="font-normal text-rose-600 mt-1">
                      {needsPassword ? t.deleteAccountReauthNote : t.deleteAccountFinalWarning}
                    </div>
                  </div>
                </div>
                {needsPassword && (
                  <div>
                    <label className="block text-[11px] font-semibold text-rose-700 mb-1">
                      {t.deleteAccountPasswordLabel}
                    </label>
                    <input
                      type="password"
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      placeholder={t.deleteAccountPasswordPlaceholder}
                      className="w-full neu-inset rounded-xl px-3.5 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-300/70"
                    />
                  </div>
                )}
                {deleteError && (
                  <div className="text-[11px] font-medium text-rose-700">{deleteError}</div>
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={deleteBusy}
                    onClick={() => {
                      setDeleteStage(0);
                      setDeletePassword('');
                      setNeedsPassword(false);
                      setDeleteError('');
                    }}
                    className="neu-btn px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="button"
                    disabled={deleteBusy || (needsPassword && deletePassword.length === 0)}
                    onClick={() => void handleDeleteConfirm()}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.deleteAccountConfirmBtn}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Developer Info Footer Card */}
        <footer className="glass-neu rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="neu-icon-well w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden">
              <img
                src="/icon.svg"
                alt={t.appName}
                className="w-8 h-8 object-contain"
                draggable={false}
              />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-700">
                {t.developerFooter}
              </div>
              <div className="text-[11px] text-slate-500">
                {t.appName} · {t.versionLabel} 1.0.0
              </div>
            </div>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
            v1.0.0
          </span>
        </footer>
      </div>
    </GlassModal>
  );
}
