import React, { useState } from 'react';
import { 
  Store, 
  Building2, 
  Truck, 
  FileCode2, 
  ShoppingBag, 
  LogIn, 
  UserPlus, 
  CheckCircle2, 
  MapPin, 
  Phone, 
  KeyRound, 
  ArrowLeft, 
  ArrowRight, 
  Copy, 
  Check, 
  Sparkles, 
  ShieldCheck, 
  Clock, 
  Zap, 
  Coins, 
  HelpCircle,
  Eye,
  EyeOff,
  Globe,
  ChevronDown,
  ChevronUp,
  UserCheck
} from 'lucide-react';
import { Role, Language, SellerBusinessType } from '../types/index.ts';
import { SELLER_BUSINESS_TYPES, getSellerBusinessTypeLabel, translations } from '../utils/translations.ts';
import { DEMO_ROLE_ACCOUNTS } from '../data/demoAccounts.ts';
import { PartnerRegistrationView } from './PartnerRegistrationView.tsx';

const ROLE_ICON_MAP: Record<Role, React.ComponentType<{ className?: string }>> = {
  store: Store,
  cashier: UserCheck,
  accountant: UserCheck,
  supplier: Building2,
  driver: Truck,
  customer: ShoppingBag,
  admin: FileCode2,
  delivery_partner: Truck
};

interface WelcomeAuthViewProps {
  onLoginAsRole: (role: Role, userProfile: UserSession, authToken?: string) => void;
  language?: Language;
  onLanguageChange?: (lang: Language) => void;
}

export interface UserSession {
  role: Role;
  name: string;
  entityName: string;
  city: string;
  badge: string;
  phone: string;
  avatarColor: string;
  entityId?: string;
  branchName?: string;
  businessType?: SellerBusinessType;
}

export const WelcomeAuthView: React.FC<WelcomeAuthViewProps> = ({ 
  onLoginAsRole,
  language = 'ar',
  onLanguageChange
}) => {
  const isAr = language === 'ar';
  const t = translations[language];
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;
  
  // Custom form state (optional for user)
  const [showPartnerRegistration, setShowPartnerRegistration] = useState(false);
  const [showCustomAuth, setShowCustomAuth] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [selectedRole, setSelectedRole] = useState<Role>('store');
  const [phoneNumber, setPhoneNumber] = useState(DEMO_ROLE_ACCOUNTS[0].phone);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Registration specific fields
  const [storeName, setStoreName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [city, setCity] = useState('بغداد');
  const [supplierBusinessType, setSupplierBusinessType] = useState<SellerBusinessType>('wholesaler');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

  // Unified list of commercial roles sourced from centralized demo accounts registry
  const unifiedRoles = DEMO_ROLE_ACCOUNTS.map((acc) => ({
    ...acc,
    entityName: isAr ? acc.entityNameAr : acc.entityNameEn,
    personName: isAr ? acc.personNameAr : acc.personNameEn,
    city: isAr ? acc.cityAr : acc.cityEn,
    financialInfo: isAr ? acc.financialInfoAr : acc.financialInfoEn,
    description: isAr ? acc.descriptionAr : acc.descriptionEn,
    icon: ROLE_ICON_MAP[acc.role]
  }));

  // Direct 1-Click Login as that role persona
  const handleDirectLogin = (roleItem: typeof unifiedRoles[0]) => {
    onLoginAsRole(roleItem.role, {
      role: roleItem.role,
      name: roleItem.personName,
      entityName: roleItem.entityName,
      city: roleItem.city,
      phone: roleItem.phone,
      badge: isAr ? roleItem.badge : roleItem.englishBadge,
      avatarColor: roleItem.bgAccent,
      entityId: roleItem.entityId
    });
  };

  // Select role to pre-fill the custom form
  const handleSelectRoleForForm = (roleItem: typeof unifiedRoles[0]) => {
    setSelectedRole(roleItem.role);
    setPhoneNumber(roleItem.phone);
    setPassword('');
    setAuthError(null);
    setShowCustomAuth(true);
  };

  // Submit custom form
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const matched = unifiedRoles.find(r => r.role === selectedRole);
    const entityId =
      selectedRole === 'store' || selectedRole === 'cashier' || selectedRole === 'accountant'
        ? 'store_almansoor'
        : selectedRole === 'supplier'
        ? 'supp_rafidain'
        : selectedRole === 'driver'
        ? 'drv_1'
        : 'store_almansoor';

    if (authMode === 'login' && (selectedRole === 'cashier' || selectedRole === 'accountant')) {
      setIsSubmittingAuth(true);
      try {
        const res = await fetch('/api/staff/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: phoneNumber, password })
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data?.success && data.staff) {
          const staff = data.staff;
          const isAcct = staff.role === 'accountant';
          onLoginAsRole(
            staff.role,
            {
              role: staff.role,
              name: staff.name,
              entityName: staff.storeName,
              city: isAr ? 'بغداد' : 'Baghdad',
              phone: staff.phone,
              branchName: staff.branchName,
              badge: isAcct
                ? isAr
                  ? 'محاسب مالي'
                  : 'Accountant'
                : isAr
                ? 'كاشير مقيد (POS Only)'
                : 'Restricted Cashier',
              avatarColor: isAcct ? 'bg-indigo-50' : 'bg-teal-50',
              entityId: staff.storeId
            },
            data.token
          );
          return;
        }

        // Static demo cashier fallback ONLY if phone is not registered in staff DB and matches demo card
        if (
          res.status === 404 &&
          selectedRole === 'cashier' &&
          matched &&
          phoneNumber.replace(/\s+/g, '') === matched.phone.replace(/\s+/g, '') &&
          password === matched.pass
        ) {
          onLoginAsRole('cashier', {
            role: 'cashier',
            name: matched.personName,
            entityName: matched.entityName,
            city: matched.city,
            phone: matched.phone,
            badge: isAr ? matched.badge : matched.englishBadge,
            avatarColor: matched.bgAccent,
            entityId: matched.entityId
          });
          return;
        }

        setAuthError(
          data?.message ||
            (isAr
              ? 'تعذر تسجيل الدخول. تأكد من رقم الهاتف وكلمة المرور.'
              : 'Login failed. Please check phone and password.')
        );
      } catch {
        setAuthError(
          isAr ? 'تعذر الاتصال بالخادم، حاول مجدداً.' : 'Unable to connect to server.'
        );
      } finally {
        setIsSubmittingAuth(false);
      }
      return;
    }

    if (authMode === 'login') {
      onLoginAsRole(selectedRole, {
        role: selectedRole,
        name: matched?.personName || (isAr ? 'مستخدم مسجل' : 'Registered User'),
        entityName: matched?.entityName || (isAr ? 'منشأة تجارية' : 'Commercial Entity'),
        city: matched?.city || (isAr ? 'بغداد' : 'Baghdad'),
        phone: phoneNumber,
        badge: isAr ? matched?.badge || 'حساب معتمد' : matched?.englishBadge || 'Verified Account',
        avatarColor: matched?.bgAccent || 'bg-emerald-50',
        entityId
      });
    } else {
      onLoginAsRole(selectedRole, {
        role: selectedRole,
        name: ownerName || (isAr ? 'مستخدم جديد' : 'New User'),
        entityName: storeName || (isAr ? 'منشأة تجارية جديدة' : 'New Commercial Entity'),
        city: city || (isAr ? 'بغداد' : 'Baghdad'),
        phone: phoneNumber,
        badge: isAr ? 'حساب جديد' : 'New Account',
        avatarColor: 'bg-emerald-50',
        entityId,
        businessType: selectedRole === 'supplier' ? supplierBusinessType : undefined
      });
    }
  };

  if (showPartnerRegistration) {
    return (
      <PartnerRegistrationView
        language={language}
        onLanguageChange={onLanguageChange}
        onBack={() => setShowPartnerRegistration(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col justify-between py-6 px-4 sm:px-6 lg:px-8 font-brand">
      
      <div className="max-w-7xl mx-auto w-full space-y-8">
        
        {/* ================= 1. CENTRAL HERO / HEADER ================= */}
        <div className="text-center space-y-3 pt-2 relative">
          
          {/* Language Switcher */}
          {onLanguageChange && (
            <div className={`absolute top-0 ${isAr ? 'left-0' : 'right-0'}`}>
              <button
                onClick={() => onLanguageChange(isAr ? 'en' : 'ar')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-xs font-black text-[#221F1F] transition cursor-pointer shadow-2xs"
                title={isAr ? 'Switch to English' : 'التحويل إلى العربية'}
              >
                <Globe className="w-3.5 h-3.5 text-[#00A046]" />
                <span>{isAr ? 'English' : 'عربي'}</span>
              </button>
            </div>
          )}

          <div className="inline-flex items-center gap-2 bg-white border border-[#E5E7EB] px-4 py-1.5 rounded-full text-xs font-black text-[#00A046] shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-[#00A046] animate-pulse"></span>
            <span>
              {isAr 
                ? 'بوابة الدخول الموحدة • دليل الخيرات العراق B2B & B2C' 
                : 'Unified Access Portal • Dalil Al-Khairat Iraq B2B & B2C'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#221F1F] tracking-tight">
            {isAr ? (
              <>دليل الخيرات <span className="text-[#00A046]">العراق</span></>
            ) : (
              <>Dalil Al-Khairat <span className="text-[#00A046]">Iraq</span></>
            )}
          </h1>

          <p className="text-xs sm:text-sm text-[#797878] max-w-2xl mx-auto leading-relaxed font-medium">
            {isAr
              ? 'المنظومة الوطنية لتجارة المواد الغذائية بالجملة والتجزئة. انقر على أي حساب أدناه للدخول الفوري ومباشرة العمل بنقرة واحدة:'
              : 'The National B2B Marketplace & Food Wholesale Supply Platform in Iraq. Click any role below to log in immediately:'}
          </p>

          <div className="pt-2 max-w-xl mx-auto">
            <div className="bg-[#F4F4EA] border border-[#DCE5DC] rounded-2xl p-2 shadow-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowPartnerRegistration(true)}
                  data-testid="open-partner-registration-link"
                  className="w-full min-h-[54px] px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#EFF7F1] border border-[#DCE5DC] hover:border-[#0B5D32] transition-all flex items-center justify-between gap-2.5 text-start cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#0B5D32] text-white flex items-center justify-center shrink-0">
                      <Truck className="w-4 h-4 text-[#FFE600]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-[#142018] truncate">
                        {t.partnerRegLinkLabel}
                      </div>
                      <div className="text-[10px] font-bold text-[#5F7164] truncate">
                        {isAr ? 'انضمام ناقل أو أسطول' : 'Join delivery fleet'}
                      </div>
                    </div>
                  </div>
                  {isAr ? (
                    <ArrowLeft className="w-4 h-4 text-[#0B5D32] shrink-0 transition-transform group-hover:-translate-x-0.5" />
                  ) : (
                    <ArrowRight className="w-4 h-4 text-[#0B5D32] shrink-0 transition-transform group-hover:translate-x-0.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onLoginAsRole('delivery_partner', {
                      role: 'delivery_partner',
                      name: isAr ? 'شريك التوصيل' : 'Delivery Partner',
                      entityName: isAr ? 'بوابة شبكة التوصيل' : 'Platform Delivery Portal',
                      city: '',
                      phone: '',
                      badge: isAr ? 'شريك توصيل' : 'Delivery Partner',
                      avatarColor: 'bg-[#EBF4EE]',
                      entityId: ''
                    })
                  }
                  data-testid="open-partner-portal-link"
                  className="w-full min-h-[54px] px-3.5 py-2.5 rounded-xl bg-[#0B5D32] hover:bg-[#084726] border border-[#0B5D32] text-white transition-all flex items-center justify-between gap-2.5 text-start cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 text-white flex items-center justify-center shrink-0">
                      <LogIn className="w-4 h-4 text-[#FFE600]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white truncate">
                        {t.partnerPortalLoginLinkLabel}
                      </div>
                      <div className="text-[10px] font-bold text-[#A7F3D0] truncate">
                        {isAr ? 'بوابة المهام والمستحقات' : 'Jobs & earnings portal'}
                      </div>
                    </div>
                  </div>
                  {isAr ? (
                    <ArrowLeft className="w-4 h-4 text-[#FFE600] shrink-0 transition-transform group-hover:-translate-x-0.5" />
                  ) : (
                    <ArrowRight className="w-4 h-4 text-[#FFE600] shrink-0 transition-transform group-hover:translate-x-0.5" />
                  )}
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* ================= 2. UNIFIED ROLE CARDS (NO DUPLICATION) ================= */}
        <div className="space-y-4">
          
          <div className="flex items-center justify-between pb-2 border-b border-[#E5E7EB]">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#00A046]" />
              <h2 className="text-sm sm:text-base font-black text-[#1F2328]">
                {isAr ? 'حسابات المنظومة (اختر حسابك للدخول الفوري):' : 'System Commercial Profiles (Click to Login):'}
              </h2>
            </div>
            <span className="text-xs text-[#00A046] font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
              {isAr ? '⚡ دخول مباشر بنقرة واحدة' : 'Instant One-Click Login'}
            </span>
          </div>

          {/* Grid of the 6 distinct roles */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {unifiedRoles.map((item) => {
              const IconComp = item.icon;
              const isSelected = selectedRole === item.role;
              const cardFeatures = isAr ? item.features : item.englishFeatures;

              return (
                <div
                  key={item.role}
                  className={`bg-white rounded-3xl border p-5 shadow-xs transition-all flex flex-col justify-between relative group hover:shadow-md ${
                    isSelected ? `ring-2 ring-[#00A046] ${item.borderAccent}` : 'border-[#E5E7EB] hover:border-gray-300'
                  }`}
                >
                  <div>
                    {/* Top Icon & Role Badge */}
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${item.bgAccent} ${item.accentColor} shrink-0 shadow-2xs`}>
                        <IconComp className="w-6 h-6" />
                      </div>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${item.badgeColor}`}>
                        {isAr ? item.badge : item.englishBadge}
                      </span>
                    </div>

                    {/* Titles */}
                    <h3 className="font-black text-sm text-[#1F2328] group-hover:text-[#00A046] transition-colors leading-snug">
                      {isAr ? item.title : item.englishTitle}
                    </h3>
                    
                    <p className="text-xs font-bold text-gray-800 mt-1 mb-2">
                      {item.entityName}
                    </p>

                    {/* Description */}
                    <p className="text-xs text-[#6B7280] leading-relaxed mb-3 line-clamp-2">
                      {item.description}
                    </p>

                    {/* Representative and City info chip */}
                    <div className="bg-[#F8F9FA] rounded-xl p-2.5 border border-gray-100 text-[11px] space-y-1 mb-3">
                      <div className="flex items-center justify-between text-gray-700">
                        <span className="text-gray-400 font-medium">{isAr ? 'المسؤول:' : 'Contact:'}</span>
                        <strong className="text-gray-900">{item.personName}</strong>
                      </div>
                      <div className="flex items-center justify-between text-gray-700">
                        <span className="text-gray-400 font-medium">{isAr ? 'المنطقة:' : 'Location:'}</span>
                        <span className="text-gray-600 font-medium truncate max-w-28">{item.city}</span>
                      </div>
                      <div className="text-[10px] text-gray-500 font-mono truncate pt-1 border-t border-gray-200/60">
                        {item.financialInfo}
                      </div>
                    </div>

                    {/* Key features bullets */}
                    <div className="space-y-1.5 pt-2 border-t border-dashed border-[#E5E7EB] text-xs">
                      {cardFeatures.slice(0, 3).map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-1.5 text-gray-700 text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#00A046] shrink-0 mt-0.5" />
                          <span className="leading-tight">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* One-Click Login Button */}
                  <div className="mt-4 pt-3 border-t border-[#E5E7EB] space-y-1.5">
                    <button
                      type="button"
                      onClick={() => handleDirectLogin(item)}
                      className="w-full py-2.5 px-3 rounded-xl bg-[#00A046] hover:bg-[#008A3C] text-white font-black text-xs flex items-center justify-center gap-1.5 transition shadow-xs cursor-pointer group-hover:scale-[1.02]"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>{isAr ? `دخول فوري ⚡` : `One-Click Login`}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectRoleForForm(item)}
                      className="w-full py-1 text-[11px] text-gray-500 hover:text-gray-900 font-bold text-center transition cursor-pointer"
                    >
                      {isAr ? 'تعديل البيانات أو تسجيل يدوي' : 'Custom Credentials'}
                    </button>
                  </div>

                </div>
              );
            })}
          </div>

        </div>

        {/* ================= 3. OPTIONAL COLLAPSIBLE CUSTOM CREDENTIALS / REGISTRATION ================= */}
        <div className="bg-white rounded-3xl border border-[#E5E7EB] p-5 shadow-xs max-w-2xl mx-auto">
          
          <button
            type="button"
            onClick={() => setShowCustomAuth(!showCustomAuth)}
            className="w-full flex items-center justify-between text-right cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-gray-500" />
              <span className="text-xs sm:text-sm font-black text-gray-800">
                {isAr ? 'تسجيل الدخول برقم مخصص أو تسجيل منشأة جديدة (اختياري)' : 'Sign In with Custom Phone / Register New Business'}
              </span>
            </div>
            <div className="p-1 rounded-lg bg-gray-100 text-gray-600">
              {showCustomAuth ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          {showCustomAuth && (
            <div className="mt-4 pt-4 border-t border-gray-100 animate-fadeIn space-y-4">
              
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-gray-500">
                    {isAr ? 'نوع الحساب:' : 'Account Role:'}
                  </span>
                  <select
                    data-testid="custom-auth-role-select"
                    value={selectedRole}
                    onChange={(e) => {
                      setSelectedRole(e.target.value as Role);
                      setAuthError(null);
                    }}
                    className="bg-[#F7F8FA] border border-[#E5E7EB] rounded-lg px-2.5 py-1 text-xs font-bold text-[#0B5D32] focus:outline-hidden focus:border-[#00A046]"
                  >
                    <option value="store">{isAr ? 'تاجر تجزئة / سوبرماركت (المالك)' : 'Store Owner'}</option>
                    <option value="cashier">{isAr ? 'موظف كاشير / أمين صندوق (POS)' : 'Store Cashier (POS Only)'}</option>
                    <option value="accountant">{isAr ? 'محاسب مالي (الفواتير والائتمان)' : 'Store Accountant (Financials Only)'}</option>
                    <option value="supplier">{isAr ? 'شركة ومورد جملة' : 'Wholesale Supplier'}</option>
                    <option value="driver">{isAr ? 'سائق ومندوب فان' : 'Van Driver'}</option>
                    <option value="customer">{isAr ? 'زبون متجر التجزئة' : 'Retail Customer'}</option>
                    <option value="admin">{isAr ? 'مدير النظام والمطورين' : 'System Admin'}</option>
                  </select>
                </div>

                <div className="flex bg-[#F7F8FA] border border-[#E5E7EB] rounded-xl p-0.5 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError(null);
                    }}
                    className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                      authMode === 'login' ? 'bg-[#00A046] text-white shadow-2xs' : 'text-gray-600'
                    }`}
                  >
                    {isAr ? 'تسجيل الدخول' : 'Sign In'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      setAuthError(null);
                    }}
                    className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                      authMode === 'register' ? 'bg-[#00A046] text-white shadow-2xs' : 'text-gray-600'
                    }`}
                  >
                    {isAr ? 'إنشاء حساب جديد' : 'Register'}
                  </button>
                </div>
              </div>

              {authError && (
                <div
                  data-testid="custom-auth-error"
                  className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold"
                >
                  {authError}
                </div>
              )}

              <form onSubmit={handleFormSubmit} className="space-y-3.5 text-xs">
                
                {authMode === 'register' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-gray-600 block mb-1 font-bold">
                        {isAr ? 'اسم المتجر / المنشأة:' : 'Business Name:'}
                      </label>
                      <input
                        type="text"
                        required
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                        placeholder={isAr ? 'مثال: أسواق الكرادة الحديثة...' : 'e.g. Modern Market...'}
                        className="w-full bg-[#F7F8FA] border border-[#E5E7EB] rounded-xl p-2.5 text-xs focus:bg-white focus:border-[#00A046]"
                      />
                    </div>

                    <div>
                      <label className="text-gray-600 block mb-1 font-bold">
                        {isAr ? 'اسم المالك / المدير:' : 'Owner Name:'}
                      </label>
                      <input
                        type="text"
                        required
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        placeholder={isAr ? 'الاسم الثلاثي...' : 'Full Name...'}
                        className="w-full bg-[#F7F8FA] border border-[#E5E7EB] rounded-xl p-2.5 text-xs focus:bg-white focus:border-[#00A046]"
                      />
                    </div>

                    <div>
                      <label className="text-gray-600 block mb-1 font-bold">
                        {isAr ? 'المحافظة / المدينة:' : 'City:'}
                      </label>
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full bg-[#F7F8FA] border border-[#E5E7EB] rounded-xl p-2.5 text-xs focus:bg-white focus:border-[#00A046]"
                      >
                        <option value="بغداد">{isAr ? 'بغداد (الكرخ والرصافة)' : 'Baghdad'}</option>
                        <option value="البصرة">{isAr ? 'البصرة' : 'Basra'}</option>
                        <option value="أربيل">{isAr ? 'أربيل' : 'Erbil'}</option>
                        <option value="الموصل">{isAr ? 'الموصل' : 'Mosul'}</option>
                        <option value="النجف">{isAr ? 'النجف الأشرف' : 'Najaf'}</option>
                        <option value="كربلاء">{isAr ? 'كربلاء المقدسة' : 'Karbala'}</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-gray-600 block mb-1 font-bold">
                        {isAr ? 'نوع النشاط التجاري:' : 'Activity Role:'}
                      </label>
                      <select
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value as Role)}
                        className="w-full bg-[#F7F8FA] border border-[#E5E7EB] rounded-xl p-2.5 text-xs focus:bg-white focus:border-[#00A046]"
                      >
                        <option value="store">{isAr ? 'تاجر تجزئة / سوبرماركت (المالك)' : 'Store Owner'}</option>
                        <option value="cashier">{isAr ? 'موظف كاشير / أمين صندوق (مقيد)' : 'Cashier Employee (POS Only)'}</option>
                        <option value="supplier">{isAr ? 'شركة أو مورد جملة' : 'Wholesale Supplier'}</option>
                        <option value="driver">{isAr ? 'سائق ومندوب فان' : 'Van Driver'}</option>
                      </select>
                    </div>

                    {selectedRole === 'supplier' && (
                      <div className="sm:col-span-2">
                        <label className="text-gray-600 block mb-1 font-bold">
                          {isAr ? 'نوع النشاط:' : 'Business Type:'}
                        </label>
                        <select
                          value={supplierBusinessType}
                          onChange={(e) => setSupplierBusinessType(e.target.value as SellerBusinessType)}
                          className="w-full bg-[#F7F8FA] border border-[#E5E7EB] rounded-xl p-2.5 text-xs focus:bg-white focus:border-[#00A046]"
                        >
                          {SELLER_BUSINESS_TYPES.map((typeKey) => (
                            <option key={typeKey} value={typeKey}>
                              {getSellerBusinessTypeLabel(typeKey, language)}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-gray-600 block mb-1 font-bold">
                      {selectedRole === 'admin' 
                        ? (isAr ? 'معرف المطور / البريد:' : 'Developer ID / Email:') 
                        : (isAr ? 'رقم الهاتف العراقي:' : 'Phone Number:')}
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-full bg-[#F7F8FA] border border-[#E5E7EB] rounded-xl p-2.5 pr-8 font-mono text-xs text-[#1F2328] focus:bg-white focus:border-[#00A046]"
                      />
                      <Phone className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-3.5" />
                    </div>
                  </div>

                  <div>
                    <label className="text-gray-600 block mb-1 font-bold">
                      {isAr ? 'كلمة المرور / الرمز السري:' : 'Password / PIN:'}
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-[#F7F8FA] border border-[#E5E7EB] rounded-xl p-2.5 pr-8 pl-8 font-mono text-xs text-[#1F2328] focus:bg-white focus:border-[#00A046]"
                      />
                      <KeyRound className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-3.5" />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute left-2.5 top-3 text-gray-400 hover:text-gray-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingAuth}
                  data-testid="custom-auth-submit-btn"
                  className="w-full py-2.5 bg-[#00A046] text-white font-black text-xs rounded-xl hover:bg-[#008a3c] disabled:opacity-60 transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>
                    {isSubmittingAuth
                      ? isAr
                        ? 'جارٍ التحقق...'
                        : 'Verifying...'
                      : authMode === 'login'
                      ? isAr
                        ? `تأكيد الدخول (${
                            selectedRole === 'accountant'
                              ? 'محاسب مالي'
                              : selectedRole === 'cashier'
                              ? 'موظف كاشير'
                              : unifiedRoles.find((r) => r.role === selectedRole)?.title || 'المتجر'
                          })`
                        : 'Sign In'
                      : isAr
                      ? 'إنشاء الحساب وتفعيل الواجهة'
                      : 'Create Account'}
                  </span>
                </button>

              </form>

            </div>
          )}

        </div>

      </div>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto w-full pt-8 text-center text-xs text-[#6B7280]">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-[#E5E7EB] pt-4 font-brand">
          <span>{isAr ? 'دليل الخيرات (Dalil Al-Khairat B2B & B2C) - جمهورية العراق' : 'Dalil Al-Khairat Platform - Republic of Iraq'}</span>
          <div className="flex items-center gap-4 text-[11px]">
            <span>{isAr ? 'دعم الدينار العراقي (IQD)' : 'Iraqi Dinar (IQD) Support'}</span>
            <span>•</span>
            <span>{isAr ? 'بنية تحتية لتطبيقات Android' : 'Android App Ready'}</span>
            <span>•</span>
            <span>{isAr ? 'دفتر أستاذ ائتماني متوافق' : 'Ledger Compliance'}</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
