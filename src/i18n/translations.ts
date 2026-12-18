import {
  AccountCategory,
  CategoryKind,
  CurrencyCode,
  DefaultCategoryKey,
  Language,
  PartnerEntryType,
  TransactionType,
} from '../types/finance';

export interface Translations {
  appName: string;
  appSubtitle: string;
  installApp: string;
  switchToDark: string;
  switchToLight: string;
  themeLight: string;
  themeDark: string;
  installBannerTitle: string;
  installBannerDesc: string;
  installBannerButton: string;
  installBannerDismiss: string;
  installBannerDesktopHint: string;
  installBannerIosStep1: string;
  installBannerIosStep2: string;
  installedBadge: string;
  resetDemo: string;
  netWorth: string;
  liquidTotal: string;
  owedToYou: string;
  youOwe: string;
  accountsTitle: string;
  accountsSubtitle: string;
  addAccount: string;
  addPartner: string;
  filterAll: string;
  filterPersonal: string;
  filterPartner: string;
  searchPlaceholder: string;
  emptyTitle: string;
  emptySubtitle: string;
  editAccount: string;
  deleteAccount: string;
  deleteConfirm: string;
  cancel: string;
  save: string;
  create: string;
  accountTypeLabel: string;
  standardAccountLabel: string;
  standardAccountDesc: string;
  partnerAccountLabel: string;
  partnerAccountDesc: string;
  accountNameLabel: string;
  accountNamePlaceholder: string;
  partnerNamePlaceholder: string;
  categoryLabel: string;
  iconLabel: string;
  accentLabel: string;
  balanceLabel: string;
  partnerInitialLabel: string;
  partnerInitialHint: string;
  partnerDirectionLent: string;
  partnerDirectionOwed: string;
  partnerDirectionEven: string;
  noteLabel: string;
  notePlaceholder: string;
  partnerRelationLabel: string;
  partnerRelationPlaceholder: string;
  owesYouBadge: string;
  youOweBadge: string;
  settledBadge: string;
  sharedPoolHint: string;
  quickAdjust: string;
  recordActivity: string;
  viewLedger: string;
  settleUp: string;
  settleConfirmText: string;
  partnerLedgerTitle: string;
  noLedgerEntries: string;
  entryTypeLabel: string;
  amountLabel: string;
  fullBillAmountLabel: string;
  splitNoteHint: string;
  entryDateLabel: string;
  linkAccountLabel: string;
  noLinkedAccount: string;
  adjustBalanceTitle: string;
  deposit: string;
  withdraw: string;
  setExact: string;
  currencyRatesNote: string;
  defaultNames: {
    cash: string;
    bank: string;
  };
  categories: Record<AccountCategory, string>;
  currencies: Record<CurrencyCode, string>;
  entryTypes: Record<PartnerEntryType, string>;
  entryTypeShort: Record<PartnerEntryType, string>;

  // Phase 2: Navigation, Transactions, Categories, Calendar, Analytics
  navAccounts: string;
  navTransactions: string;
  navCalendar: string;
  logTransaction: string;
  manageCategories: string;
  transactionsTitle: string;
  transactionsSubtitle: string;
  calendarTitle: string;
  calendarSubtitle: string;
  monthlyIncome: string;
  monthlyExpense: string;
  monthlyNet: string;
  dailyNetLabel: string;
  dayFeedTitle: string;
  noTransactionsMonth: string;
  noTransactionsDay: string;
  addOnSelectedDay: string;
  clearDayFilter: string;
  showingDayPrefix: string;
  allMonthTransactions: string;
  newTransactionTitle: string;
  editTransactionTitle: string;
  txTypeLabel: string;
  txTypes: Record<TransactionType, string>;
  fromAccountLabel: string;
  toAccountLabel: string;
  accountSelectLabel: string;
  txNotePlaceholder: string;
  partnerTransferHint: string;
  sameAccountError: string;
  categoryBreakdownTitle: string;
  categoryBreakdownSubtitle: string;
  totalSpentLabel: string;
  noExpenseBreakdown: string;
  otherCategories: string;
  categoriesManagerTitle: string;
  addCategoryTitle: string;
  editCategoryTitle: string;
  categoryNamePlaceholder: string;
  categoryLabelEn: string;
  categoryLabelMy: string;
  categoryKindLabel: string;
  categoryKinds: Record<CategoryKind, string>;
  transferLabel: string;
  weekdaysShort: string[];
  todayLabel: string;
  recentActivityTitle: string;
  viewAllTransactions: string;
  defaultCategories: Record<DefaultCategoryKey, string>;

  // Phase 3: Split Bill & WhatsApp Voucher
  navSplitBills: string;
  paymentSettings: string;
  paymentSettingsTitle: string;
  paymentSettingsSubtitle: string;
  bankNameLabel: string;
  bankNamePlaceholder: string;
  accountNumberLabel: string;
  accountNumberPlaceholder: string;
  accountHolderLabel: string;
  accountHolderPlaceholder: string;
  ewalletNoteLabel: string;
  ewalletNotePlaceholder: string;
  partnerPhoneLabel: string;
  partnerPhonePlaceholder: string;
  splitBillsTitle: string;
  splitBillsSubtitle: string;
  newSplitBill: string;
  editSplitBill: string;
  billTitleLabel: string;
  billTitlePlaceholder: string;
  paidByLabel: string;
  splitModeLabel: string;
  splitEqual: string;
  splitByItem: string;
  itemsLabel: string;
  addItem: string;
  itemNamePlaceholder: string;
  itemPricePlaceholder: string;
  assignToLabel: string;
  unassignedWarning: string;
  participantsLabel: string;
  includeMeLabel: string;
  meLabel: string;
  addFromPartners: string;
  addPersonPlaceholder: string;
  addPhonePlaceholder: string;
  addPersonBtn: string;
  recordBillExpenseLabel: string;
  recordBillExpenseHint: string;
  billTotalLabel: string;
  unpaidTotalLabel: string;
  collectedTotalLabel: string;
  unpaidBadge: string;
  paidBadge: string;
  markAsPaid: string;
  receivedIntoLabel: string;
  confirmPaymentBtn: string;
  paidIntoPrefix: string;
  whatsappVoucherTitle: string;
  voucherPreviewLabel: string;
  voucherLanguageLabel: string;
  copyVoucher: string;
  copiedVoucher: string;
  sendViaWhatsapp: string;
  sendTextVoucher: string;
  shareToWhatsapp: string;
  downloadPng: string;
  copyImage: string;
  copiedImage: string;
  generatingImage: string;
  imageShareError: string;
  sharedSuccess: string;
  downloadedSuccess: string;
  sharePhotoStatement: string;
  photoStatementTitle: string;
  photoStatementSubtitle: string;
  startDateLabel: string;
  endDateLabel: string;
  hidePrivateDetailsLabel: string;
  hidePrivateDetailsHint: string;
  showCurrentBalanceLabel: string;
  statementLanguageLabel: string;
  statementRangeLabel: string;
  statementCurrentBalanceLabel: string;
  statementEmpty: string;
  statementDetailsHiddenNote: string;
  openVoucher: string;
  emptySplitBillsTitle: string;
  emptySplitBillsSubtitle: string;
  editPaymentDetailsLink: string;
  voucherPaymentHeader: string;
  voucherItemsHeader: string;
  voucherSharesHeader: string;
  voucherPaidByPrefix: string;
  voucherFooterNote: string;

  // Phase 4: Firebase Sync, Sound Effects, Notifications & Reminders
  soundOn: string;
  soundMuted: string;
  cloudSynced: string;
  cloudSyncing: string;
  cloudOffline: string;
  cloudLocalOnly: string;
  cloudAuthTitle: string;
  cloudAuthSubtitle: string;
  cloudNotConfiguredTitle: string;
  cloudNotConfiguredDesc: string;
  continueWithGoogle: string;
  emailLabel: string;
  passwordLabel: string;
  signInBtn: string;
  createAccountBtn: string;
  switchToSignUp: string;
  switchToSignIn: string;
  signOutBtn: string;
  signedInAs: string;
  syncOfflineCacheNote: string;
  notificationsTitle: string;
  notificationsSubtitle: string;
  browserNotificationsLabel: string;
  browserNotifGranted: string;
  browserNotifDefault: string;
  browserNotifDenied: string;
  browserNotifUnsupported: string;
  enableBrowserNotifBtn: string;
  testNotificationBtn: string;
  dailyReminderToggle: string;
  dailyReminderTimeLabel: string;
  unpaidSplitRemindersTitle: string;
  noUnpaidSplitReminders: string;
  dailyLogReminderTitle: string;
  dailyLogDone: string;
  dailyLogPending: string;
  logTodayExpenseBtn: string;
  viewBillBtn: string;
  peopleOwePrefix: string;

  // Phase 5: Settings, Tutorial, Save & Themes
  saveAction: string;
  savedToast: string;
  settingsTitle: string;
  settingsSubtitle: string;
  settingsButton: string;
  profileSectionTitle: string;
  profileSectionSubtitle: string;
  usernameLabel: string;
  usernamePlaceholder: string;
  phoneNumberLabel: string;
  phoneNumberPlaceholder: string;
  emailAddressLabel: string;
  emailAddressPlaceholder: string;
  saveProfileBtn: string;
  profileSavedToast: string;
  preferencesSectionTitle: string;
  soundEffectsLabel: string;
  soundEffectsDesc: string;
  hapticFeedbackLabel: string;
  hapticFeedbackDesc: string;
  seasonalEffectsLabel: string;
  seasonalEffectsDesc: string;
  languageLabel: string;
  displayCurrencyLabel: string;
  colorModeLabel: string;
  colorModeSubtitle: string;
  colorModeLightDesc: string;
  colorModeDarkDesc: string;
  cloudAccountSectionTitle: string;
  openCloudAccountBtn: string;
  themeSectionTitle: string;
  themeSectionSubtitle: string;
  themeAlabaster: string;
  themeAlabasterDesc: string;
  themeObsidian: string;
  themeObsidianDesc: string;
  themeKyatGold: string;
  themeKyatGoldDesc: string;
  themeMintFrost: string;
  themeMintFrostDesc: string;
  dataSectionTitle: string;
  dataSectionSubtitle: string;
  downloadOfflineData: string;
  downloadOfflineDataDesc: string;
  importBackupBtn: string;
  importBackupDesc: string;
  importBackupInvalid: string;
  importBackupTooLarge: string;
  importBackupConfirmDesc: string;
  importBackupConfirmBtn: string;
  importBackupSummary: string;
  importBackupSuccess: string;
  importBackupFailed: string;
  resetFactoryTitle: string;
  resetFactoryDesc: string;
  resetFactoryBtn: string;
  resetFactoryStep1: string;
  resetFactoryStep2: string;
  resetFactoryConfirmBtn: string;
  deleteAccountTitle: string;
  deleteAccountDesc: string;
  deleteAccountBtn: string;
  deleteAccountConfirmPrompt: string;
  deleteAccountConfirmBtn: string;
  deleteAccountPasswordLabel: string;
  deleteAccountPasswordPlaceholder: string;
  deleteAccountReauthNote: string;
  deleteAccountFinalWarning: string;
  reopenTutorialBtn: string;
  reopenTutorialDesc: string;
  developerFooter: string;
  developerNote: string;
  avatarLabel: string;
  avatarHint: string;
  avatarInitials: string;
  categoryBudgetsTitle: string;
  categoryBudgetsSubtitle: string;
  categoryBudgetLabel: string;
  setCategoryBudget: string;
  noCategoryBudgets: string;
  clearCategoryBudget: string;
  budgetTemplatesTitle: string;
  budgetTemplatesSubtitle: string;
  budgetTemplateBalanced: string;
  budgetTemplateBalancedDesc: string;
  budgetTemplateStudent: string;
  budgetTemplateStudentDesc: string;
  budgetTemplateSaver: string;
  budgetTemplateSaverDesc: string;
  applyBudgetTemplate: string;
  templateAppliedToast: string;
  templateIncomeHint: string;
  voiceMyanmarUnsupportedTitle: string;
  voiceMyanmarUnsupportedDesc: string;
  voiceSwitchToEnglish: string;
  voiceUseKeyboard: string;
  voiceNoSpeechError: string;
  voiceNetworkError: string;
  voicePermissionError: string;
  voiceKeyboardHint: string;
  versionLabel: string;
  tutorialSkip: string;
  tutorialNext: string;
  tutorialGetStarted: string;
  tutorialWelcomeTitle: string;
  tutorialStep1Title: string;
  tutorialStep1Desc: string;
  tutorialStep2Title: string;
  tutorialStep2Desc: string;
  tutorialStep3Title: string;
  tutorialStep3Desc: string;
  tutorialStep4Title: string;
  tutorialStep4Desc: string;
  profileBadgeLabel: string;
  guestLabel: string;

  // Phase 6: Quick add, insights, multi-currency, privacy & backup nudges
  quickAdd: string;
  recentCategories: string;
  transferNoImpactHint: string;
  spendingBreakdownTitle: string;
  spendingBreakdownSubtitle: string;
  topCategoriesLabel: string;
  noExpensesShort: string;
  monthlyBudgetLabel: string;
  monthlyBudgetHint: string;
  setMonthlyBudget: string;
  editBudget: string;
  saveBudget: string;
  clearBudget: string;
  budgetRemaining: string;
  budgetProgress: string;
  budgetReached: string;
  budgetOver: string;
  multiCurrencyNote: string;
  currenciesLabel: string;
  liquidShort: string;
  owedShort: string;
  oweShort: string;
  privacyModeShow: string;
  privacyModeHide: string;
  privacyModeOn: string;
  privacyModeOff: string;
  backupReminderTitle: string;
  backupReminderDesc: string;
  backupReminderNever: string;
  backupReminderOverdue: string;
  backupReminderLast: string;
  backupReminderDismiss: string;

  // Phase 7: Voice logging, AI parsing, permissions, gifts, PWA updates
  voiceHoldHint: string;
  voiceReleaseHint: string;
  voiceSheetTitle: string;
  voiceSheetSubtitle: string;
  voiceSheetIdleHint: string;
  voiceSheetListening: string;
  voiceSheetTapToSpeak: string;
  voiceSheetStopAndLog: string;
  voiceSheetTypeInstead: string;
  voiceSheetUnsupported: string;
  voiceMicErrorToast: string;
  smartAiSectionTitle: string;
  smartAiSectionSubtitle: string;
  geminiApiKeyLabel: string;
  geminiApiKeyPlaceholder: string;
  geminiApiKeyDesc: string;
  geminiApiKeyClear: string;
  geminiAiEnabled: string;
  geminiOfflineMode: string;
  geminiAiRefining: string;
  permissionsSectionTitle: string;
  permissionsSectionSubtitle: string;
  micAccessLabel: string;
  micPermissionGranted: string;
  micPermissionDenied: string;
  micPermissionPrompt: string;
  micPermissionUnknown: string;
  allowMicBtn: string;
  micGrantedBtn: string;
  requestingPermission: string;
  notificationsAccessLabel: string;
  notifPermissionGranted: string;
  notifPermissionDenied: string;
  notifPermissionPrompt: string;
  notifPermissionUnsupported: string;
  enableNotificationsBtn: string;
  notifNeedsPermissionHint: string;
  giftOptionLabel: string;
  giftFromPersonLabel: string;
  giftFromPersonPlaceholder: string;
  giftBadge: string;
  giftHint: string;
  giftFromPrefix: string;
  updateAvailableTitle: string;
  updateAvailableDesc: string;
  refreshNowBtn: string;
  errorBoundaryTitle: string;
  errorBoundaryMessage: string;
  errorBoundaryRetry: string;
  errorBoundaryReload: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'Pite San (ပိုက်ဆံ)',
    appSubtitle: 'Minimalist Wealth & Contact Ledger',
    installApp: 'Install App',
    switchToDark: 'Switch to Dark Mode',
    switchToLight: 'Switch to Light Mode',
    themeLight: 'Light',
    themeDark: 'Dark',
    installBannerTitle: 'Install Pite San (ပိုက်ဆံ)',
    installBannerDesc: 'Keep your wallets and split bills one tap away with the full-screen app.',
    installBannerButton: 'Install Pite San',
    installBannerDismiss: 'Dismiss',
    installBannerDesktopHint: 'Open your browser menu and choose “Install Pite San” or “Add to Home Screen”.',
    installBannerIosStep1: 'Tap Share',
    installBannerIosStep2: 'Add to Home Screen',
    installedBadge: 'PWA Ready',
    resetDemo: 'Reset Demo',
    netWorth: 'Total Net Worth',
    liquidTotal: 'Liquid Accounts',
    owedToYou: 'Owed to You',
    youOwe: 'You Owe',
    accountsTitle: 'Accounts & Contacts',
    accountsSubtitle: 'Manage your wallets, banks, and shared balances with people.',
    addAccount: 'Add Account',
    addPartner: 'Add Contact',
    filterAll: 'All',
    filterPersonal: 'Personal',
    filterPartner: 'Contacts',
    searchPlaceholder: 'Search accounts or contacts...',
    emptyTitle: 'No matching accounts',
    emptySubtitle: 'Try clearing your filter or add a new account or contact.',
    editAccount: 'Edit Account',
    deleteAccount: 'Delete',
    deleteConfirm: 'Remove this account?',
    cancel: 'Cancel',
    save: 'Save Changes',
    create: 'Create Account',
    accountTypeLabel: 'Account Type',
    standardAccountLabel: 'Personal Account',
    standardAccountDesc: 'Cash, bank, or digital wallet',
    partnerAccountLabel: 'Contact / Person',
    partnerAccountDesc: 'Track lent, owed, or shared money',
    accountNameLabel: 'Name',
    accountNamePlaceholder: 'e.g. Savings Jar, BCA, GrabPay',
    partnerNamePlaceholder: 'e.g. Grace, Ko Min, Alex',
    categoryLabel: 'Category',
    iconLabel: 'Icon',
    accentLabel: 'Accent Tone',
    balanceLabel: 'Current Balance',
    partnerInitialLabel: 'Starting Shared Balance',
    partnerInitialHint: 'Positive = they owe you · Negative = you owe them',
    partnerDirectionLent: 'They owe you',
    partnerDirectionOwed: 'You owe them',
    partnerDirectionEven: 'Settled up',
    noteLabel: 'Note (Optional)',
    notePlaceholder: 'e.g. Daily spending or shared household',
    partnerRelationLabel: 'Relationship / Tag',
    partnerRelationPlaceholder: 'e.g. Girlfriend, Roommate, Co-founder',
    owesYouBadge: 'Owes you',
    youOweBadge: 'You owe',
    settledBadge: 'Settled',
    sharedPoolHint: 'Tap to view shared history & record entries',
    quickAdjust: 'Adjust',
    recordActivity: 'Record Entry',
    viewLedger: 'Shared Ledger',
    settleUp: 'Settle Up',
    settleConfirmText: 'Mark balance as settled',
    partnerLedgerTitle: 'Shared Ledger',
    noLedgerEntries: 'No shared transactions recorded yet.',
    entryTypeLabel: 'Entry Type',
    amountLabel: 'Amount',
    fullBillAmountLabel: 'Total Shared Bill (50/50 Split)',
    splitNoteHint: 'Half of the bill will be logged on your shared balance.',
    entryDateLabel: 'Date',
    linkAccountLabel: 'Also update account balance',
    noLinkedAccount: 'Track on contact ledger only',
    adjustBalanceTitle: 'Adjust Balance',
    deposit: 'Add Funds',
    withdraw: 'Spend / Out',
    setExact: 'Set Balance',
    currencyRatesNote: 'Displayed using reference rates',
    defaultNames: {
      cash: 'Cash',
      bank: 'Bank',
    },
    categories: {
      cash: 'Cash',
      bank: 'Bank',
      ewallet: 'E-Wallet',
      savings: 'Savings',
      partner: 'Contact / Person',
    },
    currencies: {
      IDR: 'Indonesian Rupiah',
      MMK: 'Myanmar Kyat',
      USD: 'US Dollar',
      EUR: 'Euro',
      THB: 'Thai Baht',
    },
    entryTypes: {
      lent: 'You lent money',
      borrowed: 'You borrowed / owe',
      shared_you_paid: 'Shared bill (You paid)',
      shared_they_paid: 'Shared bill (They paid)',
      repayment_received: 'They paid you back',
      repayment_sent: 'You paid them back',
      adjustment: 'Manual adjustment',
    },
    entryTypeShort: {
      lent: 'Lent',
      borrowed: 'Borrowed',
      shared_you_paid: 'Split · You paid',
      shared_they_paid: 'Split · They paid',
      repayment_received: 'Repaid you',
      repayment_sent: 'You repaid',
      adjustment: 'Adjusted',
    },

    navAccounts: 'Accounts',
    navTransactions: 'Transactions',
    navCalendar: 'Calendar',
    logTransaction: 'Log Entry',
    manageCategories: 'Categories',
    transactionsTitle: 'Day-by-Day Feed',
    transactionsSubtitle: 'Every income, expense, and transfer synced with your accounts.',
    calendarTitle: 'Monthly Calendar',
    calendarSubtitle: 'Tap any date to inspect that day’s spending and activity.',
    monthlyIncome: 'Monthly Income',
    monthlyExpense: 'Monthly Expenses',
    monthlyNet: 'Monthly Net',
    dailyNetLabel: 'Day net',
    dayFeedTitle: 'Daily Entries',
    noTransactionsMonth: 'No transactions logged for this month yet.',
    noTransactionsDay: 'No activity recorded on this day.',
    addOnSelectedDay: 'Log on this day',
    clearDayFilter: 'Show all month',
    showingDayPrefix: 'Filtered by',
    allMonthTransactions: 'Full Month',
    newTransactionTitle: 'New Transaction',
    editTransactionTitle: 'Edit Transaction',
    txTypeLabel: 'Transaction Type',
    txTypes: {
      expense: 'Expense',
      income: 'Income',
      transfer: 'Transfer',
    },
    fromAccountLabel: 'From Account',
    toAccountLabel: 'To Account',
    accountSelectLabel: 'Account',
    txNotePlaceholder: 'e.g. Lunch, monthly rent, sent to Grace...',
    partnerTransferHint: 'Transfers with a Contact account automatically update their shared ledger.',
    sameAccountError: 'Please choose two different accounts for a transfer.',
    categoryBreakdownTitle: 'Category Breakdown',
    categoryBreakdownSubtitle: 'Spending distribution for selected month',
    totalSpentLabel: 'Total Spent',
    noExpenseBreakdown: 'No expenses recorded for this month.',
    otherCategories: 'Other',
    categoriesManagerTitle: 'Customize Categories',
    addCategoryTitle: 'New Category',
    editCategoryTitle: 'Edit Category',
    categoryNamePlaceholder: 'e.g. Health, Travel, Subscriptions',
    categoryLabelEn: 'English Label',
    categoryLabelMy: 'Burmese Label',
    categoryKindLabel: 'Used For',
    categoryKinds: {
      expense: 'Expense',
      income: 'Income',
      both: 'Both',
    },
    transferLabel: 'Transfer',
    weekdaysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    todayLabel: 'Today',
    recentActivityTitle: 'Recent Transactions',
    viewAllTransactions: 'View all',
    defaultCategories: {
      food: 'Food & Dining',
      transport: 'Transport',
      rent: 'Rent & Utilities',
      salary: 'Teaching / Salary',
      shopping: 'Shopping',
      gifts: 'Gifts / Contact',
      coffee: 'Coffee & Treats',
      freelance: 'Freelance / Bonus',
    },
    navSplitBills: 'Split Bills',
    paymentSettings: 'Transfer Details',
    paymentSettingsTitle: 'Saved Payment Transfer Details',
    paymentSettingsSubtitle: 'Included automatically at the bottom of every WhatsApp voucher.',
    bankNameLabel: 'Bank Name',
    bankNamePlaceholder: 'e.g. BCA, KBZ Bank, SCB',
    accountNumberLabel: 'Account Number',
    accountNumberPlaceholder: 'e.g. 8820 4519 30',
    accountHolderLabel: 'Account Name',
    accountHolderPlaceholder: 'e.g. Pite San User',
    ewalletNoteLabel: 'GoPay / QR / E-Wallet Note',
    ewalletNotePlaceholder: 'e.g. GoPay: 0812-3456-7890 or QRIS note',
    partnerPhoneLabel: 'WhatsApp Phone (Optional)',
    partnerPhonePlaceholder: 'e.g. +6281234567890',
    splitBillsTitle: 'Split Bills & Vouchers',
    splitBillsSubtitle: 'Itemize shared receipts, generate WhatsApp vouchers, and record repayments.',
    newSplitBill: 'New Split Bill',
    editSplitBill: 'Edit Split Bill',
    billTitleLabel: 'Bill Title',
    billTitlePlaceholder: 'e.g. Hotpot Dinner, Weekend Villa',
    paidByLabel: 'Paid By Account',
    splitModeLabel: 'Split Method',
    splitEqual: 'Split Equally',
    splitByItem: 'By Item',
    itemsLabel: 'Itemized Costs',
    addItem: 'Add Item',
    itemNamePlaceholder: 'Item name (e.g. Pad Thai)',
    itemPricePlaceholder: 'Price',
    assignToLabel: 'Split between:',
    unassignedWarning: 'Unassigned items will split equally across all people.',
    participantsLabel: 'People on This Bill',
    includeMeLabel: 'Include Me (My Share)',
    meLabel: 'You',
    addFromPartners: 'Quick-add Contact:',
    addPersonPlaceholder: 'Name (e.g. Kevin)',
    addPhonePlaceholder: 'Phone (optional)',
    addPersonBtn: 'Add',
    recordBillExpenseLabel: 'Record bill expense on paying account',
    recordBillExpenseHint: 'Deducts total from paying account and syncs linked Contact shares.',
    billTotalLabel: 'Total Bill',
    unpaidTotalLabel: 'Unpaid',
    collectedTotalLabel: 'Collected',
    unpaidBadge: 'Unpaid',
    paidBadge: 'Paid',
    markAsPaid: 'Mark Paid',
    receivedIntoLabel: 'Received Into Account',
    confirmPaymentBtn: 'Confirm Paid',
    paidIntoPrefix: 'Received into',
    whatsappVoucherTitle: 'WhatsApp Voucher',
    voucherPreviewLabel: 'Receipt Preview',
    voucherLanguageLabel: 'Voucher Language',
    copyVoucher: 'Copy Voucher',
    copiedVoucher: 'Copied!',
    sendViaWhatsapp: 'Send via WhatsApp',
    sendTextVoucher: 'Send Text Voucher',
    shareToWhatsapp: 'Share to WhatsApp',
    downloadPng: 'Download PNG',
    copyImage: 'Copy Image',
    copiedImage: 'Image Copied!',
    generatingImage: 'Creating image...',
    imageShareError: 'Could not create the image. Please try again.',
    sharedSuccess: 'Shared!',
    downloadedSuccess: 'PNG downloaded!',
    sharePhotoStatement: 'Share Photo Statement',
    photoStatementTitle: 'Photo Statement',
    photoStatementSubtitle: 'Create a clean vertical receipt image for a date range.',
    startDateLabel: 'Start Date',
    endDateLabel: 'End Date',
    hidePrivateDetailsLabel: 'Hide Private Notes / Details',
    hidePrivateDetailsHint: 'Only Date, Category/Title, and Amount are shown.',
    showCurrentBalanceLabel: 'Show Current Balance',
    statementLanguageLabel: 'Statement Language',
    statementRangeLabel: 'Statement Period',
    statementCurrentBalanceLabel: 'Current Balance',
    statementEmpty: 'No transactions found in this date range.',
    statementDetailsHiddenNote: 'Private notes hidden',
    openVoucher: 'Voucher',
    emptySplitBillsTitle: 'No split bills yet',
    emptySplitBillsSubtitle: 'Create an itemized bill to split costs and send a WhatsApp voucher.',
    editPaymentDetailsLink: 'Edit transfer details',
    voucherPaymentHeader: 'Payment Details',
    voucherItemsHeader: 'Items',
    voucherSharesHeader: 'Split Summary',
    voucherPaidByPrefix: 'Paid via',
    voucherFooterNote: 'Generated by Pite San (ပိုက်ဆံ)',

    soundOn: 'Sound On',
    soundMuted: 'Muted',
    cloudSynced: 'Cloud Synced',
    cloudSyncing: 'Syncing...',
    cloudOffline: 'Offline Cache',
    cloudLocalOnly: 'Cloud Sync',
    cloudAuthTitle: 'Cloud Sync & Account',
    cloudAuthSubtitle: 'Sync accounts, transactions, split bills & preferences across laptop and phone.',
    cloudNotConfiguredTitle: 'Firebase Config Needed',
    cloudNotConfiguredDesc: 'Add your VITE_FIREBASE_* keys to .env.local to enable real-time cloud sync and authentication. Local offline storage remains active.',
    continueWithGoogle: 'Continue with Google',
    emailLabel: 'Email',
    passwordLabel: 'Password',
    signInBtn: 'Sign In',
    createAccountBtn: 'Create Account',
    switchToSignUp: 'Need an account? Sign up',
    switchToSignIn: 'Already have an account? Sign in',
    signOutBtn: 'Sign Out',
    signedInAs: 'Signed in as',
    syncOfflineCacheNote: 'Firestore offline persistence cache is active for instant access.',
    notificationsTitle: 'Notifications & Reminders',
    notificationsSubtitle: 'Stay on top of unpaid split bills and daily expense tracking.',
    browserNotificationsLabel: 'Browser Push Notifications',
    browserNotifGranted: 'Enabled',
    browserNotifDefault: 'Not enabled',
    browserNotifDenied: 'Blocked in browser',
    browserNotifUnsupported: 'Unsupported in this browser',
    enableBrowserNotifBtn: 'Enable Permission',
    testNotificationBtn: 'Send Reminder Now',
    dailyReminderToggle: 'Daily Expense Logging Reminder',
    dailyReminderTimeLabel: 'Reminder Time',
    unpaidSplitRemindersTitle: 'Unpaid Split Bills',
    noUnpaidSplitReminders: 'All split bills are settled up!',
    dailyLogReminderTitle: 'Daily Expense Check-in',
    dailyLogDone: 'You have logged activity today. Great job!',
    dailyLogPending: 'No expenses or entries logged today yet.',
    logTodayExpenseBtn: 'Log Today’s Entry',
    viewBillBtn: 'Open Bill',
    peopleOwePrefix: 'unpaid',
    saveAction: 'Save',
    savedToast: 'Saved!',
    settingsTitle: 'Settings',
    settingsSubtitle: 'Profile, theme, sound, backups and account management.',
    settingsButton: 'Settings',
    profileSectionTitle: 'User Profile',
    profileSectionSubtitle: 'Shown in the header and synced to your cloud profile.',
    usernameLabel: 'Username',
    usernamePlaceholder: 'e.g. Peter Kyaw',
    phoneNumberLabel: 'Phone Number',
    phoneNumberPlaceholder: 'e.g. +95 9 123 456 789',
    emailAddressLabel: 'Email',
    emailAddressPlaceholder: 'you@example.com',
    saveProfileBtn: 'Save Profile',
    profileSavedToast: 'Profile saved!',
    preferencesSectionTitle: 'Sound, Haptics & Theme',
    soundEffectsLabel: 'Sound Effects',
    soundEffectsDesc: 'Play gentle Web Audio UI sounds and chimes.',
    hapticFeedbackLabel: 'Haptic Feedback',
    hapticFeedbackDesc: 'Subtle vibration on taps, saves and switches.',
    seasonalEffectsLabel: 'Seasonal Effects (On/Off)',
    seasonalEffectsDesc: 'Subtle, date-based ambient festival animations.',
    languageLabel: 'Language',
    displayCurrencyLabel: 'Display Currency',
    colorModeLabel: 'Color Mode',
    colorModeSubtitle: 'Light and dark modes work independently with every theme.',
    colorModeLightDesc: 'Bright, airy surfaces',
    colorModeDarkDesc: 'Calm, low-light surfaces',
    cloudAccountSectionTitle: 'Cloud Sync & Account',
    openCloudAccountBtn: 'Open Cloud Sync & Account',
    themeSectionTitle: 'Theme',
    themeSectionSubtitle: 'Choose a palette and typography pairing — works in both light & dark.',
    themeAlabaster: 'Alabaster & Sage',
    themeAlabasterDesc: 'Clean warm alabaster/slate neumorphism · Inter + JasmineUnicode',
    themeObsidian: 'Midnight Obsidian',
    themeObsidianDesc: 'Refined glassmorphic slate · Sora + MyanmarBagan',
    themeKyatGold: 'Warm Kyat Gold',
    themeKyatGoldDesc: 'Soft cream-sand with gold/teal accents · Nunito + BurmeseHandwriting',
    themeMintFrost: 'Mint Frost',
    themeMintFrostDesc: 'Cool pastel mint-ice glass with emerald · Inter + CherryUnicode',
    dataSectionTitle: 'Data & Account Management',
    dataSectionSubtitle: 'Backups, factory reset and permanent account deletion.',
    downloadOfflineData: 'Download Offline Data',
    downloadOfflineDataDesc: 'Export a complete timestamped JSON backup of accounts, transactions, split bills, categories and profile settings.',
    importBackupBtn: 'Import Backup',
    importBackupDesc: 'Restore accounts, transactions, split bills and settings from a Pite San JSON backup after validation. Current data will be replaced.',
    importBackupInvalid: 'This file is not a valid Pite San backup.',
    importBackupTooLarge: 'This backup file is too large.',
    importBackupConfirmDesc: 'Restore this backup? Your current accounts, transactions and settings will be replaced.',
    importBackupConfirmBtn: 'Restore Backup',
    importBackupSummary: '{accounts} accounts · {transactions} transactions · {splits} split bills · {categories} categories',
    importBackupSuccess: 'Backup restored.',
    importBackupFailed: 'Could not restore the backup.',
    resetFactoryTitle: 'Reset Whole Format (Factory Reset)',
    resetFactoryDesc: 'Wipes all local data and Firestore user data back to a clean default workspace.',
    resetFactoryBtn: 'Reset Whole Format',
    resetFactoryStep1: 'Are you sure you want to wipe everything?',
    resetFactoryStep2: 'Final confirmation — this cannot be undone.',
    resetFactoryConfirmBtn: 'Yes, Reset Everything',
    deleteAccountTitle: 'Delete Account',
    deleteAccountDesc: 'Permanently deletes your Firestore data and Firebase Authentication account, then signs you out.',
    deleteAccountBtn: 'Delete Account',
    deleteAccountConfirmPrompt: 'Delete your account and all cloud data permanently?',
    deleteAccountConfirmBtn: 'Confirm Delete Account',
    deleteAccountPasswordLabel: 'Confirm your password',
    deleteAccountPasswordPlaceholder: 'Enter password to re-authenticate',
    deleteAccountReauthNote: 'For security, Firebase may ask you to re-authenticate before deleting your account.',
    deleteAccountFinalWarning: 'This will permanently erase all data. This action cannot be undone.',
    reopenTutorialBtn: 'Re-open Welcome Tutorial',
    reopenTutorialDesc: 'Take the 4-step tour of Pite San anytime.',
    developerFooter: 'Developed by Peter Kyaw for community use',
    developerNote:
      "Hi, I'm Peter. I originally built Pite San (ပိုက်ဆံ) for myself and my girlfriend to make daily budgeting effortless. I'm sharing it publicly for anyone who gets bored of manually writing down expenses. Your Privacy Matters: Your financial entries stay under your control—local data is stored on your device, optional cloud sync is locked strictly to your own authenticated account, and any optional AI API key you add stays strictly on your own device.",
    avatarLabel: 'Contact Avatar',
    avatarHint: 'Pick a little friend',
    avatarInitials: 'Initials',
    categoryBudgetsTitle: 'Category Budgets',
    categoryBudgetsSubtitle: 'Set a calm monthly limit for the categories that matter most.',
    categoryBudgetLabel: 'Limit',
    setCategoryBudget: 'Add category limit',
    noCategoryBudgets: 'No category limits yet.',
    clearCategoryBudget: 'Clear',
    budgetTemplatesTitle: 'Budget Templates',
    budgetTemplatesSubtitle: 'One-tap salary splits based on this month’s income.',
    budgetTemplateBalanced: '50 / 30 / 20 Balanced',
    budgetTemplateBalancedDesc: '50% Needs • 30% Wants • 20% Savings',
    budgetTemplateStudent: 'Student / Tight Budget',
    budgetTemplateStudentDesc: '65% Essentials • 15% Study/Transport • 10% Fun • 10% Savings',
    budgetTemplateSaver: 'Aggressive Saver',
    budgetTemplateSaverDesc: '45% Needs • 15% Wants • 40% Savings',
    applyBudgetTemplate: 'Apply',
    templateAppliedToast: 'Budget template applied!',
    templateIncomeHint: 'Log some income this month to unlock one-tap templates.',
    voiceMyanmarUnsupportedTitle: 'Burmese live speech isn’t supported here',
    voiceMyanmarUnsupportedDesc:
      'This browser can’t transcribe Burmese speech live. Switch the mic to English, or use your phone keyboard’s Burmese voice typing in the Smart Quick-Log bar.',
    voiceSwitchToEnglish: 'Switch mic to English',
    voiceUseKeyboard: 'Use keyboard voice typing',
    voiceNoSpeechError: 'We didn’t catch that. Try speaking a little closer to the mic.',
    voiceNetworkError: 'Speech recognition needs a network connection right now.',
    voicePermissionError: 'Microphone access is blocked. Allow it in your browser settings.',
    voiceKeyboardHint: 'Tip: tap the input and use your keyboard’s 🎤 Burmese voice typing.',
    versionLabel: 'Version',
    tutorialSkip: 'Skip',
    tutorialNext: 'Next',
    tutorialGetStarted: 'Get Started',
    tutorialWelcomeTitle: 'Welcome to Pite San',
    tutorialStep1Title: 'Accounts & Contact Tracking',
    tutorialStep1Desc: 'Add Cash, Bank, e-wallets, or a Contact/Person account to track shared balances.',
    tutorialStep2Title: 'Daily Log & Calendar',
    tutorialStep2Desc: 'Record income/expenses in any currency and view daily spending on the calendar.',
    tutorialStep3Title: 'Split Bills & WhatsApp Photo Receipts',
    tutorialStep3Desc: 'Split bills or export date-range statements as clean PNG photos to share on WhatsApp.',
    tutorialStep4Title: 'Cloud Sync & Backup',
    tutorialStep4Desc: 'Your data syncs automatically across devices—and you can export offline backups anytime in Settings.',
    profileBadgeLabel: 'Profile',
    guestLabel: 'Guest User',
    quickAdd: 'Quick Add',
    recentCategories: 'Recent',
    transferNoImpactHint:
      'Transfers move money between your own accounts and never count as income or expenses.',
    spendingBreakdownTitle: 'Monthly Spending',
    spendingBreakdownSubtitle: 'Where your money went this month',
    topCategoriesLabel: 'Top Categories',
    noExpensesShort: 'No expenses recorded yet this month.',
    monthlyBudgetLabel: 'Monthly Budget',
    monthlyBudgetHint: 'Optional — set a gentle spending goal.',
    setMonthlyBudget: 'Set a monthly budget',
    editBudget: 'Edit',
    saveBudget: 'Save budget',
    clearBudget: 'Clear',
    budgetRemaining: 'Left this month',
    budgetProgress: 'used',
    budgetReached: 'Goal reached — every mindful step counts.',
    budgetOver: 'A little over — no pressure, adjust anytime.',
    multiCurrencyNote: 'Balances are grouped by currency and never mixed together.',
    currenciesLabel: 'currencies',
    liquidShort: 'Liquid',
    owedShort: 'Owed',
    oweShort: 'Owe',
    privacyModeShow: 'Show amounts',
    privacyModeHide: 'Hide amounts',
    privacyModeOn: 'Privacy mode on',
    privacyModeOff: 'Privacy mode off',
    backupReminderTitle: 'Backup reminder',
    backupReminderDesc: 'Keep a safe copy of your accounts and transactions on your device.',
    backupReminderNever: 'You have not exported a backup yet.',
    backupReminderOverdue: 'It has been over 30 days since your last export.',
    backupReminderLast: 'Last backup',
    backupReminderDismiss: 'Dismiss',
    voiceHoldHint: 'Hold for voice · tap for manual',
    voiceReleaseHint: 'Release to parse',
    voiceSheetTitle: 'Voice Log',
    voiceSheetSubtitle: 'Speak naturally in English or Burmese',
    voiceSheetIdleHint: 'Tap the mic and tell me what you spent or received.',
    voiceSheetListening: 'Listening…',
    voiceSheetTapToSpeak: 'Tap to speak',
    voiceSheetStopAndLog: 'Stop & log',
    voiceSheetTypeInstead: 'Type instead',
    voiceSheetUnsupported: 'Voice recognition is not available in this browser.',
    voiceMicErrorToast: 'Microphone unavailable. Opening manual entry.',
    smartAiSectionTitle: 'Smart Voice & AI',
    smartAiSectionSubtitle: 'Optional Gemini parsing for messy natural sentences.',
    geminiApiKeyLabel: 'Gemini API Key',
    geminiApiKeyPlaceholder: 'AIza...',
    geminiApiKeyDesc:
      'Stored only on this device in localStorage. Never uploaded or synced publicly. Leave empty to use the instant offline parser.',
    geminiApiKeyClear: 'Clear key',
    geminiAiEnabled: 'AI parsing active · gemini-2.5-flash',
    geminiOfflineMode: 'Offline parser active (no key set)',
    geminiAiRefining: 'AI refining…',
    permissionsSectionTitle: 'Permissions',
    permissionsSectionSubtitle: 'Microphone access and gentle evening reminders.',
    micAccessLabel: 'Microphone Access',
    micPermissionGranted: 'Granted',
    micPermissionDenied: 'Denied — allow in browser site settings',
    micPermissionPrompt: 'Prompt — tap Allow Mic to request',
    micPermissionUnknown: 'Not requested yet',
    allowMicBtn: 'Allow Mic',
    micGrantedBtn: 'Mic Ready',
    requestingPermission: 'Requesting…',
    notificationsAccessLabel: 'Notifications & Daily Reminder',
    notifPermissionGranted: 'Granted',
    notifPermissionDenied: 'Denied — blocked in browser settings',
    notifPermissionPrompt: 'Prompt — tap Enable Notifications',
    notifPermissionUnsupported: 'Unsupported in this browser',
    enableNotificationsBtn: 'Enable Notifications',
    notifNeedsPermissionHint:
      'Grant notification permission to receive the gentle daily 8:30 PM reminder to log today’s spending.',
    giftOptionLabel: 'Gift / Given (No Debt)',
    giftFromPersonLabel: 'From Person (Optional)',
    giftFromPersonPlaceholder: 'e.g. Mom, Grace, Friend',
    giftBadge: 'Gift',
    giftHint:
      'Received gift — added to your balance. Not a debt and never mixed into split bills or owed balances.',
    giftFromPrefix: 'from',
    updateAvailableTitle: 'Update Available',
    updateAvailableDesc: 'A new version of Pite San is ready.',
    refreshNowBtn: 'Refresh',
    errorBoundaryTitle: 'Something went wrong',
    errorBoundaryMessage:
      'Pite San hit an unexpected error. Your data is still saved on this device — try again or reload the app.',
    errorBoundaryRetry: 'Try again',
    errorBoundaryReload: 'Reload app',
  },
  my: {
    appName: 'Pite San (ပိုက်ဆံ)',
    appSubtitle: 'ကိုယ်ပိုင်နှင့် အဆက်အသွယ် ငွေကြေးစီမံခန့်ခွဲမှု',
    installApp: 'အက်ပ် ထည့်သွင်းရန်',
    switchToDark: 'အမှောင်မုဒ်သို့ ပြောင်းရန်',
    switchToLight: 'အလင်းမုဒ်သို့ ပြောင်းရန်',
    themeLight: 'အလင်း',
    themeDark: 'အမှောင်',
    installBannerTitle: 'Pite San (ပိုက်ဆံ) ထည့်သွင်းရန်',
    installBannerDesc: 'သင့်ပိုက်ဆံအိတ်နှင့် ဘေလ်ခွဲများကို မျက်နှာပြင်အပြည့် အက်ပ်အဖြစ် အလွယ်တကူ အသုံးပြုပါ။',
    installBannerButton: 'Pite San ထည့်သွင်းရန်',
    installBannerDismiss: 'ပိတ်ရန်',
    installBannerDesktopHint: 'ဘရောက်ဇာမီနူးကို ဖွင့်ပြီး “Install Pite San” သို့မဟုတ် “Add to Home Screen” ကို ရွေးချယ်ပါ။',
    installBannerIosStep1: 'မျှဝေရန် ခလုတ်ကို နှိပ်ပါ',
    installBannerIosStep2: 'ပင်မစခရင်ထဲသို့ ထည့်ရန် ရွေးပါ',
    installedBadge: 'PWA အဆင်သင့်',
    resetDemo: 'မူလအတိုင်း ပြန်ထားရန်',
    netWorth: 'စုစုပေါင်း အသားတင်တန်ဖိုး',
    liquidTotal: 'ကိုယ်ပိုင် ငွေစာရင်းများ',
    owedToYou: 'ပြန်ရရန်ရှိငွေ',
    youOwe: 'ပြန်ပေးရန်ရှိငွေ',
    accountsTitle: 'ငွေစာရင်းနှင့် အဆက်အသွယ်များ',
    accountsSubtitle: 'ငွေသား၊ ဘဏ်၊ ပိုက်ဆံအိတ်နှင့် အဆက်အသွယ်မျှဝေငွေများကို စီမံပါ။',
    addAccount: 'စာရင်းအသစ်ထည့်',
    addPartner: 'အဆက်အသွယ်ထည့်ရန်',
    filterAll: 'အားလုံး',
    filterPersonal: 'ကိုယ်ပိုင်',
    filterPartner: 'အဆက်အသွယ်များ',
    searchPlaceholder: 'စာရင်း သို့မဟုတ် အဆက်အသွယ် ရှာဖွေရန်...',
    emptyTitle: 'ကိုက်ညီသော စာရင်းမရှိပါ',
    emptySubtitle: 'စစ်ထုတ်မှုကို ရှင်းလင်းပါ သို့မဟုတ် စာရင်းအသစ်/အဆက်အသွယ်အသစ် ထည့်ပါ။',
    editAccount: 'စာရင်းပြင်ဆင်ရန်',
    deleteAccount: 'ဖျက်ရန်',
    deleteConfirm: 'ဤစာရင်းကို ဖျက်မည်လား?',
    cancel: 'မလုပ်တော့ပါ',
    save: 'သိမ်းဆည်းရန်',
    create: 'စာရင်းဖွင့်ရန်',
    accountTypeLabel: 'စာရင်း အမျိုးအစား',
    standardAccountLabel: 'ကိုယ်ပိုင် စာရင်း',
    standardAccountDesc: 'ငွေသား၊ ဘဏ် သို့မဟုတ် အီလက်ထရွန်နစ် ပိုက်ဆံအိတ်',
    partnerAccountLabel: 'အဆက်အသွယ် / လူပုဂ္ဂိုလ်',
    partnerAccountDesc: 'ချေးငွေ၊ အကြွေးနှင့် မျှဝေသုံးငွေများ မှတ်တမ်းတင်ရန်',
    accountNameLabel: 'အမည်',
    accountNamePlaceholder: 'ဥပမာ - Pite San၊ CB Bank, KBZPay',
    partnerNamePlaceholder: 'ဥပမာ - Grace၊ ကိုမင်း၊ သူငယ်ချင်း',
    categoryLabel: 'အမျိုးအစားခွဲ',
    iconLabel: 'အိုင်ကွန်',
    accentLabel: 'အရောင်',
    balanceLabel: 'လက်ရှိ လက်ကျန်ငွေ',
    partnerInitialLabel: 'ကနဦး မျှဝေလက်ကျန်',
    partnerInitialHint: 'အပေါင်း (+) = သင့်အား ပေးရန်ရှိ · အနှုတ် (-) = သင် ပေးရန်ရှိ',
    partnerDirectionLent: 'သင့်အား ပြန်ပေးရန်ရှိ',
    partnerDirectionOwed: 'သင် ပြန်ပေးရန်ရှိ',
    partnerDirectionEven: 'စာရင်းရှင်းပြီး',
    noteLabel: 'မှတ်ချက် (မထည့်လည်းရ)',
    notePlaceholder: 'ဥပမာ - နေ့စဉ်သုံးငွေ သို့မဟုတ် နှစ်ဦးစာ အသုံးစရိတ်',
    partnerRelationLabel: 'ဆက်နွှယ်မှု / တဂ်',
    partnerRelationPlaceholder: 'ဥပမာ - ချစ်သူ၊ အခန်းဖော်၊ သူငယ်ချင်း',
    owesYouBadge: 'ပြန်ရရန်ရှိ',
    youOweBadge: 'ပြန်ပေးရန်ရှိ',
    settledBadge: 'စာရင်းရှင်းပြီး',
    sharedPoolHint: 'မှတ်တမ်းကြည့်ရန်နှင့် စာရင်းသွင်းရန် နှိပ်ပါ',
    quickAdjust: 'ပြင်ဆင်ရန်',
    recordActivity: 'မှတ်တမ်းသွင်းရန်',
    viewLedger: 'မျှဝေမှတ်တမ်း',
    settleUp: 'စာရင်းရှင်းမည်',
    settleConfirmText: 'စာရင်းရှင်းပြီးအဖြစ် မှတ်သားရန်',
    partnerLedgerTitle: 'အဆက်အသွယ် ငွေစာရင်းမှတ်တမ်း',
    noLedgerEntries: 'မျှဝေငွေစာရင်း မှတ်တမ်း မရှိသေးပါ။',
    entryTypeLabel: 'လုပ်ဆောင်ချက် အမျိုးအစား',
    amountLabel: 'ပမာဏ',
    fullBillAmountLabel: 'စုစုပေါင်း ဘေလ်ပမာဏ (၅၀/၅၀ ခွဲ)',
    splitNoteHint: 'တစ်ဝက်ပမာဏကို မျှဝေလက်ကျန်ထဲသို့ ထည့်သွင်းပေးပါမည်။',
    entryDateLabel: 'ရက်စွဲ',
    linkAccountLabel: 'ကိုယ်ပိုင်စာရင်းနှင့် ချိတ်ဆက်ပြင်ဆင်ရန်',
    noLinkedAccount: 'အဆက်အသွယ်စာရင်းတွင်သာ မှတ်တမ်းတင်မည်',
    adjustBalanceTitle: 'လက်ကျန်ငွေ ပြင်ဆင်ရန်',
    deposit: 'ငွေထည့်ရန်',
    withdraw: 'သုံးစွဲ / ထုတ်ယူ',
    setExact: 'လက်ကျန်အတိအကျထား',
    currencyRatesNote: 'ခန့်မှန်း ငွေလဲနှုန်းဖြင့် တွက်ချက်ပြသထားသည်',
    defaultNames: {
      cash: 'ငွေသား',
      bank: 'ဘဏ်စာရင်း',
    },
    categories: {
      cash: 'ငွေသား',
      bank: 'ဘဏ်စာရင်း',
      ewallet: 'ပိုက်ဆံအိတ်',
      savings: 'စုငွေ',
      partner: 'အဆက်အသွယ် / လူပုဂ္ဂိုလ်',
    },
    currencies: {
      IDR: 'အင်ဒိုနီးရှား ရူပီယာ',
      MMK: 'မြန်မာကျပ်',
      USD: 'အမေရိကန် ဒေါ်လာ',
      EUR: 'ယူရို',
      THB: 'ထိုင်းဘတ်',
    },
    entryTypes: {
      lent: 'သင် ငွေချေးပေးခဲ့သည်',
      borrowed: 'သင် ငွေချေးယူခဲ့သည်',
      shared_you_paid: 'မျှဝေသုံးစွဲမှု (သင် ပေးချေ)',
      shared_they_paid: 'မျှဝေသုံးစွဲမှု (သူ ပေးချေ)',
      repayment_received: 'ပြန်ဆပ်ငွေ လက်ခံရရှိ',
      repayment_sent: 'ပြန်ဆပ်ငွေ ပေးချေခဲ့',
      adjustment: 'လက်ကျန် ပြင်ဆင်ချက်',
    },
    entryTypeShort: {
      lent: 'ချေးပေး',
      borrowed: 'ချေးယူ',
      shared_you_paid: 'ခွဲဝေ · သင်ပေး',
      shared_they_paid: 'ခွဲဝေ · သူပေး',
      repayment_received: 'ပြန်ဆပ်ရရှိ',
      repayment_sent: 'ပြန်ဆပ်ပေး',
      adjustment: 'ပြင်ဆင်မှု',
    },

    navAccounts: 'ငွေစာရင်း',
    navTransactions: 'အဝင်/အထွက်',
    navCalendar: 'ပြက္ခဒိန်',
    logTransaction: 'စာရင်းသွင်းရန်',
    manageCategories: 'အမျိုးအစားများ',
    transactionsTitle: 'နေ့စဉ် ငွေစာရင်းမှတ်တမ်း',
    transactionsSubtitle: 'ဝင်ငွေ၊ အသုံးစရိတ်နှင့် လွှဲပြောင်းမှုများကို စာရင်းများနှင့် ချိတ်ဆက်ထားသည်။',
    calendarTitle: 'လစဉ် ပြက္ခဒိန်',
    calendarSubtitle: 'နေ့ရက်တစ်ခုချင်းစီကို နှိပ်၍ ထိုနေ့၏ အသုံးစရိတ်များကို ကြည့်ရှုပါ။',
    monthlyIncome: 'လစဉ် ဝင်ငွေ',
    monthlyExpense: 'လစဉ် အသုံးစရိတ်',
    monthlyNet: 'လစဉ် အသားတင်',
    dailyNetLabel: 'နေ့စဉ် အသားတင်',
    dayFeedTitle: 'နေ့စဉ် မှတ်တမ်းများ',
    noTransactionsMonth: 'ဤလအတွက် ငွေစာရင်းမှတ်တမ်း မရှိသေးပါ။',
    noTransactionsDay: 'ဤနေ့တွင် မှတ်တမ်းတင်ထားခြင်း မရှိပါ။',
    addOnSelectedDay: 'ဤနေ့တွင် စာရင်းသွင်းရန်',
    clearDayFilter: 'တစ်လလုံး ပြန်ပြရန်',
    showingDayPrefix: 'ရွေးချယ်ထားသောနေ့',
    allMonthTransactions: 'တစ်လလုံး',
    newTransactionTitle: 'ငွေစာရင်းအသစ် သွင်းရန်',
    editTransactionTitle: 'ငွေစာရင်း ပြင်ဆင်ရန်',
    txTypeLabel: 'စာရင်း အမျိုးအစား',
    txTypes: {
      expense: 'အသုံးစရိတ်',
      income: 'ဝင်ငွေ',
      transfer: 'လွှဲပြောင်းမှု',
    },
    fromAccountLabel: 'မှ စာရင်း',
    toAccountLabel: 'သို့ စာရင်း',
    accountSelectLabel: 'ငွေစာရင်း',
    txNotePlaceholder: 'ဥပမာ - နေ့လယ်စာ၊ အိမ်လခ၊ Grace ထံ လွှဲငွေ...',
    partnerTransferHint: 'အဆက်အသွယ်စာရင်းနှင့် လွှဲပြောင်းပါက မျှဝေလက်ကျန်ကို အလိုအလျောက် ပြင်ဆင်ပေးပါမည်။',
    sameAccountError: 'လွှဲပြောင်းရန် မတူညီသော စာရင်းနှစ်ခုကို ရွေးချယ်ပါ။',
    categoryBreakdownTitle: 'အမျိုးအစားအလိုက် ခွဲခြမ်းစိတ်ဖြာမှု',
    categoryBreakdownSubtitle: 'ရွေးချယ်ထားသော လအတွက် အသုံးစရိတ် အချိုးအစား',
    totalSpentLabel: 'စုစုပေါင်း သုံးစွဲငွေ',
    noExpenseBreakdown: 'ဤလအတွက် အသုံးစရိတ် မှတ်တမ်း မရှိသေးပါ။',
    otherCategories: 'အခြား',
    categoriesManagerTitle: 'အမျိုးအစားများ စီမံရန်',
    addCategoryTitle: 'အမျိုးအစား အသစ်ထည့်ရန်',
    editCategoryTitle: 'အမျိုးအစား ပြင်ဆင်ရန်',
    categoryNamePlaceholder: 'ဥပမာ - ကျန်းမာရေး၊ ခရီးသွား၊ အင်တာနက်',
    categoryLabelEn: 'အင်္ဂလိပ်အမည်',
    categoryLabelMy: 'မြန်မာအမည်',
    categoryKindLabel: 'အသုံးပြုမည့် ပုံစံ',
    categoryKinds: {
      expense: 'အသုံးစရိတ်',
      income: 'ဝင်ငွေ',
      both: 'နှစ်မျိုးလုံး',
    },
    transferLabel: 'လွှဲပြောင်းမှု',
    weekdaysShort: ['တနင်္ဂ', 'တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓ', 'ကြာသ', 'သောကြာ', 'စနေ'],
    todayLabel: 'ယနေ့',
    recentActivityTitle: 'မကြာသေးမီ မှတ်တမ်းများ',
    viewAllTransactions: 'အားလုံးကြည့်ရန်',
    defaultCategories: {
      food: 'အစားအသောက်',
      transport: 'သယ်ယူပို့ဆောင်ရေး',
      rent: 'အိမ်လခနှင့် မီတာခ',
      salary: 'သင်ကြားရေး / လစာ',
      shopping: 'ဈေးဝယ်ခြင်း',
      gifts: 'လက်ဆောင် / အဆက်အသွယ်',
      coffee: 'ကော်ဖီနှင့် အဆာပြေ',
      freelance: 'အပိုဝင်ငွေ / ဘောနပ်စ်',
    },
    navSplitBills: 'ဘေလ်ခွဲမည်',
    paymentSettings: 'ငွေလွှဲအချက်အလက်',
    paymentSettingsTitle: 'သိမ်းဆည်းထားသော ငွေလွှဲအချက်အလက်များ',
    paymentSettingsSubtitle: 'WhatsApp ဘေလ်ဖြတ်ပိုင်းတိုင်း၏ အောက်ခြေတွင် အလိုအလျောက် ထည့်သွင်းပေးပါမည်။',
    bankNameLabel: 'ဘဏ်အမည်',
    bankNamePlaceholder: 'ဥပမာ - KBZ Bank, CB Bank, BCA',
    accountNumberLabel: 'ဘဏ်အကောင့်နံပါတ်',
    accountNumberPlaceholder: 'ဥပမာ - 8820 4519 30',
    accountHolderLabel: 'အကောင့်အမည်',
    accountHolderPlaceholder: 'ဥပမာ - Pite San User',
    ewalletNoteLabel: 'GoPay / KBZPay / QR မှတ်ချက်',
    ewalletNotePlaceholder: 'ဥပမာ - GoPay: 0812-3456-7890 သို့မဟုတ် QR မှတ်ချက်',
    partnerPhoneLabel: 'WhatsApp ဖုန်းနံပါတ် (မထည့်လည်းရ)',
    partnerPhonePlaceholder: 'ဥပမာ - +6281234567890',
    splitBillsTitle: 'ဘေလ်ခွဲခြင်းနှင့် WhatsApp ဖြတ်ပိုင်း',
    splitBillsSubtitle: 'ပစ္စည်းအလိုက် စာရင်းခွဲပါ၊ WhatsApp ဖြတ်ပိုင်းပို့ပါ၊ ပြန်ဆပ်ငွေများ မှတ်သားပါ။',
    newSplitBill: 'ဘေလ်ခွဲ အသစ်ဖန်တီး',
    editSplitBill: 'ဘေလ်ခွဲ ပြင်ဆင်ရန်',
    billTitleLabel: 'ဘေလ်ခေါင်းစဉ်',
    billTitlePlaceholder: 'ဥပမာ - ဟော့ပေါ့ညစာ၊ ခရီးစဉ်ကုန်ကျစရိတ်',
    paidByLabel: 'ပေးချေခဲ့သော စာရင်း',
    splitModeLabel: 'ခွဲဝေမည့် ပုံစံ',
    splitEqual: 'အညီအမျှ ခွဲမည်',
    splitByItem: 'ပစ္စည်းအလိုက် ခွဲမည်',
    itemsLabel: 'ပစ္စည်းနှင့် ဈေးနှုန်းများ',
    addItem: 'ပစ္စည်းထည့်ရန်',
    itemNamePlaceholder: 'ပစ္စည်းအမည် (ဥပမာ - ကြာဇံကြော်)',
    itemPricePlaceholder: 'ဈေးနှုန်း',
    assignToLabel: 'ခွဲဝေမည့်သူများ:',
    unassignedWarning: 'လူမရွေးထားသော ပစ္စည်းများကို အားလုံးကြား အညီအမျှ ခွဲပေးပါမည်။',
    participantsLabel: 'ပါဝင်သူများ',
    includeMeLabel: 'မိမိကိုယ်တိုင် ထည့်သွင်းမည်',
    meLabel: 'သင်',
    addFromPartners: 'အဆက်အသွယ်စာရင်းမှ ထည့်ရန်:',
    addPersonPlaceholder: 'အမည် (ဥပမာ - Kevin)',
    addPhonePlaceholder: 'ဖုန်းနံပါတ် (မထည့်လည်းရ)',
    addPersonBtn: 'ထည့်ရန်',
    recordBillExpenseLabel: 'ပေးချေသည့် စာရင်းတွင် အသုံးစရိတ် မှတ်တမ်းတင်မည်',
    recordBillExpenseHint: 'စုစုပေါင်းငွေကို ပေးချေသည့်စာရင်းမှ နုတ်ပြီး ချိတ်ဆက်ထားသော အဆက်အသွယ်လက်ကျန်ကို ပြင်ဆင်ပေးမည်။',
    billTotalLabel: 'စုစုပေါင်း ဘေလ်',
    unpaidTotalLabel: 'မပေးရသေး',
    collectedTotalLabel: 'ရရှိပြီး',
    unpaidBadge: 'မပေးရသေး',
    paidBadge: 'ပေးပြီး',
    markAsPaid: 'ပေးပြီးမှတ်သား',
    receivedIntoLabel: 'ငွေလက်ခံရရှိသည့် စာရင်း',
    confirmPaymentBtn: 'ပေးချေပြီး အတည်ပြု',
    paidIntoPrefix: 'လက်ခံရရှိသည့် စာရင်း',
    whatsappVoucherTitle: 'WhatsApp ဘေလ်ဖြတ်ပိုင်း',
    voucherPreviewLabel: 'ဖြတ်ပိုင်း နမူနာ',
    voucherLanguageLabel: 'ဖြတ်ပိုင်း ဘာသာစကား',
    copyVoucher: 'ဖြတ်ပိုင်း ကူးယူရန်',
    copiedVoucher: 'ကူးယူပြီးပါပြီ!',
    sendViaWhatsapp: 'WhatsApp ဖြင့် ပို့ရန်',
    sendTextVoucher: 'စာသားဖြင့် ပို့ရန်',
    shareToWhatsapp: 'WhatsApp သို့ ပုံမျှဝေရန်',
    downloadPng: 'PNG ဆွဲချရန်',
    copyImage: 'ပုံ ကူးယူရန်',
    copiedImage: 'ပုံ ကူးယူပြီးပါပြီ!',
    generatingImage: 'ပုံ ဖန်တီးနေသည်...',
    imageShareError: 'ပုံ ဖန်တီး၍ မရပါ။ ထပ်မံကြိုးစားပါ။',
    sharedSuccess: 'မျှဝေပြီးပါပြီ!',
    downloadedSuccess: 'PNG ဆွဲချပြီးပါပြီ!',
    sharePhotoStatement: 'ငွေစာရင်း ဓာတ်ပုံမျှဝေရန်',
    photoStatementTitle: 'ငွေစာရင်း ဓာတ်ပုံ',
    photoStatementSubtitle: 'ရက်စွဲအပိုင်းအခြားအတွက် ဒေါင်လိုက် ဖြတ်ပိုင်းပုံ တစ်ခု ဖန်တီးပါ။',
    startDateLabel: 'စတင်ရက်စွဲ',
    endDateLabel: 'ပြီးဆုံးရက်စွဲ',
    hidePrivateDetailsLabel: 'ကိုယ်ရေးမှတ်ချက် / အသေးစိတ် ဖျောက်ရန်',
    hidePrivateDetailsHint: 'ရက်စွဲ၊ အမျိုးအစား/ခေါင်းစဉ်နှင့် ပမာဏသာ ပြသမည်။',
    showCurrentBalanceLabel: 'လက်ရှိ လက်ကျန်ငွေ ပြရန်',
    statementLanguageLabel: 'စာရင်း ဘာသာစကား',
    statementRangeLabel: 'စာရင်းကာလ',
    statementCurrentBalanceLabel: 'လက်ရှိ လက်ကျန်ငွေ',
    statementEmpty: 'ဤရက်စွဲအပိုင်းအခြားတွင် ငွေစာရင်းမှတ်တမ်း မရှိပါ။',
    statementDetailsHiddenNote: 'ကိုယ်ရေးမှတ်ချက်များ ဖျောက်ထားသည်',
    openVoucher: 'ဖြတ်ပိုင်း',
    emptySplitBillsTitle: 'ဘေလ်ခွဲမှတ်တမ်း မရှိသေးပါ',
    emptySplitBillsSubtitle: 'ကုန်ကျစရိတ်ခွဲဝေရန်နှင့် WhatsApp ဖြတ်ပိုင်းပို့ရန် ဘေလ်အသစ်တစ်ခု ဖန်တီးပါ။',
    editPaymentDetailsLink: 'ငွေလွှဲအချက်အလက် ပြင်ဆင်ရန်',
    voucherPaymentHeader: 'ငွေလွှဲရန် အချက်အလက်',
    voucherItemsHeader: 'အသေးစိတ် စာရင်း',
    voucherSharesHeader: 'တစ်ဦးချင်း ကျသင့်ငွေ',
    voucherPaidByPrefix: 'ပေးချေသူ စာရင်း',
    voucherFooterNote: 'Pite San (ပိုက်ဆံ) မှ ထုတ်ပေးသည်',

    soundOn: 'အသံဖွင့်',
    soundMuted: 'အသံပိတ်',
    cloudSynced: 'Cloud ချိတ်ပြီး',
    cloudSyncing: 'ချိတ်ဆက်နေ...',
    cloudOffline: 'အော့ဖ်လိုင်းသိမ်း',
    cloudLocalOnly: 'Cloud ချိတ်ရန်',
    cloudAuthTitle: 'Cloud Sync နှင့် အကောင့်',
    cloudAuthSubtitle: 'လက်တော့ပ်နှင့် ဖုန်းကြား ငွေစာရင်း၊ ဘေလ်ခွဲနှင့် ဆက်တင်များကို တိုက်ရိုက်ချိတ်ဆက်ပါ။',
    cloudNotConfiguredTitle: 'Firebase Config လိုအပ်ပါသည်',
    cloudNotConfiguredDesc: 'Cloud Sync ဖွင့်ရန် .env.local တွင် VITE_FIREBASE_* တန်ဖိုးများ ထည့်သွင်းပါ။ လက်ရှိတွင် စက်အတွင်း၌သာ သိမ်းဆည်းထားပါသည်။',
    continueWithGoogle: 'Google ဖြင့် ဝင်ရောက်ရန်',
    emailLabel: 'အီးမေးလ်',
    passwordLabel: 'စကားဝှက်',
    signInBtn: 'အကောင့်ဝင်ရန်',
    createAccountBtn: 'အကောင့်အသစ်ဖွင့်ရန်',
    switchToSignUp: 'အကောင့်မရှိသေးဘူးလား? အသစ်ဖွင့်ပါ',
    switchToSignIn: 'အကောင့်ရှိပြီးသားလား? ဝင်ရောက်ပါ',
    signOutBtn: 'အကောင့်ထွက်ရန်',
    signedInAs: 'ဝင်ရောက်ထားသူ',
    syncOfflineCacheNote: 'အင်တာနက်မရှိချိန်တွင်လည်း Firestore အော့ဖ်လိုင်းကက်ရှ်ဖြင့် အသုံးပြုနိုင်ပါသည်။',
    notificationsTitle: 'အသိပေးချက်နှင့် သတိပေးချက်များ',
    notificationsSubtitle: 'မပေးရသေးသော ဘေလ်ခွဲများနှင့် နေ့စဉ်အသုံးစရိတ် မှတ်တမ်းတင်ရန် သတိပေးချက်။',
    browserNotificationsLabel: 'ဘရောက်ဇာ အသိပေးချက်',
    browserNotifGranted: 'ခွင့်ပြုပြီး',
    browserNotifDefault: 'မဖွင့်ရသေးပါ',
    browserNotifDenied: 'ဘရောက်ဇာမှ ပိတ်ထားသည်',
    browserNotifUnsupported: 'ဤဘရောက်ဇာတွင် မပံ့ပိုးပါ',
    enableBrowserNotifBtn: 'ခွင့်ပြုချက်ဖွင့်ရန်',
    testNotificationBtn: 'သတိပေးချက် စမ်းသပ်ပို့ရန်',
    dailyReminderToggle: 'နေ့စဉ် အသုံးစရိတ် မှတ်တမ်းသတိပေးချက်',
    dailyReminderTimeLabel: 'သတိပေးမည့် အချိန်',
    unpaidSplitRemindersTitle: 'မပေးရသေးသော ဘေလ်ခွဲများ',
    noUnpaidSplitReminders: 'ဘေလ်ခွဲအားလုံး စာရင်းရှင်းပြီးပါပြီ!',
    dailyLogReminderTitle: 'နေ့စဉ် ငွေစာရင်း စစ်ဆေးချက်',
    dailyLogDone: 'ယနေ့အတွက် ငွေစာရင်း မှတ်တမ်းတင်ပြီးပါပြီ!',
    dailyLogPending: 'ယနေ့အတွက် ငွေစာရင်း မသွင်းရသေးပါ။',
    logTodayExpenseBtn: 'ယနေ့စာရင်း သွင်းရန်',
    viewBillBtn: 'ဘေလ်ကြည့်ရန်',
    peopleOwePrefix: 'မပေးရသေး',
    saveAction: 'သိမ်းဆည်း',
    savedToast: 'သိမ်းဆည်းပြီး!',
    settingsTitle: 'ဆက်တင်များ',
    settingsSubtitle: 'ပရိုဖိုင်၊ အပြင်အဆင်၊ အသံ၊ အရန်သိမ်းဆည်းမှုနှင့် အကောင့်စီမံခန့်ခွဲမှု။',
    settingsButton: 'ဆက်တင်များ',
    profileSectionTitle: 'အသုံးပြုသူ ပရိုဖိုင်',
    profileSectionSubtitle: 'ခေါင်းစီးတွင် ပြသပြီး သင့် cloud ပရိုဖိုင်သို့ ချိတ်ဆက်ထားသည်။',
    usernameLabel: 'အသုံးပြုသူအမည်',
    usernamePlaceholder: 'ဥပမာ - Peter Kyaw',
    phoneNumberLabel: 'ဖုန်းနံပါတ်',
    phoneNumberPlaceholder: 'ဥပမာ - +95 9 123 456 789',
    emailAddressLabel: 'အီးမေးလ်',
    emailAddressPlaceholder: 'you@example.com',
    saveProfileBtn: 'ပရိုဖိုင် သိမ်းရန်',
    profileSavedToast: 'ပရိုဖိုင် သိမ်းဆည်းပြီး!',
    preferencesSectionTitle: 'အသံ၊ တုန်ခါမှုနှင့် အပြင်အဆင်',
    soundEffectsLabel: 'အသံသက်ရောက်မှုများ',
    soundEffectsDesc: 'Web Audio UI အသံများနှင့် ချိုင်းသံများကို ဖွင့်ထားမည်။',
    hapticFeedbackLabel: 'တုန်ခါမှု တုံ့ပြန်ချက်',
    hapticFeedbackDesc: 'နှိပ်ခြင်း၊ သိမ်းဆည်းခြင်းနှင့် ပြောင်းလဲခြင်းများတွင် အနည်းငယ် တုန်ခါမည်။',
    seasonalEffectsLabel: 'ရာသီပွဲတော် သက်ရောက်မှုများ (ဖွင့်/ပိတ်)',
    seasonalEffectsDesc: 'ရက်စွဲအလိုက် နူးညံ့သော ပွဲတော် ambient သက်ရောက်မှုများ။',
    languageLabel: 'ဘာသာစကား',
    displayCurrencyLabel: 'ပြသငွေကြေး',
    colorModeLabel: 'အလင်း/အမှောင် မုဒ်',
    colorModeSubtitle: 'အလင်းမုဒ်နှင့် အမှောင်မုဒ်ကို အပြင်အဆင်တိုင်းနှင့် သီးခြားရွေးချယ်နိုင်ပါသည်။',
    colorModeLightDesc: 'တောက်ပပြီး ပေါ့ပါးသော မျက်နှာပြင်',
    colorModeDarkDesc: 'နူးညံ့ပြီး မျက်စိသက်သာသော မျက်နှာပြင်',
    cloudAccountSectionTitle: 'Cloud Sync နှင့် အကောင့်',
    openCloudAccountBtn: 'Cloud Sync နှင့် အကောင့် ဖွင့်ရန်',
    themeSectionTitle: 'အပြင်အဆင်',
    themeSectionSubtitle: 'အရောင်နှင့် စာလုံးပုံစံ တွဲဖက်မှုကို ရွေးပါ — အလင်း/အမှောင် နှစ်မျိုးလုံးအတွက်။',
    themeAlabaster: 'Alabaster & Sage',
    themeAlabasterDesc: 'နွေးထွေးသော alabaster/slate neumorphism · Inter + JasmineUnicode',
    themeObsidian: 'Midnight Obsidian',
    themeObsidianDesc: 'နက်မှောင်သော glassmorphism · Sora + MyanmarBagan',
    themeKyatGold: 'Warm Kyat Gold',
    themeKyatGoldDesc: 'နွေးထွေးသော နို့ရောင် သဲဖြူနှင့် ရွှေစိမ်းပြာ · Nunito + BurmeseHandwriting',
    themeMintFrost: 'Mint Frost',
    themeMintFrostDesc: 'အေးမြသော pastel မက်တန်မှန်နှင့် မြစိမ်းရောင် · Inter + CherryUnicode',
    dataSectionTitle: 'ဒေတာနှင့် အကောင့် စီမံခန့်ခွဲမှု',
    dataSectionSubtitle: 'အရန်သိမ်းဆည်းခြင်း၊ စက်ရုံမူလပြန်ထားခြင်းနှင့် အကောင့်အပြီးတိုင်ဖျက်ခြင်း။',
    downloadOfflineData: 'အော့ဖ်လိုင်းဒေတာ ဆွဲချရန်',
    downloadOfflineDataDesc: 'စာရင်းများ၊ ငွေစာရင်းမှတ်တမ်းများ၊ ဘေလ်ခွဲများ၊ အမျိုးအစားများနှင့် ပရိုဖိုင်ဆက်တင်များ ပါဝင်သော JSON အရန်ဖိုင်ကို ရက်စွဲပါ ဆွဲချပါ။',
    importBackupBtn: 'အရန်ဖိုင် တင်သွင်းရန်',
    importBackupDesc: 'စစ်ဆေးအတည်ပြုပြီးနောက် Pite San JSON အရန်ဖိုင်မှ စာရင်းများ၊ မှတ်တမ်းများ၊ ဘေလ်ခွဲများနှင့် ဆက်တင်များကို ပြန်လည်ထည့်သွင်းပါ။ လက်ရှိဒေတာ အစားထိုးခံရပါမည်။',
    importBackupInvalid: 'ဤဖိုင်သည် မှန်ကန်သော Pite San အရန်ဖိုင် မဟုတ်ပါ။',
    importBackupTooLarge: 'ဤအရန်ဖိုင် အရွယ်အစား ကြီးလွန်းနေပါသည်။',
    importBackupConfirmDesc: 'ဤအရန်ဖိုင်ကို ပြန်လည်ထည့်သွင်းမည်လား? လက်ရှိ စာရင်းများ၊ မှတ်တမ်းများနှင့် ဆက်တင်များ အစားထိုးခံရပါမည်။',
    importBackupConfirmBtn: 'အရန်ဖိုင်မှ ပြန်ထည့်ရန်',
    importBackupSummary: 'စာရင်း {accounts} · မှတ်တမ်း {transactions} · ဘေလ်ခွဲ {splits} · အမျိုးအစား {categories}',
    importBackupSuccess: 'အရန်ဖိုင်မှ ပြန်လည်ထည့်သွင်းပြီးပါပြီ။',
    importBackupFailed: 'အရန်ဖိုင်မှ ပြန်လည်ထည့်သွင်းမရပါ။',
    resetFactoryTitle: 'စုစုပေါင်းပုံစံ ပြန်လည်သတ်မှတ်ရန် (Factory Reset)',
    resetFactoryDesc: 'စက်အတွင်းဒေတာနှင့် Firestore ဒေတာအားလုံးကို ရှင်းလင်းပြီး မူလအတိုင်း ပြန်ထားမည်။',
    resetFactoryBtn: 'စုစုပေါင်းပုံစံ ပြန်ထားရန်',
    resetFactoryStep1: 'အားလုံးကို ဖျက်ရန် သေချာပါသလား?',
    resetFactoryStep2: 'နောက်ဆုံးအတည်ပြုချက် — ၎င်းကို ပြန်လည်ရယူ၍ မရနိုင်ပါ။',
    resetFactoryConfirmBtn: 'ဟုတ်ကဲ့၊ အားလုံးပြန်ထားပါ',
    deleteAccountTitle: 'အကောင့်ဖျက်ရန်',
    deleteAccountDesc: 'သင့် Firestore ဒေတာနှင့် Firebase Authentication အကောင့်ကို အပြီးတိုင်ဖျက်ပြီး အကောင့်ထွက်ပေးမည်။',
    deleteAccountBtn: 'အကောင့်ဖျက်ရန်',
    deleteAccountConfirmPrompt: 'အကောင့်နှင့် cloud ဒေတာအားလုံးကို အပြီးတိုင်ဖျက်မည်လား?',
    deleteAccountConfirmBtn: 'အကောင့်ဖျက်ရန် အတည်ပြုပါ',
    deleteAccountPasswordLabel: 'စကားဝှက် အတည်ပြုပါ',
    deleteAccountPasswordPlaceholder: 'အတည်ပြုရန် စကားဝှက်ထည့်ပါ',
    deleteAccountReauthNote: 'လုံခြုံရေးအတွက် အကောင့်မဖျက်မီ Firebase မှ ပြန်လည်အတည်ပြုရန် တောင်းဆိုနိုင်ပါသည်။',
    deleteAccountFinalWarning: 'ဤလုပ်ဆောင်ချက်သည် ဒေတာအားလုံးကို အပြီးတိုင်ဖျက်မည်ဖြစ်၍ ပြန်လည်ရယူ၍ မရနိုင်ပါ။',
    reopenTutorialBtn: 'နောက်ထပ် လမ်းညွှန်ပြသရန်',
    reopenTutorialDesc: 'Pite San ၏ ၄ ဆင့်လမ်းညွှန်ကို အချိန်မရွေး ပြန်ကြည့်ပါ။',
    developerFooter: 'Developed by Peter Kyaw for community use',
    developerNote:
      'မင်္ဂလာပါ၊ ကျွန်တော် Peter ပါ။ Pite San (ပိုက်ဆံ) ကို ကျွန်တော်နဲ့ ချစ်သူတို့ နေ့စဉ် အသုံးစရိတ်တွေကို လွယ်ကူပေါ့ပါးစွာ မှတ်တမ်းတင်နိုင်ဖို့ ရည်ရွယ်ပြီး ဖန်တီးခဲ့တာပါ။ နေ့တိုင်း စာရင်းလိုက်ရေးရတာ ပျင်းတဲ့သူတိုင်း အခမဲ့ အသုံးပြုနိုင်အောင် အများပြည်သူအတွက် မျှဝေပေးထားပါတယ်။ ကိုယ်ရေးလုံခြုံမှု: သင့်ငွေကြေးအချက်အလက်တွေဟာ သင့်ထိန်းချုပ်မှုအောက်မှာပဲ ရှိနေပြီး စက်ထဲမှာပဲ သိမ်းဆည်းထားသလို Cloud Sync သုံးရင်လည်း သင့်ကိုယ်ပိုင်အကောင့်တစ်ခုတည်းကသာ ကြည့်ရှုနိုင်ပါတယ်။ AI API Key ထည့်သုံးရင်လည်း သင့်စက်ထဲမှာပဲ လုံခြုံစွာ သိမ်းထားပေးပါတယ်။',
    avatarLabel: 'အဆက်အသွယ် ပုံ',
    avatarHint: 'ကြိုက်နှစ်သက်ရာ ရွေးပါ',
    avatarInitials: 'အစအန',
    categoryBudgetsTitle: 'အမျိုးအစားအလိုက် ဘတ်ဂျက်',
    categoryBudgetsSubtitle: 'အရေးကြီးသော အမျိုးအစားများအတွက် နေ့စဉ်သုံး ကန့်သတ်ချက် သတ်မှတ်ပါ။',
    categoryBudgetLabel: 'ကန့်သတ်ချက်',
    setCategoryBudget: 'အမျိုးအစား ကန့်သတ်ချက် ထည့်ရန်',
    noCategoryBudgets: 'အမျိုးအစား ကန့်သတ်ချက် မရှိသေးပါ။',
    clearCategoryBudget: 'ရှင်းရန်',
    budgetTemplatesTitle: 'ဘတ်ဂျက် ပုံစံများ',
    budgetTemplatesSubtitle: 'ဒီလ ဝင်ငွေအပေါ် အခြေခံပြီး တစ်ချက်နှိပ်ရုံဖြင့် လစာခွဲဝေနိုင်သည်။',
    budgetTemplateBalanced: '၅၀ / ၃၀ / ၂၀ မျှတ',
    budgetTemplateBalancedDesc: '၅၀% လိုအပ်ချက် • ၃၀% ဆန္ဒ • ၂၀% စုငွေ',
    budgetTemplateStudent: 'ကျောင်းသား / တင်းကျပ် ဘတ်ဂျက်',
    budgetTemplateStudentDesc: '၆၅% မရှိမဖြစ် • ၁၅% ပညာ/သွားလာရေး • ၁၀% ပျော်ရွှင်မှု • ၁၀% စုငွေ',
    budgetTemplateSaver: 'ပြင်းထန်စုငွေ',
    budgetTemplateSaverDesc: '၄၅% လိုအပ်ချက် • ၁၅% ဆန္ဒ • ၄၀% စုငွေ',
    applyBudgetTemplate: 'အသုံးပြုရန်',
    templateAppliedToast: 'ဘတ်ဂျက်ပုံစံ သုံးပြီးပါပြီ!',
    templateIncomeHint: 'ဒီလ ဝင်ငွေအနည်းငယ် မှတ်တမ်းတင်ပါက တစ်ချက်နှိပ် ပုံစံများ ရနိုင်ပါမည်။',
    voiceMyanmarUnsupportedTitle: 'ဤနေရာတွင် မြန်မာစကားဖြင့် တိုက်ရိုက်ဖော်ထုတ်မှု မရနိုင်ပါ',
    voiceMyanmarUnsupportedDesc:
      'ဤဘရောက်ဇာသည် မြန်မာစကားကို တိုက်ရိုက် စာဖြစ်အောင် မလုပ်နိုင်ပါ။ မိုက်ကို အင်္ဂလိပ်သို့ ပြောင်းပါ၊ သို့မဟုတ် Smart Quick-Log အကွက်ထဲတွင် ဖုန်းကီးဘုတ်၏ မြန်မာအသံစာရိုက်ခြင်းကို အသုံးပြုပါ။',
    voiceSwitchToEnglish: 'မိုက်ကို အင်္ဂလိပ်သို့ ပြောင်းရန်',
    voiceUseKeyboard: 'ကီးဘုတ် အသံစာရိုက်ခြင်း သုံးရန်',
    voiceNoSpeechError: 'အသံ မကြားရပါ။ မိုက်နှင့် နီးကပ်စွာ ထပ်ပြောကြည့်ပါ။',
    voiceNetworkError: 'အသံဖော်ထုတ်ရန် ကွန်ရက်ချိတ်ဆက်မှု လိုအပ်နေပါသည်။',
    voicePermissionError: 'မိုက်ခရိုဖုန်း အသုံးပြုခွင့် ပိတ်ထားပါသည်။ ဘရောက်ဇာ ဆက်တင်တွင် ခွင့်ပြုပါ။',
    voiceKeyboardHint: 'အကြံပြုချက် - အကွက်ကို နှိပ်ပြီး ကီးဘုတ်၏ 🎤 မြန်မာအသံစာရိုက်ခြင်းကို သုံးပါ။',
    versionLabel: 'ဗားရှင်း',
    tutorialSkip: 'ကျော်ရန်',
    tutorialNext: 'ရှေ့သို့',
    tutorialGetStarted: 'စတင်ရန်',
    tutorialWelcomeTitle: 'Pite San မှ ကြိုဆိုပါသည်',
    tutorialStep1Title: 'စာရင်းများနှင့် အဆက်အသွယ် ခြေရာခံခြင်း',
    tutorialStep1Desc: 'ငွေသား၊ ဘဏ်၊ e-wallet သို့မဟုတ် အဆက်အသွယ်/လူတစ်ဦးချင်း စာရင်းကို ထည့်ပြီး မျှဝေငွေလက်ကျန်များကို ခြေရာခံပါ။',
    tutorialStep2Title: 'နေ့စဉ်မှတ်တမ်းနှင့် ပြက္ခဒိန်',
    tutorialStep2Desc: 'ငွေကြေးမည်သည့်အမျိုးအစားမဆို ဝင်ငွေ/အသုံးစရိတ် မှတ်တမ်းတင်ပြီး ပြက္ခဒိန်တွင် နေ့စဉ်အသုံးစရိတ်ကို ကြည့်ပါ။',
    tutorialStep3Title: 'ဘေလ်ခွဲခြင်းနှင့် WhatsApp ဓာတ်ပုံဖြတ်ပိုင်း',
    tutorialStep3Desc: 'ဘေလ်ခွဲပါ သို့မဟုတ် ရက်စွဲအပိုင်းအခြားအလိုက် ငွေစာရင်းကို PNG ပုံအဖြစ် ထုတ်ပြီး WhatsApp တွင် မျှဝေပါ။',
    tutorialStep4Title: 'Cloud Sync နှင့် အရန်သိမ်းဆည်းခြင်း',
    tutorialStep4Desc: 'သင့်ဒေတာသည် စက်များကြား အလိုအလျောက် ချိတ်ဆက်ပြီး ဆက်တင်များတွင် အော့ဖ်လိုင်းအရန်ကို အချိန်မရွေး ထုတ်ယူနိုင်ပါသည်။',
    profileBadgeLabel: 'ပရိုဖိုင်',
    guestLabel: 'ဧည့်သည်အသုံးပြုသူ',
    quickAdd: 'အမြန်ထည့်ရန်',
    recentCategories: 'မကြာသေးမီ',
    transferNoImpactHint:
      'လွှဲပြောင်းမှုများသည် သင့်ကိုယ်ပိုင်စာရင်းများကြား ငွေရွှေ့ခြင်းသာဖြစ်ပြီး ဝင်ငွေ/အသုံးစရိတ်တွင် မပါဝင်ပါ။',
    spendingBreakdownTitle: 'လစဉ် အသုံးစရိတ်',
    spendingBreakdownSubtitle: 'ဤလအတွင်း ငွေသုံးခဲ့သည့် နေရာများ',
    topCategoriesLabel: 'အသုံးများသော အမျိုးအစားများ',
    noExpensesShort: 'ဤလအတွင်း အသုံးစရိတ် မှတ်တမ်း မရှိသေးပါ။',
    monthlyBudgetLabel: 'လစဉ် ဘတ်ဂျက်',
    monthlyBudgetHint: 'မဖြစ်မနေမဟုတ်ပါ — နူးညံ့သော သုံးစွဲရန်ပန်းတိုင် သတ်မှတ်ပါ။',
    setMonthlyBudget: 'လစဉ် ဘတ်ဂျက် သတ်မှတ်ရန်',
    editBudget: 'ပြင်ရန်',
    saveBudget: 'ဘတ်ဂျက် သိမ်းရန်',
    clearBudget: 'ရှင်းရန်',
    budgetRemaining: 'ဤလ ကျန်ငွေ',
    budgetProgress: 'အသုံးပြုပြီး',
    budgetReached: 'ပန်းတိုင်ပြည့်ပြီ — သတိထားသုံးစွဲမှုတိုင်း တန်ဖိုးရှိပါသည်။',
    budgetOver: 'အနည်းငယ် ကျော်သွားပါပြီ — ဖိအားမရှိပါ၊ အချိန်မရွေး ပြင်နိုင်ပါသည်။',
    multiCurrencyNote: 'လက်ကျန်များကို ငွေကြေးအလိုက် ခွဲပြထားပြီး ရောနှော တွက်ချက်ထားခြင်း မရှိပါ။',
    currenciesLabel: 'ငွေကြေး',
    liquidShort: 'လက်ကျန်',
    owedShort: 'ရရန်',
    oweShort: 'ပေးရန်',
    privacyModeShow: 'ပမာဏများ ပြရန်',
    privacyModeHide: 'ပမာဏများ ဖျောက်ရန်',
    privacyModeOn: 'ကိုယ်ရေးကာကွယ်မုဒ် ဖွင့်ထားသည်',
    privacyModeOff: 'ကိုယ်ရေးကာကွယ်မုဒ် ပိတ်ထားသည်',
    backupReminderTitle: 'အရန်သိမ်းဆည်းရန် သတိပေးချက်',
    backupReminderDesc: 'သင့်စာရင်းများနှင့် ငွေစာရင်းမှတ်တမ်းများကို သင့်စက်ထဲတွင် လုံခြုံစွာ သိမ်းဆည်းထားပါ။',
    backupReminderNever: 'အရန်ဖိုင် မထုတ်ယူရသေးပါ။',
    backupReminderOverdue: 'နောက်ဆုံး အရန်ထုတ်ယူချိန်မှ ၃၀ ရက်ကျော် ကြာသွားပါပြီ။',
    backupReminderLast: 'နောက်ဆုံး အရန်သိမ်းချိန်',
    backupReminderDismiss: 'ပိတ်ရန်',
    voiceHoldHint: 'အသံအတွက် ဖိထားပါ · ကိုယ်တိုင်ထည့်ရန် နှိပ်ပါ',
    voiceReleaseHint: 'လွှတ်လိုက်ရင် ခွဲခြမ်းစိတ်ဖြာမည်',
    voiceSheetTitle: 'အသံဖြင့် မှတ်တမ်းတင်ရန်',
    voiceSheetSubtitle: 'အင်္ဂလိပ် သို့မဟုတ် မြန်မာလို သဘာဝကျစွာ ပြောပါ',
    voiceSheetIdleHint: 'မိုက်ခရိုဖုန်းကို နှိပ်ပြီး သုံးစွဲ/ရရှိသည့် ငွေအကြောင်း ပြောပါ။',
    voiceSheetListening: 'နားထောင်နေသည်…',
    voiceSheetTapToSpeak: 'ပြောရန် နှိပ်ပါ',
    voiceSheetStopAndLog: 'ရပ်ပြီး မှတ်တမ်းတင်ရန်',
    voiceSheetTypeInstead: 'စာရိုက်ရန်',
    voiceSheetUnsupported: 'ဤဘရောက်ဇာတွင် အသံဖော်ထုတ်ခြင်း မရနိုင်ပါ။',
    voiceMicErrorToast: 'မိုက်ခရိုဖုန်း အသုံးပြု၍မရပါ။ ကိုယ်တိုင်ထည့်ရန် ဖွင့်နေသည်။',
    smartAiSectionTitle: 'အသံစမတ်နှင့် AI',
    smartAiSectionSubtitle:
      'ရှုပ်ထွေးသော သဘာဝစာကြောင်းများအတွက် ရွေးချယ်နိုင်သော Gemini ခွဲခြမ်းစိတ်ဖြာမှု။',
    geminiApiKeyLabel: 'Gemini API Key',
    geminiApiKeyPlaceholder: 'AIza...',
    geminiApiKeyDesc:
      'ဤစက်ထဲတွင် localStorage ၌သာ သိမ်းဆည်းပြီး မည်သည့်နေရာသို့မျှ မတင်ပို့ပါ။ ဗလာထားပါက အော့ဖ်လိုင်းခွဲခြမ်းစိတ်ဖြာမှုကို အသုံးပြုမည်။',
    geminiApiKeyClear: 'Key ရှင်းရန်',
    geminiAiEnabled: 'AI ခွဲခြမ်းစိတ်ဖြာမှု ဖွင့်ထားသည် · gemini-2.5-flash',
    geminiOfflineMode: 'အော့ဖ်လိုင်းခွဲခြမ်းစိတ်ဖြာမှု ဖွင့်ထားသည် (key မရှိ)',
    geminiAiRefining: 'AI ပြန်လည်ချိန်ညှိနေသည်…',
    permissionsSectionTitle: 'ခွင့်ပြုချက်များ',
    permissionsSectionSubtitle: 'မိုက်ခရိုဖုန်းခွင့်ပြုချက်နှင့် ညနေပိုင်း နူးညံ့သော သတိပေးချက်များ။',
    micAccessLabel: 'မိုက်ခရိုဖုန်း ခွင့်ပြုချက်',
    micPermissionGranted: 'ခွင့်ပြုပြီး',
    micPermissionDenied: 'ငြင်းပယ်ထားသည် — ဘရောက်ဇာဆက်တင်တွင် ဖွင့်ပါ',
    micPermissionPrompt: 'မတောင်းခံရသေးပါ — Allow Mic ကို နှိပ်ပါ',
    micPermissionUnknown: 'မတောင်းခံရသေးပါ',
    allowMicBtn: 'မိုက်ခွင့်ပြုရန်',
    micGrantedBtn: 'မိုက်အသင့်ဖြစ်ပြီ',
    requestingPermission: 'တောင်းခံနေသည်…',
    notificationsAccessLabel: 'အသိပေးချက်နှင့် နေ့စဉ်သတိပေးချက်',
    notifPermissionGranted: 'ခွင့်ပြုပြီး',
    notifPermissionDenied: 'ငြင်းပယ်ထားသည် — ဘရောက်ဇာဆက်တင်တွင် ပိတ်ထားသည်',
    notifPermissionPrompt: 'မတောင်းခံရသေးပါ — Enable Notifications ကို နှိပ်ပါ',
    notifPermissionUnsupported: 'ဤဘရောက်ဇာတွင် မပံ့ပိုးပါ',
    enableNotificationsBtn: 'အသိပေးချက်ဖွင့်ရန်',
    notifNeedsPermissionHint:
      'ယနေ့အသုံးစရိတ် မှတ်တမ်းတင်ရန် ညနေ ၈:၃၀ သတိပေးချက်ရရှိရန် အသိပေးချက်ခွင့်ပြုပါ။',
    giftOptionLabel: 'လက်ဆောင် / အပေး (ပြန်မပေးရ)',
    giftFromPersonLabel: 'ပေးသူအမည် (မဖြစ်မနေမဟုတ်)',
    giftFromPersonPlaceholder: 'ဥပမာ - Mom, Grace, Friend',
    giftBadge: 'လက်ဆောင်',
    giftHint:
      'ရရှိသော လက်ဆောင် — သင့်လက်ကျန်သို့ ပေါင်းထည့်သည်။ ကြွေးမဟုတ်သလို ဘေလ်ခွဲ/ရရန်ပေးရန်တွင် မပါဝင်ပါ။',
    giftFromPrefix: 'မှ',
    updateAvailableTitle: 'ဗားရှင်းအသစ် ရရှိနိုင်ပါပြီ',
    updateAvailableDesc: 'Pite San ဗားရှင်းအသစ် အသင့်ဖြစ်နေပါပြီ။',
    refreshNowBtn: 'ပြန်လည်စတင်ရန်',
    errorBoundaryTitle: 'တစ်ခုခု မှားယွင်းသွားပါသည်',
    errorBoundaryMessage:
      'Pite San တွင် မမျှော်လင့်ထားသော အမှားတစ်ခု ဖြစ်ပေါ်ခဲ့သည်။ သင့်ဒေတာကို ဤစက်ထဲတွင် သိမ်းဆည်းထားဆဲဖြစ်ပါသည် — ထပ်စမ်းကြည့်ပါ သို့မဟုတ် အက်ပ်ကို ပြန်လည်ဖွင့်ပါ။',
    errorBoundaryRetry: 'ထပ်စမ်းကြည့်ရန်',
    errorBoundaryReload: 'အက်ပ်ပြန်ဖွင့်ရန်',
  },
};
