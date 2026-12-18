import { CSSProperties, forwardRef } from 'react';
import {
  CurrencyCode,
  Language,
  PaymentTransferDetails,
  SplitBill,
} from '../../types/finance';
import { TRANSLATIONS } from '../../i18n/translations';
import { convertCurrency, formatCurrency } from '../../utils/currency';
import { ContactAvatar } from '../ui/ContactAvatar';

interface SplitBillReceiptCardProps {
  bill: SplitBill;
  voucherLang: Language;
  displayCurrency: CurrencyCode;
  paidByAccountName: string;
  paymentDetails: PaymentTransferDetails;
  highlightParticipantId?: string;
}

const cardStyle: CSSProperties = {
  width: '480px',
  boxSizing: 'border-box',
  padding: '32px 30px',
  background: '#ffffff',
  color: '#111827',
  fontFamily:
    '"Plus Jakarta Sans", "JasmineUnicode", "Noto Sans Myanmar", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
};

const dashedRule: CSSProperties = {
  borderTop: '1px dashed #cbd5e1',
  margin: '18px 0',
};

export const SplitBillReceiptCard = forwardRef<HTMLDivElement, SplitBillReceiptCardProps>(
  function SplitBillReceiptCard(
    {
      bill,
      voucherLang,
      displayCurrency,
      paidByAccountName,
      paymentDetails,
      highlightParticipantId,
    },
    ref
  ) {
    const vt = TRANSLATIONS[voucherLang];
    const isBurmese = voucherLang === 'my';
    const fmt = (amountInBillCurrency: number) =>
      formatCurrency(
        convertCurrency(amountInBillCurrency, bill.currency, displayCurrency),
        displayCurrency
      );

    const hasPaymentInfo =
      paymentDetails.bankName.trim() ||
      paymentDetails.accountNumber.trim() ||
      paymentDetails.accountName.trim() ||
      paymentDetails.ewalletNote.trim();

    const receiptCardStyle: CSSProperties = {
      ...cardStyle,
      padding: isBurmese ? '38px 32px' : cardStyle.padding,
      lineHeight: isBurmese ? 1.72 : 1.45,
    };
    const receiptRule: CSSProperties = {
      ...dashedRule,
      margin: isBurmese ? '22px 0' : dashedRule.margin,
    };

    return (
      <div ref={ref} style={receiptCardStyle}>
        {/* Brand Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '11px',
                background: 'linear-gradient(145deg, #3b82f6, #2563eb)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '17px',
                fontWeight: 800,
              }}
            >
              P
            </div>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 800, letterSpacing: '-0.01em' }}>
                {vt.appName}
              </div>
              <div style={{ fontSize: '10px', color: '#64748b', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                {vt.whatsappVoucherTitle}
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '10px', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#94a3b8' }}>
              {vt.entryDateLabel}
            </div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>{bill.date}</div>
          </div>
        </div>

        <div style={receiptRule} />

        {/* Bill title & payer */}
        <div style={{ fontSize: '22px', fontWeight: 800, lineHeight: isBurmese ? 1.65 : 1.25, letterSpacing: '-0.02em' }}>
          {bill.title}
        </div>
        <div style={{ marginTop: '6px', fontSize: '12px', color: '#64748b' }}>
          {vt.voucherPaidByPrefix}: <strong style={{ color: '#334155' }}>{paidByAccountName}</strong>
          {' · '}
          {bill.splitMode === 'equal' ? vt.splitEqual : vt.splitByItem}
        </div>

        <div style={{ ...receiptRule, margin: isBurmese ? '22px 0 18px' : '16px 0 14px' }} />

        {/* Itemized costs */}
        <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#64748b', marginBottom: '8px' }}>
          {vt.voucherItemsHeader}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
          {bill.items.map((item) => {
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
            return (
              <div
                key={item.id}
                style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontSize: '13px' }}
              >
                <span style={{ color: '#334155' }}>
                  {item.name}
                  <span style={{ color: '#94a3b8', fontSize: '11px' }}>{assigneeLabel}</span>
                </span>
                <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                  {fmt(item.price)}
                </span>
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: '14px',
            padding: '12px 14px',
            borderRadius: '14px',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#64748b' }}>
            {vt.billTotalLabel}
          </span>
          <span style={{ fontSize: '20px', fontWeight: 800, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>
            {fmt(bill.totalAmount)}
          </span>
        </div>

        <div style={{ ...receiptRule, margin: isBurmese ? '24px 0 18px' : '18px 0 14px' }} />

        {/* Split summary */}
        <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#64748b', marginBottom: '8px' }}>
          {vt.voucherSharesHeader}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {bill.participants.map((p) => {
            const label = p.isMe ? vt.meLabel : p.name;
            const status = p.isMe ? '' : p.paid ? vt.paidBadge : vt.unpaidBadge;
            const highlighted = highlightParticipantId === p.id;
            return (
              <div
                key={p.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '8px 10px',
                  borderRadius: '11px',
                  background: highlighted ? '#eff6ff' : 'transparent',
                  border: highlighted ? '1px solid #bfdbfe' : '1px solid transparent',
                  fontSize: '13px',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: highlighted ? 800 : 600, color: '#1e293b' }}>
                  <ContactAvatar name={label} avatar={p.avatar} size="sm" static />
                  {highlighted ? '👉 ' : ''}
                  {label}
                  {status && (
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        padding: isBurmese ? '4px 8px' : '2px 7px',
                        borderRadius: '999px',
                        background: p.paid ? '#d1fae5' : '#fef3c7',
                        color: p.paid ? '#047857' : '#92400e',
                      }}
                    >
                      {status}
                    </span>
                  )}
                </span>
                <span style={{ fontWeight: 800, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                  {fmt(p.shareAmount)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Payment Details */}
        {hasPaymentInfo && (
          <>
            <div style={receiptRule} />
            <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#64748b', marginBottom: '8px' }}>
              {vt.voucherPaymentHeader}
            </div>
            <div
              style={{
                borderRadius: '14px',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                padding: '12px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '5px',
                fontSize: '12px',
                color: '#334155',
              }}
            >
              {paymentDetails.bankName.trim() && (
                <div>
                  <span style={{ color: '#64748b' }}>{vt.bankNameLabel}: </span>
                  <strong>{paymentDetails.bankName.trim()}</strong>
                </div>
              )}
              {paymentDetails.accountNumber.trim() && (
                <div>
                  <span style={{ color: '#64748b' }}>{vt.accountNumberLabel}: </span>
                  <strong style={{ letterSpacing: '0.03em' }}>
                    {paymentDetails.accountNumber.trim()}
                  </strong>
                </div>
              )}
              {paymentDetails.accountName.trim() && (
                <div>
                  <span style={{ color: '#64748b' }}>{vt.accountHolderLabel}: </span>
                  <strong>{paymentDetails.accountName.trim()}</strong>
                </div>
              )}
              {paymentDetails.ewalletNote.trim() && (
                <div style={{ color: '#475569' }}>{paymentDetails.ewalletNote.trim()}</div>
              )}
            </div>
          </>
        )}

        <div style={receiptRule} />
        <div style={{ textAlign: 'center', fontSize: '10px', color: '#94a3b8' }}>
          {vt.voucherFooterNote}
        </div>
      </div>
    );
  }
);
