// import i18n from "i18next";
// import { initReactI18next } from "react-i18next";
// import { getLocales } from "expo-localization";
// const defaultLanguage = getLocales()[0]?.languageCode;
// const resources = {
//   en: {
//     translation: require("./locales/en.json"),
//   },
//   ar: {
//     translation: require("./locales/ar.json"),
//   },
// };

// i18n.use(initReactI18next).init({
//   resources,
//   lng: defaultLanguage || "en",
//   fallbackLng: "en",
// });

// const getLanguage = async () => {
//     const storedLang = await AsyncStorage.getItem("app.language");
//     if (storedLang && resources[storedLang]) {
//         I18nManager.allowRTL(storedLang === "ar");
//         I18nManager.forceRTL(storedLang === "ar");
//         i18.changeLanguage(storedLang);
//     }
// };

//getLanguage();

export type Language = "ar" | "en";
export type Currency = "SYP" | "USD" | "EUR" | "JOD" | "AED";

export interface CurrencyConfig {
  code: Currency;
  symbol: string;
  nameAr: string;
  nameEn: string;
  rateToSYP?: number; // For future currency conversion
}

export const currencies: Record<Currency, CurrencyConfig> = {
  SYP: {
    code: "SYP",
    symbol: "ل.س",
    nameAr: "ليرة سورية",
    nameEn: "Syrian Pound",
  },
  USD: {
    code: "USD",
    symbol: "$",
    nameAr: "دولار أمريكي",
    nameEn: "US Dollar",
    rateToSYP: 13000, // Example rate
  },
  EUR: {
    code: "EUR",
    symbol: "€",
    nameAr: "يورو",
    nameEn: "Euro",
    rateToSYP: 14000,
  },
  JOD: {
    code: "JOD",
    symbol: "د.أ",
    nameAr: "دينار أردني",
    nameEn: "Jordanian Dinar",
    rateToSYP: 18500,
  },
  AED: {
    code: "AED",
    symbol: "د.إ",
    nameAr: "درهم إماراتي",
    nameEn: "UAE Dirham",
    rateToSYP: 3500,
  },
};

// Translations
export const translations = {
  ar: {
    // Common
    app_name: "دفتر الديون",
    welcome: "مرحباً بك في تطبيق إدارة الديون",
    save: "حفظ",
    cancel: "إلغاء",
    delete: "حذف",
    edit: "تعديل",
    loading: "جاري التحميل...",
    error: "خطأ",
    success: "تم بنجاح",
    yes: "نعم",
    no: "لا",
    back: "رجوع",
    search: "بحث",
    all: "الكل",
    try_different_search: "حاول مصطلح بحث مختلف",
    no_results: "لم يتم العثور على نتائج",
    clear: "مسح",
    ok: "حسناً",
    credit: "دائن",

    // Validation & errors
    enter_customer_name: "الرجاء إدخال اسم الزبون",
    enter_valid_amount: "الرجاء إدخال مبلغ صحيح",
    amount_too_large: "المبلغ كبير جداً",
    save_transaction_error: "حدث خطأ أثناء حفظ العملية",
    load_customer_error: "حدث خطأ في تحميل بيانات العميل",
    delete_transaction_success: "تم حذف المعاملة بنجاح",
    delete_transaction_error: "حدث خطأ أثناء حذف المعاملة",
    delete_customer_success: "تم حذف العميل بنجاح",
    delete_customer_error: "حدث خطأ أثناء حذف العميل",
    delete_customer_confirm:
      'هل أنت متأكد من حذف "{name}"؟\n\nسيتم حذف جميع معاملاته بشكل دائم.',
    delete_transaction_confirm: "هل أنت متأكد من حذف {type} بقيمة {amount}؟",
    customer_not_found_message: "العميل غير موجود",

    // Add transaction form
    enter_customer_placeholder: "أدخل اسم الزبون",
    amount_hint: "المبلغ المقترض أو المدفوع",
    debt_info: "سيتم إضافة هذا المبلغ كدين على الزبون",
    payment_info: "سيتم خصم هذا المبلغ من ديون الزبون",
    quick_amounts: "مبالغ سريعة",

    // Dashboard
    debt_payment_ratio: "نسبة الديون إلى الدفعات",
    debts_label: "الديون",
    payments_label: "الدفعات",
    start_add_transaction: "ابدأ بإضافة معاملة جديدة",

    // Customer detail
    share_statement: "مشاركة كشف الحساب",

    // Share
    share_whatsapp: "واتساب",
    share_copy: "نسخ",
    share_share: "مشاركة",
    whatsapp_not_installed: "واتساب غير مثبت",
    whatsapp_open_web: "هل تريد فتح الرسالة في متصفح الويب؟",
    open_in_browser: "فتح في المتصفح",
    install_whatsapp: "تثبيت واتساب",
    share_error: "حدث خطأ أثناء محاولة المشاركة",
    copied: "تم النسخ",
    copied_message: "تم نسخ كشف الحساب. يمكنك لصقه في واتساب أو أي تطبيق آخر.",
    open_whatsapp: "فتح واتساب",
    copy_error: "حدث خطأ أثناء النسخ",

    // WhatsApp statement template
    statement_title: "كشف حساب",
    statement_customer: "الزبون",
    statement_date: "التاريخ",
    statement_transactions: "المعاملات",
    statement_balance: "المبلغ المستحق",
    please_pay: "نرجو تسديد المبلغ في أقرب وقت ممكن.",
    credit_balance: "يوجد رصيد دائن لديك.",
    account_balanced: "الحساب متوازن.",
    statement_footer: "تم إنشاء هذا الكشف بواسطة تطبيق دفتر الديون",
    show_details: "عرض التفاصيل",
    hide_details: "إخفاء التفاصيل",
    swipe_to_delete_hint: "اسحب لليسار للحذف",
    share_via_whatsapp: "مشاركة عبر واتساب",
    share_via_other_apps: "مشاركة عبر تطبيقات أخرى",
    other_apps: "تطبيقات أخرى",
    share_success: "تمت المشاركة بنجاح",
    statement_for: "كشف حساب لـ",

    // Dashboard
    net_balance: "صافي المبالغ المستحقة",
    total_debts: "إجمالي الديون",
    total_payments: "إجمالي الدفعات",
    customers_count: "عدد العملاء",
    transactions_count: "عدد المعاملات",
    quick_actions: "إجراءات سريعة",
    new_transaction: "معاملة جديدة",
    view_customers: "عرض العملاء",
    recent_transactions: "آخر المعاملات",
    view_all: "عرض الكل",
    last_update: "آخر تحديث",

    // Customer
    customer: "العميل",
    customer_name: "اسم الزبون",
    customers: "الزبائن",
    no_customers: "لا توجد سجلات",
    add_customer: "إضافة عميل جديد",
    delete_customer: "حذف العميل",
    search_customers: "ابحث عن العملاء...",
    customer_details: "تفاصيل العميل",
    add_first_customer: "إضافة أول عميل لبدء العمل",
    total_customers: "إجمالي العملاء",
    customer_not_found: "العميل غير موجود",
    current_balance: "الرصيد الحالي",
    debtors: "المدينون",
    creditors: "الدائنون",
    total_debt: "إجمالي الديون",
    total_paid: "إجمالي المدفوع",
    transaction_history: "سجل المعاملات",
    no_transactions: "لا توجد معاملات حتى الآن",

    // Transaction
    add_transaction: "إضافة معاملة جديدة",
    delete_transaction: "حذف المعاملة",
    transaction_type: "نوع العملية",
    total_transactions: "إجمالي المعاملات",
    debt: "دين",
    payment: "دفعة",
    amount: "المبلغ",
    debt_added: "تمت إضافة الدين بنجاح",
    payment_added: "تمت إضافة الدفعة بنجاح",
    saving: "جاري حفظ المعاملة...",
    description: "الوصف",
    description_placeholder: "الوصف (اختياري)",
    description_too_long: "الوصف طويل جداً، الحد الأقصى 255 حرف",
    characters: "حروف",
    add_transaction_for: "إضافة معاملة لـ",

    // Status
    debtor: "مدين",
    creditor: "دائن",
    balanced: "متوازن",

    // Settings
    settings: "الإعدادات",
    language: "اللغة",
    arabic: "العربية",
    english: "English",
    currency: "العملة",
    select_currency: "اختر العملة",
    appearance: "المظهر",
    dark_mode: "الوضع المظلم",
    light_mode: "الوضع الفاتح",
    about: "عن التطبيق",
    version: "الإصدار",
  },
  en: {
    // Common
    app_name: "Debt Ledger",
    welcome: "Welcome to Debt Management App",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    loading: "Loading...",
    error: "Error",
    success: "Success",
    yes: "Yes",
    no: "No",
    back: "Back",
    search: "Search",
    all: "All",
    try_different_search: "Try a different search term",
    no_results: "No results found",
    clear: "Clear",
    ok: "OK",
    credit: "Credit",

    // Validation & errors
    enter_customer_name: "Please enter a customer name",
    enter_valid_amount: "Please enter a valid amount",
    amount_too_large: "Amount is too large",
    save_transaction_error: "An error occurred while saving the transaction",
    load_customer_error: "An error occurred while loading customer data",
    delete_transaction_success: "Transaction deleted successfully",
    delete_transaction_error:
      "An error occurred while deleting the transaction",
    delete_customer_success: "Customer deleted successfully",
    delete_customer_error: "An error occurred while deleting the customer",
    delete_customer_confirm:
      'Are you sure you want to delete "{name}"?\n\nAll their transactions will be permanently deleted.',
    delete_transaction_confirm:
      "Are you sure you want to delete {type} of {amount}?",
    customer_not_found_message: "Customer not found",

    // Add transaction form
    enter_customer_placeholder: "Enter customer name",
    amount_hint: "Amount borrowed or paid",
    debt_info: "This amount will be added as debt for the customer",
    payment_info: "This amount will be deducted from the customer's debt",
    quick_amounts: "Quick amounts",

    // Dashboard
    debt_payment_ratio: "Debt to Payment Ratio",
    debts_label: "Debts",
    payments_label: "Payments",
    start_add_transaction: "Start by adding a new transaction",

    // Customer detail
    share_statement: "Share Statement",

    // Share
    share_whatsapp: "WhatsApp",
    share_copy: "Copy",
    share_share: "Share",
    whatsapp_not_installed: "WhatsApp not installed",
    whatsapp_open_web: "Would you like to open the message in a web browser?",
    open_in_browser: "Open in Browser",
    install_whatsapp: "Install WhatsApp",
    share_error: "An error occurred while sharing",
    copied: "Copied",
    copied_message:
      "Statement copied. You can paste it in WhatsApp or any other app.",
    open_whatsapp: "Open WhatsApp",
    copy_error: "An error occurred while copying",

    // WhatsApp statement template
    statement_title: "Account Statement",
    statement_customer: "Customer",
    statement_date: "Date",
    statement_transactions: "Transactions",
    statement_balance: "Balance Due",
    please_pay: "Please settle the amount as soon as possible.",
    credit_balance: "You have a credit balance.",
    account_balanced: "Account is balanced.",
    statement_footer: "Generated by Debt Ledger app",
    show_details: "Show Details",
    hide_details: "Hide Details",
    swipe_to_delete_hint: "Swipe to delete",
    share_via_whatsapp: "Share via WhatsApp",
    share_via_other_apps: "Share via other apps",
    other_apps: "Other Apps",
    share_success: "Statement shared successfully",
    statement_for: "Statement for",

    // Dashboard
    net_balance: "Net Balance",
    total_debts: "Total Debts",
    total_payments: "Total Payments",
    customers_count: "Customers",
    transactions_count: "Transactions",
    quick_actions: "Quick Actions",
    new_transaction: "New Transaction",
    view_customers: "View Customers",
    recent_transactions: "Recent Transactions",
    view_all: "View All",
    last_update: "Last Update",

    // Customer
    customer: "Customer",
    customer_name: "Customer Name",
    customers: "Customers",
    no_customers: "No customers found",
    add_customer: "Add New Customer",
    delete_customer: "Delete Customer",
    search_customers: "Search customers...",
    customer_details: "Customer Details",
    customer_not_found: "Customer not found",
    total_customers: "Total Customers",
    add_first_customer: "Add your first customer to get started!",
    current_balance: "Current Balance",
    debtors: "Debtors",
    creditors: "Creditors",
    total_debt: "Total Debt",
    total_paid: "Total Paid",
    transaction_history: "Transaction History",
    no_transactions: "No transactions yet",

    // Transaction
    add_transaction: "Add Transaction",
    delete_transaction: "Delete Transaction",
    transaction_type: "Transaction Type",
    total_transactions: "Total Transactions",
    debt: "Debt",
    payment: "Payment",
    amount: "Amount",
    debt_added: "Debt added successfully",
    payment_added: "Payment added successfully",
    saving: "Saving transaction...",
    description: "Description",
    description_placeholder: "Description (optional)",
    description_too_long: "Description is too long, maximum 255 characters",
    characters: "characters",
    add_transaction_for: "Add transaction for",

    // Status
    debtor: "Debtor",
    creditor: "Creditor",
    balanced: "Balanced",

    // Settings
    settings: "Settings",
    language: "Language",
    arabic: "Arabic",
    english: "English",
    currency: "Currency",
    select_currency: "Select Currency",
    appearance: "Appearance",
    dark_mode: "Dark Mode",
    light_mode: "Light Mode",
    about: "About",
    version: "Version",
  },
};

// Language Context
export type LanguageContextType = {
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  t: (key: keyof typeof translations.en) => string;
  isRTL: boolean;
};

// Currency Context
export type CurrencyContextType = {
  currency: Currency;
  setCurrency: (curr: Currency) => Promise<void>;
  format: (amount: number) => string;
  getCurrencyConfig: () => CurrencyConfig;
};
