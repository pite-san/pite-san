import { PaymentTransferDetails, SplitBill } from '../types/finance';

export const DEFAULT_PAYMENT_DETAILS: PaymentTransferDetails = {
  bankName: 'BCA / KBZ Bank',
  accountNumber: '8820 4519 30',
  accountName: 'Pite San Account',
  ewalletNote: 'GoPay / QRIS: 0812-3456-7890',
};

export const SEED_SPLIT_BILLS: SplitBill[] = [
  {
    id: 'sb-1',
    title: 'Hotpot & Tea Night',
    date: '2026-12-15',
    currency: 'IDR',
    paidByAccountId: 'acc-bank',
    splitMode: 'itemized',
    totalAmount: 420000,
    syncedPartnerShares: false,
    createdAt: '2026-12-15T19:45:00.000Z',
    items: [
      {
        id: 'sbi-1',
        name: 'Shabu Broth & Beef Set',
        price: 240000,
        assignedParticipantIds: ['sp-me', 'sp-grace', 'sp-kevin'],
      },
      {
        id: 'sbi-2',
        name: 'Jasmine Milk Tea (x2)',
        price: 90000,
        assignedParticipantIds: ['sp-grace', 'sp-kevin'],
      },
      {
        id: 'sbi-3',
        name: 'Truffle Fries & Tax',
        price: 90000,
        assignedParticipantIds: ['sp-me', 'sp-grace', 'sp-kevin'],
      },
    ],
    participants: [
      {
        id: 'sp-me',
        name: 'You',
        isMe: true,
        shareAmount: 110000,
        paid: true,
      },
      {
        id: 'sp-grace',
        name: 'Grace',
        phone: '+6281234567890',
        partnerAccountId: 'acc-grace',
        shareAmount: 155000,
        paid: false,
      },
      {
        id: 'sp-kevin',
        name: 'Kevin',
        phone: '+6281398765432',
        shareAmount: 155000,
        paid: false,
      },
    ],
  },
];
