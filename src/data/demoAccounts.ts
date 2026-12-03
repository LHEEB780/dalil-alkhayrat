/**
 * ⚠️ تنبيه هام: بيانات وحسابات تجريبية للتطوير والاختبار فقط (DEMO ONLY)
 * =====================================================================
 * جميع الحسابات وكلمات المرور وأكواد الدخول في هذا الملف مخصصة للتجربة والعرض
 * في البيئة التطويرية فقط، ويجب حذف هذا الملف بالكامل واستبداله بنظام
 * مصادقة حقيقي وآمن قبل النشر لبيئة الإنتاج أو إتاحته لزبائن حقيقيين.
 *
 * WARNING: For local demo/preview purposes ONLY.
 * Remove this file and replace with real backend authentication before production.
 */

import { Role } from '../types/index.ts';

export interface DemoRoleAccount {
  role: Role;
  title: string;
  englishTitle: string;
  badge: string;
  englishBadge: string;
  badgeColor: string;
  entityNameAr: string;
  entityNameEn: string;
  personNameAr: string;
  personNameEn: string;
  cityAr: string;
  cityEn: string;
  phone: string;
  pass: string;
  financialInfoAr: string;
  financialInfoEn: string;
  descriptionAr: string;
  descriptionEn: string;
  accentColor: string;
  bgAccent: string;
  borderAccent: string;
  features: string[];
  englishFeatures: string[];
  entityId: string;
}

export const DEMO_ROLE_ACCOUNTS: DemoRoleAccount[] = [
  {
    role: 'store',
    title: 'تاجر تجزئة / سوبرماركت',
    englishTitle: 'Store Retailer / Supermarket',
    badge: 'المشتري (Buyer)',
    englishBadge: 'Verified Buyer',
    badgeColor: 'bg-emerald-100 text-[#00A046]',
    entityNameAr: 'سوبرماركت المنصور المركزي',
    entityNameEn: 'Al-Mansoor Central Supermarket',
    personNameAr: 'عمار خضير الدوري',
    personNameEn: 'Ammar Khudair Al-Douri',
    cityAr: 'بغداد - حي المنصور',
    cityEn: 'Baghdad - Mansoor District',
    phone: '0771 555 8899',
    pass: 'mansoor2026',
    financialInfoAr: 'محفظة: 1,850,000 د.ع • ائتمان: 23,000,000 د.ع',
    financialInfoEn: 'Wallet: 1,850k IQD • Credit: 23M IQD',
    descriptionAr:
      'شراء بضاعة الجملة من الموردين، مقارنة الأسعار لحظياً، كاشير المحل الداخلي، وإدارة المتجر الإلكتروني للزبائن.',
    descriptionEn:
      'Buy wholesale from suppliers, compare barcode prices, in-store POS, and public B2C grocery store.',
    accentColor: 'text-[#00A046]',
    bgAccent: 'bg-emerald-50',
    borderAccent: 'border-emerald-300',
    features: [
      'مقارنة أسعار عدة موردين لكل باركود',
      'تقسيم السلة تلقائياً حسب الموردين',
      'إدارة المتجر الإلكتروني والعروض للزبائن',
      'مستشار مالي ذكي بالذكاء الاصطناعي (Gemini)'
    ],
    englishFeatures: [
      'Compare wholesale prices per barcode',
      'Auto-split orders among suppliers',
      'Storefront B2C marketing & deals',
      'AI Financial Advisor (Gemini)'
    ],
    entityId: 'store_almansoor'
  },
  {
    role: 'cashier',
    title: 'موظف الكاشير / أمين الصندوق',
    englishTitle: 'Store Cashier Employee',
    badge: 'كاشير مقيد (POS Only)',
    englishBadge: 'Restricted Cashier',
    badgeColor: 'bg-teal-100 text-teal-900',
    entityNameAr: 'سوبرماركت المنصور المركزي',
    entityNameEn: 'Al-Mansoor Central Supermarket',
    personNameAr: 'سيف الدين قاسم',
    personNameEn: 'Saif Al-Deen Qasim',
    cityAr: 'بغداد - حي المنصور',
    cityEn: 'Baghdad - Mansoor District',
    phone: '0771 555 0001',
    pass: 'cashier2026',
    financialInfoAr: 'صلاحية بيع فقط • محجوب عن الجملة والائتمان',
    financialInfoEn: 'POS Sales Only • No Wholesale/Credit',
    descriptionAr:
      'حساب مخصص لموظف الصندوق: البيع المباشر ومسح الباركود ومراقبة الرفوف، مع حجب تام لسوق الجملة وأسعار الشراء والائتمان.',
    descriptionEn:
      'Dedicated employee access: retail POS checkout & shelf counts only, with wholesale prices, profits & credit hidden.',
    accentColor: 'text-teal-700',
    bgAccent: 'bg-teal-50',
    borderAccent: 'border-teal-300',
    features: [
      'وصول حصري لشاشة كاشير البيع المباشر (POS)',
      'حجب تام لسوق الجملة وأسعار الشراء والأرباح',
      'حجب رصيد الائتمان ودفاتر الموردين وإدارة المتجر'
    ],
    englishFeatures: [
      'POS cashier & barcode checkout only',
      'Wholesale catalog, cost prices & profits hidden',
      'Credit limits & supplier ledgers blocked'
    ],
    entityId: 'store_almansoor'
  },
  {
    role: 'supplier',
    title: 'شركة ومورد جملة غذائية',
    englishTitle: 'Wholesale Food Supplier',
    badge: 'المورّد (Supplier)',
    englishBadge: 'Master Supplier',
    badgeColor: 'bg-blue-100 text-blue-800',
    entityNameAr: 'شركة الرافدين للتجارة والأغذية',
    entityNameEn: 'Al-Rafidain General Trading Co.',
    personNameAr: 'الحاج جاسم الربيعي',
    personNameEn: 'Haj Jasim Al-Rubaie',
    cityAr: 'بغداد - حي الشورجة التجاري',
    cityEn: 'Baghdad - Shorja Market',
    phone: '0770 123 4567',
    pass: 'rafidain2026',
    financialInfoAr: '42 خط ائتماني للمتاجر • 8 فانات توزيع',
    financialInfoEn: '42 credit lines • 8 active vans',
    descriptionAr:
      'إدارة أسعار الجملة، استقبال طلبيات السوبرماركتات، دفاتر الأستاذ التراكمية، ومتابعة فانات التوزيع.',
    descriptionEn:
      'Manage wholesale prices, orders, immutable append-only ledger, debt aging, and van fleet.',
    accentColor: 'text-blue-700',
    bgAccent: 'bg-blue-50',
    borderAccent: 'border-blue-300',
    features: [
      'دفتر أستاذ مالي تراكمي (Append-Only)',
      'تحليل أعمار الديون (Aging 0-30, 31-60, 61+)',
      'قيود عكسية لتصحيح الأخطاء دون مسح السجل',
      'إدارة أسطول فانات التوزيع والمناديب'
    ],
    englishFeatures: [
      'Immutable append-only financial ledger',
      'Debt aging & credit limits',
      'Reversing offset entries for corrections',
      'Dispatch van fleet & field reps'
    ],
    entityId: 'supp_rafidain'
  },
  {
    role: 'driver',
    title: 'مندوب توزيع وسائق فان',
    englishTitle: 'Distribution Van Driver',
    badge: 'الموزّع (Van POS)',
    englishBadge: 'Mobile Van POS',
    badgeColor: 'bg-amber-100 text-amber-900',
    entityNameAr: 'فان رقم 1 - تويوتا هايس تبريد',
    entityNameEn: 'Van #1 - Toyota HiAce',
    personNameAr: 'أحمد كاظم البغدادي',
    personNameEn: 'Ahmed Kazem Al-Baghdadi',
    cityAr: 'قاطع الكرخ والمنصور',
    cityEn: 'Karkh & Mansoor District',
    phone: '0772 888 1234',
    pass: 'driver2026',
    financialInfoAr: 'كاش العهدة: 1,450,000 د.ع • مخزون: 175 كرتون',
    financialInfoEn: 'Cash: 1,450k IQD • Stock: 175 boxes',
    descriptionAr:
      'واجهة مخصصة للهاتف: بيع مباشر من الفان للمحلات، تسليم الطلبيات برمز PIN، وإغلاق الوردية.',
    descriptionEn:
      'Mobile-first driver mode: direct POS sales from van, deliver with 4-digit PIN, daily cash close.',
    accentColor: 'text-amber-800',
    bgAccent: 'bg-amber-50',
    borderAccent: 'border-amber-300',
    features: [
      'يعمل أوفلاين دون إنترنت (Offline Sync)',
      'بيع فوري مباشر من مخزون الفان',
      'تأكيد استلام الطلبية برمز التحقق (PIN)',
      'مطابقة صندوق الكاش واحتساب الفارق'
    ],
    englishFeatures: [
      'Works offline without network',
      'Direct mobile POS sales from van',
      'Confirm deliveries with PIN',
      'Daily shift close & drawer match'
    ],
    entityId: 'drv_1'
  },
  {
    role: 'customer',
    title: 'متجر الزبائن الإلكتروني (B2C)',
    englishTitle: 'Retail Customer Storefront',
    badge: 'الزبون (Consumer)',
    englishBadge: 'Retail Customer',
    badgeColor: 'bg-rose-100 text-rose-800',
    entityNameAr: 'المتجر الإلكتروني لسوبرماركت المنصور',
    entityNameEn: 'Al-Mansoor Supermarket Online',
    personNameAr: 'زبون محلي',
    personNameEn: 'Local Consumer',
    cityAr: 'حي المنصور - شارع 14 رمضان',
    cityEn: 'Al-Mansoor - 14 Ramadan St.',
    phone: '0770 000 1122',
    pass: 'customer2026',
    financialInfoAr: 'طلب فوري أونلاين • توصيل خلال 20 دقيقة',
    financialInfoEn: 'Instant order • 20m delivery',
    descriptionAr:
      'واجهة مفتوحة للزبائن لطلب المواد الغذائية المنزلية بالمفرد مع التوصيل السريع أو الاستلام الذاتي.',
    descriptionEn:
      'Public customer storefront for grocery ordering with express 20-min delivery or pickup.',
    accentColor: 'text-rose-700',
    bgAccent: 'bg-rose-50',
    borderAccent: 'border-rose-300',
    features: [
      'تصفح منتجات المفرد بأسعار تنافسية',
      'عروض وتخفيضات أسبوعية وبنرات متحركة',
      'توصيل فوري لباب البيت خلال 20 دقيقة',
      'الدفع نقداً عند الاستلام أو المحفظة'
    ],
    englishFeatures: [
      'Shop single-unit retail groceries',
      'Weekly deals & animated hero sliders',
      'Express 20-minute doorstep delivery',
      'Cash on delivery or wallet'
    ],
    entityId: 'store_almansoor'
  },
  {
    role: 'admin',
    title: 'إدارة المنصة ومطورو التطبيقات',
    englishTitle: 'Platform Admin & API',
    badge: 'الإدارة (Admin & API)',
    englishBadge: 'REST OpenAPI 3.0',
    badgeColor: 'bg-purple-100 text-purple-900',
    entityNameAr: 'بوابة المطورين - REST OpenAPI',
    entityNameEn: 'Developer Portal - REST OpenAPI',
    personNameAr: 'فريق تكامل الأنظمة و API',
    personNameEn: 'Systems & API Team',
    cityAr: 'بغداد - المقر الرئيسي',
    cityEn: 'Baghdad - HQ',
    phone: 'admin@dalilalkhairat.iq',
    pass: 'admin2026',
    financialInfoAr: 'مواصفة OpenAPI 3.0.3 • 9 مسارات نشطة',
    financialInfoEn: 'OpenAPI 3.0.3 • 9 active routes',
    descriptionAr:
      'لوحة التحكم المركزية ومستكشف واجهات برمجة التطبيقات (OpenAPI) الموثق لتطوير تطبيقات الموبايل.',
    descriptionEn:
      'Central control portal and interactive OpenAPI explorer for mobile app engineers.',
    accentColor: 'text-purple-700',
    bgAccent: 'bg-purple-50',
    borderAccent: 'border-purple-300',
    features: [
      'توثيق REST API (OpenAPI 3.0) للموبايل',
      'اختبار حي لمسارات الخادم واستجابات JSON',
      'فصل كامل للمنطق المالي في الـ Backend'
    ],
    englishFeatures: [
      'REST OpenAPI 3.0 specification for mobile',
      'Interactive live endpoint tester',
      'Backend financial separation'
    ],
    entityId: 'store_almansoor'
  }
];

export interface DemoDeliveryPortalAccount {
  kind: 'company' | 'individual' | 'platform_driver';
  nameAr: string;
  nameEn: string;
  roleBadgeAr: string;
  roleBadgeEn: string;
  badgeCls: string;
  iconBgCls: string;
  rowCls: string;
  phone: string;
  code: string;
  testId: string;
}

export const DEMO_DELIVERY_PORTAL_ACCOUNTS: DemoDeliveryPortalAccount[] = [
  {
    kind: 'company',
    nameAr: 'شركة الفرات اللوجستية',
    nameEn: 'Al-Furat Logistics Co.',
    roleBadgeAr: 'شركة نقل • النجف الأشرف',
    roleBadgeEn: 'Fleet Company • Najaf',
    badgeCls: 'bg-[#0B5D32] text-[#FFE600]',
    iconBgCls: 'bg-[#0B5D32] text-[#FFE600]',
    rowCls: 'bg-[#EFF7F1] hover:bg-[#EBF4EE]',
    phone: '+964 780 100 2001',
    code: 'DP-100101',
    testId: 'demo-partner-furat'
  },
  {
    kind: 'individual',
    nameAr: 'حيدر عبد الله الخفاجي',
    nameEn: 'Haider Al-Khafaji',
    roleBadgeAr: 'ناقل فردي • كربلاء المقدسة',
    roleBadgeEn: 'Individual Partner • Karbala',
    badgeCls: 'bg-[#EBF4EE] text-[#0B5D32] border border-[#B7DFC4]',
    iconBgCls: 'bg-[#EBF4EE] border border-[#DCE5DC] text-[#0B5D32]',
    rowCls: 'bg-white hover:bg-[#F4F4EA]',
    phone: '+964 781 200 3002',
    code: 'DP-100102',
    testId: 'demo-partner-haider'
  },
  {
    kind: 'platform_driver',
    nameAr: 'عباس فاضل الموسوي',
    nameEn: 'Abbas Al-Mousawi',
    roleBadgeAr: 'سائق أسطول المنصة (مبرد) • النجف',
    roleBadgeEn: 'Platform Fleet (Refrigerated) • Najaf',
    badgeCls: 'bg-amber-50 text-amber-900 border border-amber-200',
    iconBgCls: 'bg-amber-50 border border-amber-200 text-amber-800',
    rowCls: 'bg-white hover:bg-[#F4F4EA]',
    phone: '+964 780 911 0001',
    code: 'PLT-NJF-1101',
    testId: 'demo-platform-driver'
  }
];
