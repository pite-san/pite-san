import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  BellRing,
  CheckCircle2,
  Clock,
  Plus,
  Receipt,
} from 'lucide-react';
import { CurrencyCode, SplitBill, Transaction } from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { convertCurrency, formatCurrency } from '../../utils/currency';
import { GlassModal } from '../ui/GlassModal';

interface NotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  splitBills: SplitBill[];
  transactions: Transaction[];
  currency: CurrencyCode;
  dailyReminderEnabled: boolean;
  dailyReminderTime: string;
  onToggleDailyReminder: (enabled: boolean) => void;
  onChangeDailyReminderTime: (time: string) => void;
  onTriggerTestNotification: () => void;
  onNavigateToSplitBills: () => void;
  onOpenNewTransaction: () => void;
  t: Translations;
}

export function NotificationCenterModal({
  isOpen,
  onClose,
  splitBills,
  transactions,
  currency,
  dailyReminderEnabled,
  dailyReminderTime,
  onToggleDailyReminder,
  onChangeDailyReminderTime,
  onTriggerTestNotification,
  onNavigateToSplitBills,
  onOpenNewTransaction,
  t,
}: NotificationCenterModalProps) {
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });

  const todayStr = new Date().toISOString().slice(0, 10);
  const loggedToday = useMemo(
    () => transactions.some((tx) => tx.date === todayStr),
    [transactions, todayStr]
  );

  const unpaidBills = useMemo(() => {
    return splitBills
      .map((bill) => {
        const unpaidPeople = bill.participants.filter((p) => !p.isMe && !p.paid);
        const unpaidAmount = unpaidPeople.reduce(
          (sum, p) => sum + convertCurrency(p.shareAmount, bill.currency, currency),
          0
        );
        return { bill, unpaidPeople, unpaidAmount };
      })
      .filter((item) => item.unpaidPeople.length > 0);
  }, [splitBills, currency]);

  const handleRequestPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return;
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === 'granted') {
      onTriggerTestNotification();
    }
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title={t.notificationsTitle}
      subtitle={t.notificationsSubtitle}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-5">
        {/* Browser Web Notification Permission & Daily Reminder Settings */}
        <div className="glass-neu rounded-2xl p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <span className="neu-icon-well w-9 h-9 rounded-xl flex items-center justify-center text-sky-600">
                <BellRing className="w-4 h-4" />
              </span>
              <div>
                <div className="text-xs sm:text-sm font-bold text-slate-800">
                  {t.browserNotificationsLabel}
                </div>
                <div className="text-[11px] text-slate-500">
                  {permission === 'granted'
                    ? t.browserNotifGranted
                    : permission === 'denied'
                    ? t.browserNotifDenied
                    : permission === 'unsupported'
                    ? t.browserNotifUnsupported
                    : t.browserNotifDefault}
                </div>
              </div>
            </div>

            {permission === 'default' && (
              <motion.button
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={handleRequestPermission}
                className="neu-btn-primary px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
              >
                {t.enableBrowserNotifBtn}
              </motion.button>
            )}

            {permission === 'granted' && (
              <motion.button
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={onTriggerTestNotification}
                className="neu-btn px-3 py-1.5 rounded-xl text-xs font-semibold text-sky-700 flex items-center gap-1 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>{t.testNotificationBtn}</span>
              </motion.button>
            )}
          </div>

          <div className="pt-2 border-t border-white/70 flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={dailyReminderEnabled}
                onChange={(e) => onToggleDailyReminder(e.target.checked)}
                className="rounded accent-slate-800 w-4 h-4 cursor-pointer"
              />
              <span>{t.dailyReminderToggle}</span>
            </label>

            {dailyReminderEnabled && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-500">
                  {t.dailyReminderTimeLabel}:
                </span>
                <input
                  type="time"
                  value={dailyReminderTime}
                  onChange={(e) => onChangeDailyReminderTime(e.target.value)}
                  className="neu-inset rounded-xl px-2.5 py-1 text-xs font-bold text-slate-700 focus:outline-none"
                />
              </div>
            )}
          </div>
        </div>

        {/* Daily Expense Logging Check-in Card */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            {t.dailyLogReminderTitle}
          </h3>
          <div className="neu-inset rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  loggedToday
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                {loggedToday ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Clock className="w-4 h-4" />
                )}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-700">
                {loggedToday ? t.dailyLogDone : t.dailyLogPending}
              </span>
            </div>

            {!loggedToday && (
              <motion.button
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => {
                  onClose();
                  onOpenNewTransaction();
                }}
                className="neu-btn-primary px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.logTodayExpenseBtn}</span>
              </motion.button>
            )}
          </div>
        </div>

        {/* Unpaid Split Bills Reminders */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            {t.unpaidSplitRemindersTitle} ({unpaidBills.length})
          </h3>

          {unpaidBills.length === 0 ? (
            <div className="neu-inset rounded-2xl p-5 text-center text-xs sm:text-sm text-slate-500">
              {t.noUnpaidSplitReminders}
            </div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {unpaidBills.map(({ bill, unpaidPeople, unpaidAmount }) => (
                <div
                  key={bill.id}
                  className="neu-btn rounded-2xl p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-amber-100/80 text-amber-700 flex items-center justify-center shrink-0">
                      <Receipt className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                        {bill.title}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {unpaidPeople.map((p) => p.name).join(', ')} ·{' '}
                        <span className="font-bold text-amber-700 tabular-nums">
                          {formatCurrency(unpaidAmount, currency)}
                        </span>{' '}
                        ({t.peopleOwePrefix})
                      </div>
                    </div>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigateToSplitBills();
                    }}
                    className="neu-btn px-3 py-1.5 rounded-xl text-xs font-semibold text-sky-700 shrink-0 cursor-pointer"
                  >
                    {t.viewBillBtn}
                  </motion.button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </GlassModal>
  );
}
