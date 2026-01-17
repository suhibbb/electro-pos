import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Language = "en" | "ar";

interface Translations {
  [key: string]: {
    en: string;
    ar: string;
  };
}

const translations: Translations = {
  // Common
  "app.name": { en: "Electro-POS", ar: "إلكترو-بوس" },
  "app.subtitle": { en: "Restaurant Management System", ar: "نظام إدارة المطاعم" },
  "common.save": { en: "Save", ar: "حفظ" },
  "common.cancel": { en: "Cancel", ar: "إلغاء" },
  "common.delete": { en: "Delete", ar: "حذف" },
  "common.edit": { en: "Edit", ar: "تعديل" },
  "common.add": { en: "Add", ar: "إضافة" },
  "common.search": { en: "Search", ar: "بحث" },
  "common.loading": { en: "Loading...", ar: "جاري التحميل..." },
  "common.logout": { en: "Logout", ar: "تسجيل خروج" },
  "common.login": { en: "Login", ar: "تسجيل دخول" },
  "common.email": { en: "Email", ar: "البريد الإلكتروني" },
  "common.password": { en: "Password", ar: "كلمة المرور" },
  "common.name": { en: "Name", ar: "الاسم" },
  "common.phone": { en: "Phone", ar: "الهاتف" },
  "common.address": { en: "Address", ar: "العنوان" },
  "common.status": { en: "Status", ar: "الحالة" },
  "common.actions": { en: "Actions", ar: "الإجراءات" },
  "common.active": { en: "Active", ar: "نشط" },
  "common.inactive": { en: "Inactive", ar: "غير نشط" },
  "common.yes": { en: "Yes", ar: "نعم" },
  "common.no": { en: "No", ar: "لا" },
  "common.total": { en: "Total", ar: "المجموع" },
  "common.price": { en: "Price", ar: "السعر" },
  "common.quantity": { en: "Quantity", ar: "الكمية" },
  "common.date": { en: "Date", ar: "التاريخ" },
  "common.time": { en: "Time", ar: "الوقت" },
  "common.notes": { en: "Notes", ar: "ملاحظات" },
  "common.description": { en: "Description", ar: "الوصف" },
  
  // Auth
  "auth.signIn": { en: "Sign In", ar: "تسجيل الدخول" },
  "auth.signUp": { en: "Sign Up", ar: "إنشاء حساب" },
  "auth.enterEmail": { en: "Enter your email to continue", ar: "أدخل بريدك الإلكتروني للمتابعة" },
  "auth.selectRole": { en: "Select your role", ar: "اختر دورك" },
  "auth.enterPassword": { en: "Enter your password", ar: "أدخل كلمة المرور" },
  "auth.noAccount": { en: "Don't have an account?", ar: "ليس لديك حساب؟" },
  "auth.hasAccount": { en: "Already have an account?", ar: "لديك حساب بالفعل؟" },
  
  // Roles
  "role.superadmin": { en: "Super Admin", ar: "المدير العام" },
  "role.owner": { en: "Restaurant Owner", ar: "صاحب المطعم" },
  "role.cashier": { en: "Cashier", ar: "كاشير" },
  "role.kitchen": { en: "Kitchen Staff", ar: "طاقم المطبخ" },
  "role.hr": { en: "HR Manager", ar: "مدير الموارد البشرية" },
  
  // Dashboard
  "dashboard.title": { en: "Dashboard", ar: "لوحة التحكم" },
  "dashboard.todaySales": { en: "Today's Sales", ar: "مبيعات اليوم" },
  "dashboard.totalOrders": { en: "Total Orders", ar: "إجمالي الطلبات" },
  "dashboard.activeOrders": { en: "Active Orders", ar: "الطلبات النشطة" },
  "dashboard.menuItems": { en: "Menu Items", ar: "أصناف القائمة" },
  "dashboard.staffMembers": { en: "Staff Members", ar: "أعضاء الفريق" },
  "dashboard.branches": { en: "Branches", ar: "الفروع" },
  "dashboard.recentOrders": { en: "Recent Orders", ar: "الطلبات الأخيرة" },
  "dashboard.quickActions": { en: "Quick Actions", ar: "إجراءات سريعة" },
  
  // Menu
  "menu.title": { en: "Menu Management", ar: "إدارة القائمة" },
  "menu.categories": { en: "Categories", ar: "الفئات" },
  "menu.items": { en: "Items", ar: "الأصناف" },
  "menu.addCategory": { en: "Add Category", ar: "إضافة فئة" },
  "menu.addItem": { en: "Add Item", ar: "إضافة صنف" },
  "menu.categoryName": { en: "Category Name", ar: "اسم الفئة" },
  "menu.itemName": { en: "Item Name", ar: "اسم الصنف" },
  "menu.itemPrice": { en: "Item Price", ar: "سعر الصنف" },
  "menu.available": { en: "Available", ar: "متوفر" },
  "menu.unavailable": { en: "Unavailable", ar: "غير متوفر" },
  
  // POS
  "pos.title": { en: "Point of Sale", ar: "نقطة البيع" },
  "pos.newOrder": { en: "New Order", ar: "طلب جديد" },
  "pos.dineIn": { en: "Dine In", ar: "داخل المطعم" },
  "pos.takeaway": { en: "Takeaway", ar: "سفري" },
  "pos.delivery": { en: "Delivery", ar: "توصيل" },
  "pos.selectTable": { en: "Select Table", ar: "اختر الطاولة" },
  "pos.orderItems": { en: "Order Items", ar: "أصناف الطلب" },
  "pos.subtotal": { en: "Subtotal", ar: "المجموع الفرعي" },
  "pos.tax": { en: "Tax", ar: "الضريبة" },
  "pos.discount": { en: "Discount", ar: "الخصم" },
  "pos.grandTotal": { en: "Grand Total", ar: "المجموع الكلي" },
  "pos.payNow": { en: "Pay Now", ar: "ادفع الآن" },
  "pos.holdOrder": { en: "Hold Order", ar: "تعليق الطلب" },
  "pos.clearOrder": { en: "Clear Order", ar: "مسح الطلب" },
  "pos.cash": { en: "Cash", ar: "نقداً" },
  "pos.card": { en: "Card", ar: "بطاقة" },
  "pos.driverName": { en: "Driver Name", ar: "اسم السائق" },
  "pos.orderNotes": { en: "Order Notes", ar: "ملاحظات الطلب" },
  "pos.printReceipt": { en: "Print Receipt", ar: "طباعة الفاتورة" },
  
  // Shift
  "shift.title": { en: "Shift Management", ar: "إدارة الشفت" },
  "shift.openShift": { en: "Open Shift", ar: "فتح الشفت" },
  "shift.closeShift": { en: "Close Shift", ar: "إغلاق الشفت" },
  "shift.startingCash": { en: "Starting Cash", ar: "النقد الافتتاحي" },
  "shift.endingCash": { en: "Ending Cash", ar: "النقد الختامي" },
  "shift.totalSales": { en: "Total Sales", ar: "إجمالي المبيعات" },
  "shift.cashSales": { en: "Cash Sales", ar: "المبيعات النقدية" },
  "shift.cardSales": { en: "Card Sales", ar: "مبيعات البطاقات" },
  "shift.difference": { en: "Difference", ar: "الفرق" },
  "shift.shiftReport": { en: "Shift Report", ar: "تقرير الشفت" },
  "shift.currentShift": { en: "Current Shift", ar: "الشفت الحالي" },
  
  // Kitchen
  "kitchen.title": { en: "Kitchen Display", ar: "شاشة المطبخ" },
  "kitchen.newOrders": { en: "New Orders", ar: "طلبات جديدة" },
  "kitchen.preparing": { en: "Preparing", ar: "قيد التحضير" },
  "kitchen.ready": { en: "Ready", ar: "جاهز" },
  "kitchen.served": { en: "Served", ar: "تم التقديم" },
  "kitchen.startPreparing": { en: "Start Preparing", ar: "بدء التحضير" },
  "kitchen.markReady": { en: "Mark Ready", ar: "تم التحضير" },
  
  // HR
  "hr.title": { en: "HR Dashboard", ar: "لوحة الموارد البشرية" },
  "hr.employees": { en: "Employees", ar: "الموظفين" },
  "hr.attendance": { en: "Attendance", ar: "الحضور" },
  "hr.shifts": { en: "Shifts", ar: "الشفتات" },
  "hr.leaves": { en: "Leave Requests", ar: "طلبات الإجازة" },
  "hr.payroll": { en: "Payroll", ar: "الرواتب" },
  "hr.hourlyRate": { en: "Hourly Rate", ar: "سعر الساعة" },
  "hr.dailyHours": { en: "Daily Hours", ar: "ساعات العمل اليومية" },
  "hr.monthlySalary": { en: "Monthly Salary", ar: "الراتب الشهري" },
  "hr.totalHours": { en: "Total Hours", ar: "إجمالي الساعات" },
  "hr.addEmployee": { en: "Add Employee", ar: "إضافة موظف" },
  
  // Branches
  "branches.title": { en: "Branches", ar: "الفروع" },
  "branches.addBranch": { en: "Add Branch", ar: "إضافة فرع" },
  "branches.branchName": { en: "Branch Name", ar: "اسم الفرع" },
  "branches.workingHours": { en: "Working Hours", ar: "ساعات العمل" },
  
  // Tables
  "tables.title": { en: "Tables", ar: "الطاولات" },
  "tables.addTable": { en: "Add Table", ar: "إضافة طاولة" },
  "tables.tableNumber": { en: "Table Number", ar: "رقم الطاولة" },
  "tables.capacity": { en: "Capacity", ar: "السعة" },
  "tables.area": { en: "Area", ar: "المنطقة" },
  
  // Settings
  "settings.title": { en: "Settings", ar: "الإعدادات" },
  "settings.profile": { en: "Profile", ar: "الملف الشخصي" },
  "settings.branding": { en: "Branding", ar: "العلامة التجارية" },
  "settings.currency": { en: "Currency", ar: "العملة" },
  "settings.tax": { en: "Tax Settings", ar: "إعدادات الضريبة" },
  "settings.language": { en: "Language", ar: "اللغة" },
  "settings.logo": { en: "Logo", ar: "الشعار" },
  "settings.uploadLogo": { en: "Upload Logo", ar: "رفع الشعار" },
  "settings.receiptFooter": { en: "Receipt Footer", ar: "تذييل الفاتورة" },
  
  // Reports
  "reports.title": { en: "Reports", ar: "التقارير" },
  "reports.salesReport": { en: "Sales Report", ar: "تقرير المبيعات" },
  "reports.taxReport": { en: "Tax Report", ar: "تقرير الضرائب" },
  "reports.shiftReport": { en: "Shift Report", ar: "تقرير الشفتات" },
  "reports.export": { en: "Export", ar: "تصدير" },
  
  // Receipt
  "receipt.title": { en: "Receipt", ar: "فاتورة" },
  "receipt.orderNo": { en: "Order No", ar: "رقم الطلب" },
  "receipt.cashier": { en: "Cashier", ar: "الكاشير" },
  "receipt.thankYou": { en: "Thank you for your visit!", ar: "شكراً لزيارتكم!" },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("electro-pos-language");
    return (saved as Language) || "en";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("electro-pos-language", lang);
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  };

  useEffect(() => {
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = language;
  }, [language]);

  const t = (key: string): string => {
    const translation = translations[key];
    if (!translation) {
      console.warn(`Missing translation for key: ${key}`);
      return key;
    }
    return translation[language];
  };

  const isRTL = language === "ar";

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
