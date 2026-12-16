import {
  CurrencyCode,
  Language,
  PaymentTransferDetails,
  SplitBill,
  SplitBillItem,
  SplitMode,
  SplitParticipant,
} from '../types/finance';
import { TRANSLATIONS } from '../i18n/translations';
import { CURRENCIES, convertCurrency, formatCurrency } from './currency';

function roundToDecimals(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function computeParticipantShares(
  items: SplitBillItem[],
  participants: SplitParticipant[],
  splitMode: SplitMode,
  currency: CurrencyCode
): SplitParticipant[] {
  if (participants.length === 0) return [];

  const decimals = CURRENCIES[currency].decimals;
  const factor = Math.pow(10, decimals);
  const shareMap = new Map<string, number>();
  for (const p of participants) {
    shareMap.set(p.id, 0);
  }

  const participantIdSet = new Set(participants.map((p) => p.id));

  if (splitMode === 'equal') {
    const total = items.reduce((sum, it) => sum + Math.max(0, it.price), 0);
    const totalUnits = Math.round(total * factor);
    const count = participants.length;
    const baseUnits = Math.floor(totalUnits / count);
    let remainder = totalUnits - baseUnits * count;

    for (const p of participants) {
      const extra = remainder > 0 ? 1 : 0;
      if (remainder > 0) remainder -= 1;
      shareMap.set(p.id, (baseUnits + extra) / factor);
    }
  } else {
    for (const item of items) {
      const validAssignees = item.assignedParticipantIds.filter((id) =>
        participantIdSet.has(id)
      );
      const targets =
        validAssignees.length > 0 ? validAssignees : participants.map((p) => p.id);

      const itemUnits = Math.round(Math.max(0, item.price) * factor);
      const count = targets.length;
      const baseUnits = Math.floor(itemUnits / count);
      let remainder = itemUnits - baseUnits * count;

      for (const targetId of targets) {
        const extra = remainder > 0 ? 1 : 0;
        if (remainder > 0) remainder -= 1;
        const prev = shareMap.get(targetId) ?? 0;
        shareMap.set(targetId, roundToDecimals(prev + (baseUnits + extra) / factor, decimals));
      }
    }
  }

  return participants.map((p) => ({
    ...p,
    shareAmount: roundToDecimals(shareMap.get(p.id) ?? 0, decimals),
  }));
}

export function buildWhatsAppVoucherText(params: {
  bill: SplitBill;
  voucherLang: Language;
  displayCurrency: CurrencyCode;
  paidByAccountName: string;
  paymentDetails: PaymentTransferDetails;
  highlightParticipantId?: string;
}): string {
  const {
    bill,
    voucherLang,
    displayCurrency,
    paidByAccountName,
    paymentDetails,
    highlightParticipantId,
  } = params;

  const vt = TRANSLATIONS[voucherLang];
  const fmt = (amountInBillCurrency: number) =>
    formatCurrency(
      convertCurrency(amountInBillCurrency, bill.currency, displayCurrency),
      displayCurrency
    );

  const lines: string[] = [];
  lines.push(`🧾 *${vt.appName} — ${bill.title}*`);
  lines.push(`📅 ${bill.date} · ${vt.voucherPaidByPrefix}: ${paidByAccountName}`);
  lines.push('');

  lines.push(`*${vt.voucherItemsHeader}:*`);
  for (const item of bill.items) {
    let assigneeLabel = '';
    if (bill.splitMode === 'itemized' && item.assignedParticipantIds.length > 0) {
      const names = item.assignedParticipantIds
        .map((id) => {
          const p = bill.participants.find((part) => part.id === id);
          if (!p) return null;
          return p.isMe ? vt.meLabel : p.name;
        })
        .filter(Boolean);
      if (names.length > 0 && names.length < bill.participants.length) {
        assigneeLabel = ` (${names.join(', ')})`;
      }
    }
    lines.push(`• ${item.name}${assigneeLabel}: ${fmt(item.price)}`);
  }

  lines.push(`------------------`);
  lines.push(`💰 *${vt.billTotalLabel}: ${fmt(bill.totalAmount)}*`);
  lines.push('');

  lines.push(`*${vt.voucherSharesHeader}:*`);
  for (const p of bill.participants) {
    const label = p.isMe ? vt.meLabel : p.name;
    const status = p.isMe
      ? ''
      : p.paid
      ? ` (${vt.paidBadge} ✅)`
      : ` (${vt.unpaidBadge})`;
    const marker = highlightParticipantId === p.id ? '👉 ' : '• ';
    lines.push(`${marker}${label}: *${fmt(p.shareAmount)}*${status}`);
  }

  const hasPaymentInfo =
    paymentDetails.bankName.trim() ||
    paymentDetails.accountNumber.trim() ||
    paymentDetails.accountName.trim() ||
    paymentDetails.ewalletNote.trim();

  if (hasPaymentInfo) {
    lines.push('');
    lines.push(`🏦 *${vt.voucherPaymentHeader}:*`);
    if (paymentDetails.bankName.trim()) {
      lines.push(`${vt.bankNameLabel}: ${paymentDetails.bankName.trim()}`);
    }
    if (paymentDetails.accountNumber.trim()) {
      lines.push(`${vt.accountNumberLabel}: ${paymentDetails.accountNumber.trim()}`);
    }
    if (paymentDetails.accountName.trim()) {
      lines.push(`${vt.accountHolderLabel}: ${paymentDetails.accountName.trim()}`);
    }
    if (paymentDetails.ewalletNote.trim()) {
      lines.push(`${paymentDetails.ewalletNote.trim()}`);
    }
  }

  lines.push('');
  lines.push(`_${vt.voucherFooterNote}_`);

  return lines.join('\n');
}

export function sanitizeWhatsAppPhone(phone?: string): string {
  if (!phone) return '';
  return phone.replace(/[^\d]/g, '');
}

export function buildWhatsAppShareUrl(voucherText: string, phone?: string): string {
  const digits = sanitizeWhatsAppPhone(phone);
  const encoded = encodeURIComponent(voucherText);
  return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}
