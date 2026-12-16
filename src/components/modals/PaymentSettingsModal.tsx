import { FormEvent, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Landmark } from 'lucide-react';
import { PaymentTransferDetails } from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { GlassModal } from '../ui/GlassModal';

interface PaymentSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  details: PaymentTransferDetails;
  t: Translations;
  onSave: (nextDetails: PaymentTransferDetails) => void;
}

export function PaymentSettingsModal({
  isOpen,
  onClose,
  details,
  t,
  onSave,
}: PaymentSettingsModalProps) {
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [ewalletNote, setEwalletNote] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setBankName(details.bankName);
    setAccountNumber(details.accountNumber);
    setAccountName(details.accountName);
    setEwalletNote(details.ewalletNote);
  }, [isOpen, details]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      bankName: bankName.trim(),
      accountNumber: accountNumber.trim(),
      accountName: accountName.trim(),
      ewalletNote: ewalletNote.trim(),
    });
    onClose();
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title={t.paymentSettingsTitle}
      subtitle={t.paymentSettingsSubtitle}
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="neu-inset rounded-2xl p-3 flex items-center gap-3 text-xs text-slate-600">
          <span className="neu-icon-well w-9 h-9 rounded-xl flex items-center justify-center text-sky-600 shrink-0">
            <Landmark className="w-4 h-4" />
          </span>
          <span>{t.paymentSettingsSubtitle}</span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            {t.bankNameLabel}
          </label>
          <input
            type="text"
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            placeholder={t.bankNamePlaceholder}
            className="w-full neu-inset rounded-2xl px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            {t.accountNumberLabel}
          </label>
          <input
            type="text"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            placeholder={t.accountNumberPlaceholder}
            className="w-full neu-inset rounded-2xl px-4 py-2.5 text-sm font-semibold tabular-nums text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            {t.accountHolderLabel}
          </label>
          <input
            type="text"
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            placeholder={t.accountHolderPlaceholder}
            className="w-full neu-inset rounded-2xl px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            {t.ewalletNoteLabel}
          </label>
          <input
            type="text"
            value={ewalletNote}
            onChange={(e) => setEwalletNote(e.target.value)}
            placeholder={t.ewalletNotePlaceholder}
            className="w-full neu-inset rounded-2xl px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={onClose}
            className="neu-btn px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 cursor-pointer"
          >
            {t.cancel}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            type="submit"
            className="neu-btn-primary px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>{t.save}</span>
          </motion.button>
        </div>
      </form>
    </GlassModal>
  );
}
