import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  Landmark,
  Loader2,
  MessageCircle,
  Send,
  Share2,
} from 'lucide-react';
import {
  Account,
  CurrencyCode,
  Language,
  PaymentTransferDetails,
  SplitBill,
} from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { getAccountDisplayName } from '../../utils/accountHelpers';
import {
  buildWhatsAppShareUrl,
  buildWhatsAppVoucherText,
} from '../../utils/splitBillUtils';
import { GlassModal } from '../ui/GlassModal';
import { SplitBillReceiptCard } from '../receipts/SplitBillReceiptCard';
import { playShutterClick } from '../../utils/sounds';
import {
  copyPngBlobToClipboard,
  downloadBlob,
  renderElementToPngBlob,
  sharePngBlob,
} from '../../utils/imageShare';

interface WhatsAppVoucherModalProps {
  bill: SplitBill | null;
  initialParticipantId?: string | null;
  onClose: () => void;
  accounts: Account[];
  paymentDetails: PaymentTransferDetails;
  currency: CurrencyCode;
  lang: Language;
  t: Translations;
  onOpenPaymentSettings: () => void;
}

export function WhatsAppVoucherModal({
  bill,
  initialParticipantId = null,
  onClose,
  accounts,
  paymentDetails,
  currency,
  lang,
  t,
  onOpenPaymentSettings,
}: WhatsAppVoucherModalProps) {
  const [voucherLang, setVoucherLang] = useState<Language>(lang);
  const [targetParticipantId, setTargetParticipantId] = useState<string | null>(
    initialParticipantId
  );
  const [copied, setCopied] = useState(false);
  const [imageStatus, setImageStatus] = useState<
    'idle' | 'working' | 'shared' | 'downloaded' | 'copied' | 'error'
  >('idle');
  const receiptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!bill) return;
    setVoucherLang(lang);
    setTargetParticipantId(initialParticipantId ?? null);
    setCopied(false);
    setImageStatus('idle');
  }, [bill?.id, initialParticipantId, lang]);

  const paidByAcc = useMemo(
    () => (bill ? accounts.find((a) => a.id === bill.paidByAccountId) : undefined),
    [accounts, bill]
  );

  const paidByName = paidByAcc ? getAccountDisplayName(paidByAcc, t) : '—';

  const voucherText = useMemo(() => {
    if (!bill) return '';
    return buildWhatsAppVoucherText({
      bill,
      voucherLang,
      displayCurrency: currency,
      paidByAccountName: paidByName,
      paymentDetails,
      highlightParticipantId: targetParticipantId ?? undefined,
    });
  }, [bill, voucherLang, currency, paidByName, paymentDetails, targetParticipantId]);

  if (!bill) {
    return (
      <GlassModal isOpen={false} onClose={onClose} title="">
        <div />
      </GlassModal>
    );
  }

  const targetParticipant = bill.participants.find((p) => p.id === targetParticipantId);
  const nonMeParticipants = bill.participants.filter((p) => !p.isMe);
  const whatsappUrl = buildWhatsAppShareUrl(voucherText, targetParticipant?.phone);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(voucherText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = voucherText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const renderReceiptBlob = async () => {
    if (!receiptRef.current) throw new Error('Receipt preview is not ready');
    const blob = await renderElementToPngBlob(receiptRef.current);
    playShutterClick();
    return blob;
  };

  const handleShareImage = async () => {
    if (!bill || imageStatus === 'working') return;
    setImageStatus('working');
    try {
      const blob = await renderReceiptBlob();
      const result = await sharePngBlob(
        blob,
        `pite-san-split-${bill.id}.png`,
        `${t.appName} — ${bill.title}`,
        voucherText
      );
      setImageStatus(
        result === 'shared' ? 'shared' : result === 'downloaded' ? 'downloaded' : 'idle'
      );
    } catch {
      setImageStatus('error');
    }
  };

  const handleDownloadImage = async () => {
    if (!bill || imageStatus === 'working') return;
    setImageStatus('working');
    try {
      const blob = await renderReceiptBlob();
      downloadBlob(blob, `pite-san-split-${bill.id}.png`);
      setImageStatus('downloaded');
    } catch {
      setImageStatus('error');
    }
  };

  const handleCopyImage = async () => {
    if (!bill || imageStatus === 'working') return;
    setImageStatus('working');
    try {
      const blob = await renderReceiptBlob();
      const ok = await copyPngBlobToClipboard(blob);
      setImageStatus(ok ? 'copied' : 'error');
    } catch {
      setImageStatus('error');
    }
  };

  const imageStatusText =
    imageStatus === 'working'
      ? t.generatingImage
      : imageStatus === 'shared'
      ? t.sharedSuccess
      : imageStatus === 'downloaded'
      ? t.downloadedSuccess
      : imageStatus === 'copied'
      ? t.copiedImage
      : imageStatus === 'error'
      ? t.imageShareError
      : '';

  return (
    <GlassModal
      isOpen={Boolean(bill)}
      onClose={onClose}
      title={`${t.whatsappVoucherTitle} · ${bill.title}`}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        {/* Controls Row: Voucher Language + Payment Details shortcut */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">
              {t.voucherLanguageLabel}:
            </span>
            <div className="neu-inset p-1 rounded-xl inline-flex items-center gap-1">
              {(
                [
                  { code: 'en', label: 'EN' },
                  { code: 'my', label: 'မြန်မာ' },
                ] as const
              ).map((item) => {
                const active = voucherLang === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setVoucherLang(item.code)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      active ? 'bg-white shadow-2xs text-slate-800' : 'text-slate-500'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPaymentSettings}
            className="text-xs font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1 cursor-pointer"
          >
            <Landmark className="w-3.5 h-3.5" />
            <span>{t.editPaymentDetailsLink}</span>
          </button>
        </div>

        {/* Recipient Target Chips */}
        {nonMeParticipants.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTargetParticipantId(null)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                targetParticipantId === null
                  ? 'bg-slate-800 text-white shadow-xs'
                  : 'neu-btn text-slate-600'
              }`}
            >
              {t.filterAll}
            </button>
            {nonMeParticipants.map((p) => {
              const active = targetParticipantId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setTargetParticipantId(p.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                    active ? 'bg-emerald-600 text-white shadow-xs' : 'neu-btn text-slate-600'
                  }`}
                >
                  <MessageCircle className="w-3 h-3" />
                  <span>{p.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Formatted Receipt Preview */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5">
            {t.voucherPreviewLabel}
          </label>
          <pre className="neu-inset rounded-2xl p-4 text-xs sm:text-[13px] text-slate-800 whitespace-pre-wrap font-sans leading-relaxed max-h-72 overflow-y-auto select-all">
            {voucherText}
          </pre>
        </div>

        {/* Image Sharing Actions */}
        <div className="space-y-2.5 pt-1">
          <motion.button
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 480, damping: 22 }}
            type="button"
            disabled={imageStatus === 'working'}
            onClick={handleShareImage}
            className="w-full py-3 px-4 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
          >
            {imageStatus === 'working' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Share2 className="w-4 h-4" />
            )}
            <span>
              {t.shareToWhatsapp}
              {targetParticipant ? ` (${targetParticipant.name})` : ''}
            </span>
          </motion.button>

          <div className="grid grid-cols-2 gap-2.5">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 480, damping: 22 }}
              type="button"
              disabled={imageStatus === 'working'}
              onClick={handleDownloadImage}
              className="neu-btn py-2.5 px-3 rounded-2xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.downloadPng}</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 480, damping: 22 }}
              type="button"
              disabled={imageStatus === 'working'}
              onClick={handleCopyImage}
              className="neu-btn py-2.5 px-3 rounded-2xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>{t.copyImage}</span>
            </motion.button>
          </div>

          {imageStatusText && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className={`text-center text-[11px] font-semibold rounded-xl px-3 py-2 ${
                imageStatus === 'error'
                  ? 'bg-rose-100/80 text-rose-700'
                  : 'neu-inset text-slate-600'
              }`}
            >
              {imageStatusText}
            </motion.div>
          )}

          {/* Text fallbacks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={handleCopy}
              className="neu-btn py-2.5 px-4 rounded-2xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700">{t.copiedVoucher}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>{t.copyVoucher}</span>
                </>
              )}
            </motion.button>

            <motion.a
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="neu-btn py-2.5 px-4 rounded-2xl text-xs font-semibold text-emerald-700 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{t.sendTextVoucher}</span>
            </motion.a>
          </div>
        </div>

        {/* Off-screen receipt node used for PNG capture */}
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: '-10000px',
            top: 0,
            pointerEvents: 'none',
            zIndex: -1,
          }}
        >
          <SplitBillReceiptCard
            ref={receiptRef}
            bill={bill}
            voucherLang={voucherLang}
            displayCurrency={currency}
            paidByAccountName={paidByName}
            paymentDetails={paymentDetails}
            highlightParticipantId={targetParticipantId ?? undefined}
          />
        </div>
      </div>
    </GlassModal>
  );
}
