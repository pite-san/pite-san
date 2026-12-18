import { CSSProperties, forwardRef, useMemo } from 'react';
import {
  Account,
  CurrencyCode,
  Language,
  Transaction,
  TransactionCategory,
} from '../../types/finance';
import { TRANSLATIONS } from '../../i18n/translations';
import { convertCurrency, formatCurrency } from '../../utils/currency';
import { formatShortDate, getAccountDisplayName } from '../../utils/accountHelpers';
import { getCategoryDisplayName } from '../ui/CategoryIcon';

interface StatementReceiptCardProps {
  transactions: Transaction[];
  accounts: Account[];
  categories: TransactionCategory[];
  currency: CurrencyCode;
  startDate: string;
  endDate: string;
  hideDetails: boolean;
  showBalance: boolean;
  balance: number;
  lang: Language;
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
  margin: '16px 0',
};

export const StatementReceiptCard = forwardRef<HTMLDivElement, StatementReceiptCardProps>(
  function StatementReceiptCard(
    {
      transactions,
      accounts,
      categories,
      currency,
      startDate,
      endDate,
      hideDetails,
      showBalance,
      balance,
      lang,
    },
    ref
  ) {
    const tr = TRANSLATIONS[lang];
    const isBurmese = lang === 'my';
    const receiptCardStyle: CSSProperties = {
      ...cardStyle,
      padding: isBurmese ? '38px 32px' : cardStyle.padding,
      lineHeight: isBurmese ? 1.72 : 1.45,
    };
    const receiptRule: CSSProperties = {
      ...dashedRule,
      margin: isBurmese ? '22px 0' : dashedRule.margin,
    };
    const sorted = useMemo(
      () =>
        [...transactions].sort((a, b) =>
          a.date !== b.date
            ? a.date.localeCompare(b.date)
            : a.createdAt.localeCompare(b.createdAt)
        ),
      [transactions]
    );

    const totals = useMemo(() => {
      let income = 0;
      let expense = 0;
      for (const tx of sorted) {
        if (tx.type === 'transfer') continue;
        const amt = convertCurrency(tx.amount, tx.currency, currency);
        if (tx.type === 'income') income += amt;
        else expense += amt;
      }
      return { income, expense, net: income - expense };
    }, [sorted, currency]);

    return (
      <div ref={ref} style={receiptCardStyle}>
        {/* Brand Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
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
                {tr.appName}
              </div>
              <div style={{ fontSize: '10px', color: '#64748b', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                {tr.photoStatementTitle}
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '10px', letterSpacing: '0.06em', textTransform: 'uppercase', color: '#94a3b8' }}>
              {tr.statementRangeLabel}
            </div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#334155' }}>
              {startDate} – {endDate}
            </div>
          </div>
        </div>

        <div style={receiptRule} />

        {/* Summary */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
          <div style={{ borderRadius: '12px', background: '#ecfdf5', padding: '10px 11px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#047857' }}>
              {tr.monthlyIncome}
            </div>
            <div style={{ marginTop: '4px', fontSize: '13px', fontWeight: 800, color: '#065f46', fontVariantNumeric: 'tabular-nums' }}>
              {formatCurrency(totals.income, currency)}
            </div>
          </div>
          <div style={{ borderRadius: '12px', background: '#fff1f2', padding: '10px 11px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#be123c' }}>
              {tr.monthlyExpense}
            </div>
            <div style={{ marginTop: '4px', fontSize: '13px', fontWeight: 800, color: '#9f1239', fontVariantNumeric: 'tabular-nums' }}>
              {formatCurrency(totals.expense, currency)}
            </div>
          </div>
          <div style={{ borderRadius: '12px', background: '#eff6ff', padding: '10px 11px' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#1d4ed8' }}>
              {tr.monthlyNet}
            </div>
            <div
              style={{
                marginTop: '4px',
                fontSize: '13px',
                fontWeight: 800,
                color: totals.net >= 0 ? '#1e3a8a' : '#9f1239',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {totals.net >= 0 ? '+' : ''}
              {formatCurrency(totals.net, currency)}
            </div>
          </div>
        </div>

        {showBalance && (
          <div
            style={{
              marginTop: '10px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '10px 12px',
              borderRadius: '12px',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
            }}
          >
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b' }}>
              {tr.statementCurrentBalanceLabel}
            </span>
            <span style={{ fontSize: '15px', fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
              {formatCurrency(balance, currency)}
            </span>
          </div>
        )}

        <div style={receiptRule} />

        {/* Transaction list */}
        {sorted.length === 0 ? (
          <div style={{ padding: '24px 0', textAlign: 'center', fontSize: '12px', color: '#94a3b8' }}>
            {tr.statementEmpty}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
            {sorted.map((tx) => {
              const cat = categories.find((c) => c.id === tx.categoryId);
              const categoryName =
                tx.type === 'transfer'
                  ? tr.transferLabel
                  : getCategoryDisplayName(cat, tr, lang) || tr.otherCategories;
              const account = accounts.find((a) => a.id === tx.accountId);
              const converted = convertCurrency(tx.amount, tx.currency, currency);
              const sign = tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : '';
              const amountColor =
                tx.type === 'income'
                  ? '#047857'
                  : tx.type === 'expense'
                  ? '#be123c'
                  : '#0369a1';
              return (
                <div
                  key={tx.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '12px',
                    paddingBottom: '9px',
                    borderBottom: '1px solid #f1f5f9',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        color: '#64748b',
                        whiteSpace: 'nowrap',
                        paddingTop: '2px',
                        minWidth: '48px',
                      }}
                    >
                      {formatShortDate(tx.date, lang)}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#1e293b', lineHeight: isBurmese ? 1.7 : 1.35 }}>
                        {categoryName}
                      </div>
                      {!hideDetails && (tx.note.trim() || account) && (
                        <div style={{ marginTop: '2px', fontSize: '10.5px', color: '#64748b', lineHeight: isBurmese ? 1.68 : 1.4 }}>
                          {tx.note.trim()}
                          {tx.note.trim() && account ? ' · ' : ''}
                          {account ? getAccountDisplayName(account, tr) : ''}
                        </div>
                      )}
                    </div>
                  </div>
                  <div
                    style={{
                      fontSize: '12.5px',
                      fontWeight: 800,
                      color: amountColor,
                      whiteSpace: 'nowrap',
                      fontVariantNumeric: 'tabular-nums',
                      paddingTop: '1px',
                    }}
                  >
                    {sign}
                    {formatCurrency(converted, currency)}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {hideDetails && (
          <div style={{ marginTop: '12px', fontSize: '10px', color: '#94a3b8', textAlign: 'right' }}>
            {tr.statementDetailsHiddenNote}
          </div>
        )}

        <div style={receiptRule} />
        <div style={{ textAlign: 'center', fontSize: '10px', color: '#94a3b8' }}>
          {tr.voucherFooterNote}
        </div>
      </div>
    );
  }
);
