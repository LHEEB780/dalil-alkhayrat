import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  FileCheck2,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Star,
  Truck,
  User,
  Users
} from 'lucide-react';
import { Currency, Language } from '../../types/index.ts';
import { formatCurrency } from '../../utils/format.ts';
import { SupplierTeamTab } from './SupplierTeamTab.tsx';

export interface SupplierCompanyProfileData {
  id: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  city: string;
  address: string;
  categories: string[];
  rating: number;
  totalVans: number;
  activeCreditLinesCount: number;
  isVerified: boolean;
  businessType: string;
  verificationStatus: string;
  descriptionAr?: string;
  descriptionEn?: string;
  kyc?: {
    licenseNo?: string;
    taxId?: string;
    checklist?: Array<{ key: string; status: string }>;
  };
  orderRules?: {
    minOrderValueIQD?: number;
    minTotalQuantity?: number;
    minCartons?: number;
    minSkuCount?: number;
    enforceOfferMinQuantity?: boolean;
  };
  deliverySettings?: {
    hasOwnFleet?: boolean;
    allowPlatformDelivery?: boolean;
    allowStorePickup?: boolean;
  };
  createdAt?: string;
}

interface SupplierProfileTabProps {
  supplierId?: string;
  supplierProfile: SupplierCompanyProfileData | null;
  language: Language;
  currency: Currency;
  initialSection?: 'identity' | 'team';
  onProfileUpdated: (updated: SupplierCompanyProfileData) => void;
}

export const SupplierProfileTab: React.FC<SupplierProfileTabProps> = ({
  supplierId,
  supplierProfile,
  language,
  currency,
  initialSection = 'identity',
  onProfileUpdated
}) => {
  const isAr = language === 'ar';

  const [section, setSection] = useState<'identity' | 'team'>(initialSection);

  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [categoriesText, setCategoriesText] = useState('');

  // Full Order Rules
  const [minOrderValueIQD, setMinOrderValueIQD] = useState('150000');
  const [minCartons, setMinCartons] = useState('0');
  const [minSkuCount, setMinSkuCount] = useState('0');
  const [minTotalQuantity, setMinTotalQuantity] = useState('0');
  const [enforceOfferMinQuantity, setEnforceOfferMinQuantity] = useState(true);

  // Delivery Settings
  const [hasOwnFleet, setHasOwnFleet] = useState(true);
  const [allowPlatformDelivery, setAllowPlatformDelivery] = useState(false);
  const [allowStorePickup, setAllowStorePickup] = useState(true);

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    if (!supplierProfile) return;
    setCompanyName(supplierProfile.companyName || '');
    setContactPerson(supplierProfile.contactPerson || '');
    setPhone(supplierProfile.phone || '');
    setCity(supplierProfile.city || '');
    setAddress(supplierProfile.address || '');
    setDescriptionAr(supplierProfile.descriptionAr || '');
    setCategoriesText((supplierProfile.categories || []).join('، '));

    setMinOrderValueIQD(String(supplierProfile.orderRules?.minOrderValueIQD ?? 150000));
    setMinCartons(String(supplierProfile.orderRules?.minCartons ?? 0));
    setMinSkuCount(String(supplierProfile.orderRules?.minSkuCount ?? 0));
    setMinTotalQuantity(String(supplierProfile.orderRules?.minTotalQuantity ?? 0));
    setEnforceOfferMinQuantity(supplierProfile.orderRules?.enforceOfferMinQuantity !== false);

    setHasOwnFleet(supplierProfile.deliverySettings?.hasOwnFleet !== false);
    setAllowPlatformDelivery(Boolean(supplierProfile.deliverySettings?.allowPlatformDelivery));
    setAllowStorePickup(Boolean(supplierProfile.deliverySettings?.allowStorePickup));
  }, [supplierProfile]);

  const activeId = supplierId || supplierProfile?.id || '';

  if (!supplierProfile) {
    return (
      <div className="bg-white rounded-2xl border border-[#DCE5DC] p-8 text-center text-xs text-[#5F7164]">
        {isAr ? 'جارٍ تحميل ملف الهوية التجارية للشركة...' : 'Loading corporate profile...'}
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);
    setSaveError(null);

    if (!hasOwnFleet && !allowPlatformDelivery && !allowStorePickup) {
      setSaveError(
        isAr
          ? 'يجب تفعيل خيار توصيل أو استلام واحد على الأقل للشركة'
          : 'At least one delivery or pickup policy must be enabled'
      );
      return;
    }

    setSaving(true);
    try {
      const parsedCategories = categoriesText
        .split(/[،,]+/)
        .map((c) => c.trim())
        .filter(Boolean);

      const res = await fetch(`/api/suppliers/${encodeURIComponent(supplierProfile.id)}/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName,
          contactPerson,
          phone,
          city,
          address,
          descriptionAr,
          categories: parsedCategories.length > 0 ? parsedCategories : supplierProfile.categories,
          orderRules: {
            minOrderValueIQD: Math.max(0, Math.round(Number(minOrderValueIQD) || 0)),
            minCartons: Math.max(0, Math.round(Number(minCartons) || 0)),
            minSkuCount: Math.max(0, Math.round(Number(minSkuCount) || 0)),
            minTotalQuantity: Math.max(0, Math.round(Number(minTotalQuantity) || 0)),
            enforceOfferMinQuantity
          },
          deliverySettings: {
            hasOwnFleet,
            allowPlatformDelivery,
            allowStorePickup
          }
        })
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || (isAr ? 'تعذر حفظ التعديلات' : 'Failed to update profile'));
      }
      onProfileUpdated(json.data);
      setSaveMessage(
        isAr
          ? 'تم تحديث بيانات الهوية والسياسات التجارية للشركة بنجاح.'
          : 'Corporate identity and commercial policies updated successfully.'
      );
    } catch (err: any) {
      setSaveError(err?.message || (isAr ? 'حدث خطأ أثناء الحفظ' : 'Save failed'));
    } finally {
      setSaving(false);
    }
  };

  const activeDeliveryLabels = [
    hasOwnFleet ? (isAr ? 'أسطول خاص بالشركة' : 'Own Fleet') : null,
    allowPlatformDelivery ? (isAr ? 'شبكة توصيل المنصة' : 'Platform Delivery') : null,
    allowStorePickup ? (isAr ? 'استلام من المستودع' : 'Warehouse Pickup') : null
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-4">
      {/* Segmented Section Switcher */}
      <div className="bg-white rounded-2xl border border-[#DCE5DC] p-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-testid="supplier-profile-section-identity"
          onClick={() => setSection('identity')}
          className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 cursor-pointer transition whitespace-nowrap ${
            section === 'identity'
              ? 'bg-[#0B5D32] text-white'
              : 'bg-[#FAFBF6] text-[#3D5244] hover:bg-[#F4F4EA]'
          }`}
        >
          <Building2 className={`w-4 h-4 shrink-0 ${section === 'identity' ? 'text-[#FFE600]' : 'text-[#0B5D32]'}`} />
          <span>{isAr ? 'الهوية والسياسات التجارية' : 'Identity & Commercial Rules'}</span>
        </button>

        <button
          type="button"
          data-testid="supplier-profile-section-team"
          onClick={() => setSection('team')}
          className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 cursor-pointer transition whitespace-nowrap ${
            section === 'team'
              ? 'bg-[#0B5D32] text-white'
              : 'bg-[#FAFBF6] text-[#3D5244] hover:bg-[#F4F4EA]'
          }`}
        >
          <Users className={`w-4 h-4 shrink-0 ${section === 'team' ? 'text-[#FFE600]' : 'text-[#0B5D32]'}`} />
          <span>{isAr ? 'فريق العمل والصلاحيات' : 'Team & Permissions'}</span>
        </button>
      </div>

      {section === 'team' ? (
        <SupplierTeamTab supplierId={activeId} language={language} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Corporate Identity & Rules Form (7 Cols) */}
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-7 bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-5"
          >
            <div className="border-b border-[#EAEFEA] pb-3 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-black text-[#142018]">
                  {isAr ? 'إدارة الهوية والسياسات التجارية' : 'Corporate Identity & Policies'}
                </h2>
                <p className="text-xs text-[#5F7164] mt-0.5">
                  {isAr
                    ? 'حدّث الاسم التجاري الرسمي، شروط طلبات الجملة، وسياسات التوصيل المعتمدة'
                    : 'Update official company identity, wholesale order minimums, and delivery channels'}
                </p>
              </div>
              <Building2 className="w-5 h-5 text-[#0B5D32] shrink-0" />
            </div>

            {saveMessage && (
              <div className="p-3 rounded-xl bg-[#EFF7F1] border border-[#CBE0D0] text-[#0B5D32] text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{saveMessage}</span>
              </div>
            )}

            {saveError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                {saveError}
              </div>
            )}

            {/* Section 1: Basic Corporate Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-[#3D5244] block">
                  {isAr ? 'الاسم التجاري الرسمي للشركة' : 'Official Company Name'}
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full min-h-[42px] bg-[#FAFBF6] border border-[#DCE5DC] focus:border-[#0B5D32] focus:bg-white rounded-xl px-3.5 py-2 font-bold text-[#142018] outline-none transition"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#3D5244] block">
                  {isAr ? 'المدير المفوّض / مسؤول المبيعات' : 'Authorized Representative'}
                </label>
                <input
                  type="text"
                  required
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  className="w-full min-h-[42px] bg-[#FAFBF6] border border-[#DCE5DC] focus:border-[#0B5D32] focus:bg-white rounded-xl px-3.5 py-2 font-bold text-[#142018] outline-none transition"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#3D5244] block">
                  {isAr ? 'هاتف المبيعات الرئيسي' : 'Primary Sales Phone'}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full min-h-[42px] bg-[#FAFBF6] border border-[#DCE5DC] focus:border-[#0B5D32] focus:bg-white rounded-xl px-3.5 py-2 font-mono font-bold text-[#142018] outline-none transition"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#3D5244] block">
                  {isAr ? 'المحافظة / المدينة' : 'City / Governorate'}
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full min-h-[42px] bg-[#FAFBF6] border border-[#DCE5DC] focus:border-[#0B5D32] focus:bg-white rounded-xl px-3.5 py-2 font-bold text-[#142018] outline-none transition"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#3D5244] block">
                  {isAr ? 'التخصصات الغذائية (مفصولة بفاصلة)' : 'Product Categories (comma-separated)'}
                </label>
                <input
                  type="text"
                  value={categoriesText}
                  onChange={(e) => setCategoriesText(e.target.value)}
                  placeholder={isAr ? 'أرز وحبوب، زيوت وسمن، سكر ومحليات' : 'Rice, Oils, Sugar'}
                  className="w-full min-h-[42px] bg-[#FAFBF6] border border-[#DCE5DC] focus:border-[#0B5D32] focus:bg-white rounded-xl px-3.5 py-2 font-bold text-[#142018] outline-none transition"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-[#3D5244] block">
                  {isAr ? 'عنوان المستودع والمقر التجاري' : 'Headquarters & Warehouse Address'}
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full min-h-[42px] bg-[#FAFBF6] border border-[#DCE5DC] focus:border-[#0B5D32] focus:bg-white rounded-xl px-3.5 py-2 font-bold text-[#142018] outline-none transition"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-[#3D5244] block">
                  {isAr ? 'نبذة تعريفية عن الشركة والتوريد' : 'Corporate & Distribution Summary'}
                </label>
                <textarea
                  rows={3}
                  value={descriptionAr}
                  onChange={(e) => setDescriptionAr(e.target.value)}
                  placeholder={
                    isAr
                      ? 'مورد رئيسي للمواد الغذائية الأساسية ومستودعات مبردة وتغطية شاملة لبغداد والمحافظات...'
                      : 'Primary distributor of staple foods with refrigerated delivery fleet...'
                  }
                  className="w-full bg-[#FAFBF6] border border-[#DCE5DC] focus:border-[#0B5D32] focus:bg-white rounded-xl px-3.5 py-2.5 font-medium text-[#142018] outline-none transition"
                />
              </div>
            </div>

            {/* Section 2: Wholesale Order Minimum Rules */}
            <div className="pt-4 border-t border-[#EAEFEA] space-y-3 text-xs">
              <div>
                <h3 className="font-black text-[#142018]">
                  {isAr ? 'شروط الحد الأدنى لطلبية الجملة (Order Rules)' : 'Wholesale Order Minimum Rules'}
                </h3>
                <p className="text-[11px] text-[#5F7164] mt-0.5">
                  {isAr
                    ? 'تُطبق هذه القواعد تلقائياً في سلة تاجر التجزئة قبل إتمام طلبية الجملة'
                    : 'Automatically validated in retailer carts before wholesale order checkout'}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#3D5244] block text-[11px]">
                    {isAr ? 'أقل قيمة طلب (د.ع)' : 'Min Order (IQD)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={25000}
                    dir="ltr"
                    value={minOrderValueIQD}
                    onChange={(e) => setMinOrderValueIQD(e.target.value)}
                    className="w-full min-h-[40px] bg-[#FAFBF6] border border-[#DCE5DC] focus:border-[#0B5D32] focus:bg-white rounded-xl px-3 py-1.5 font-mono font-bold text-[#142018] outline-none tabular-nums"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#3D5244] block text-[11px]">
                    {isAr ? 'أقل عدد كراتين' : 'Min Cartons'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    dir="ltr"
                    value={minCartons}
                    onChange={(e) => setMinCartons(e.target.value)}
                    className="w-full min-h-[40px] bg-[#FAFBF6] border border-[#DCE5DC] focus:border-[#0B5D32] focus:bg-white rounded-xl px-3 py-1.5 font-mono font-bold text-[#142018] outline-none tabular-nums"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#3D5244] block text-[11px]">
                    {isAr ? 'أقل عدد أصناف (SKU)' : 'Min SKU Count'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    dir="ltr"
                    value={minSkuCount}
                    onChange={(e) => setMinSkuCount(e.target.value)}
                    className="w-full min-h-[40px] bg-[#FAFBF6] border border-[#DCE5DC] focus:border-[#0B5D32] focus:bg-white rounded-xl px-3 py-1.5 font-mono font-bold text-[#142018] outline-none tabular-nums"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#3D5244] block text-[11px]">
                    {isAr ? 'أقل إجمالي وحدات' : 'Min Total Qty'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    dir="ltr"
                    value={minTotalQuantity}
                    onChange={(e) => setMinTotalQuantity(e.target.value)}
                    className="w-full min-h-[40px] bg-[#FAFBF6] border border-[#DCE5DC] focus:border-[#0B5D32] focus:bg-white rounded-xl px-3 py-1.5 font-mono font-bold text-[#142018] outline-none tabular-nums"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer font-bold text-[#3D5244] pt-1">
                <input
                  type="checkbox"
                  checked={enforceOfferMinQuantity}
                  onChange={(e) => setEnforceOfferMinQuantity(e.target.checked)}
                  className="w-4 h-4 accent-[#0B5D32] rounded"
                />
                <span>
                  {isAr
                    ? 'إلزام المشتري بالحد الأدنى المحدد لكل عرض جملة (MOQ)'
                    : 'Enforce per-offer minimum order quantity (MOQ)'}
                </span>
              </label>
            </div>

            {/* Section 3: Delivery & Pickup Channels */}
            <div className="pt-4 border-t border-[#EAEFEA] space-y-2.5 text-xs">
              <div>
                <h3 className="font-black text-[#142018]">
                  {isAr ? 'قنوات التوزيع والتوصيل المعتمدة' : 'Distribution & Delivery Channels'}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <label className="p-3 rounded-xl border border-[#DCE5DC] bg-[#FAFBF6] flex items-center gap-2 cursor-pointer font-bold text-[#142018]">
                  <input
                    type="checkbox"
                    checked={hasOwnFleet}
                    onChange={(e) => setHasOwnFleet(e.target.checked)}
                    className="w-4 h-4 accent-[#0B5D32] rounded"
                  />
                  <span>{isAr ? 'أسطول خاص بالشركة' : 'Own Company Fleet'}</span>
                </label>

                <label className="p-3 rounded-xl border border-[#DCE5DC] bg-[#FAFBF6] flex items-center gap-2 cursor-pointer font-bold text-[#142018]">
                  <input
                    type="checkbox"
                    checked={allowPlatformDelivery}
                    onChange={(e) => setAllowPlatformDelivery(e.target.checked)}
                    className="w-4 h-4 accent-[#0B5D32] rounded"
                  />
                  <span>{isAr ? 'توصيل شبكة المنصة' : 'Platform Delivery'}</span>
                </label>

                <label className="p-3 rounded-xl border border-[#DCE5DC] bg-[#FAFBF6] flex items-center gap-2 cursor-pointer font-bold text-[#142018]">
                  <input
                    type="checkbox"
                    checked={allowStorePickup}
                    onChange={(e) => setAllowStorePickup(e.target.checked)}
                    className="w-4 h-4 accent-[#0B5D32] rounded"
                  />
                  <span>{isAr ? 'استلام من المستودع' : 'Warehouse Pickup'}</span>
                </label>
              </div>
            </div>

            <div className="pt-3 border-t border-[#EAEFEA] flex items-center justify-end">
              <button
                type="submit"
                disabled={saving}
                data-testid="supplier-profile-save-btn"
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#0B5D32] hover:bg-[#084726] disabled:opacity-60 text-white text-xs font-black flex items-center gap-2 cursor-pointer transition whitespace-nowrap"
              >
                <Save className="w-4 h-4 shrink-0" />
                <span>
                  {saving
                    ? isAr ? 'جارٍ الحفظ...' : 'Saving...'
                    : isAr ? 'حفظ الهوية والسياسات' : 'Save Corporate Profile'}
                </span>
              </button>
            </div>
          </form>

          {/* Live Preview & Verified Credentials (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* Live Buyer-Facing Corporate Card Preview */}
            <div className="bg-white rounded-2xl border border-[#DCE5DC] overflow-hidden">
              <div className="bg-[#142018] text-white px-5 py-4 space-y-2">
                <div className="text-[11px] font-bold text-[#FFE600]">
                  {isAr ? 'معاينة الهوية أمام تجار الجملة' : 'Buyer-Facing Brand Preview'}
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#0B5D32] border border-[#FFE600]/30 flex items-center justify-center shrink-0">
                    <Building2 className="w-6 h-6 text-[#FFE600]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-black truncate">{companyName || supplierProfile.companyName}</h3>
                    <div className="text-[11px] text-[#CBE0D0] flex items-center gap-1.5 flex-wrap">
                      <span>{city || supplierProfile.city}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-white font-bold">
                        <Star className="w-3 h-3 text-[#FFE600] fill-[#FFE600]" />
                        <span className="font-mono tabular-nums">{supplierProfile.rating.toFixed(1)}</span>
                      </span>
                      {supplierProfile.isVerified && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-[#FFE600] font-bold">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            {isAr ? 'مورّد معتمد' : 'Verified'}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-2.5 text-xs">
                <div className="flex items-center gap-2 text-[#3D5244]">
                  <MapPin className="w-3.5 h-3.5 text-[#0B5D32] shrink-0" />
                  <span className="truncate">{address || supplierProfile.address}</span>
                </div>
                <div className="flex items-center gap-2 text-[#3D5244]">
                  <User className="w-3.5 h-3.5 text-[#0B5D32] shrink-0" />
                  <span>{contactPerson || supplierProfile.contactPerson}</span>
                </div>
                <div className="flex items-center gap-2 text-[#3D5244]">
                  <Phone className="w-3.5 h-3.5 text-[#0B5D32] shrink-0" />
                  <span dir="ltr" className="font-mono font-bold">{phone || supplierProfile.phone}</span>
                </div>
                <div className="pt-2 border-t border-[#EAEFEA] space-y-1.5 text-[11px] tabular-nums">
                  <div className="flex items-center justify-between">
                    <span className="text-[#5F7164]">{isAr ? 'الحد الأدنى للطلب:' : 'Minimum Order:'}</span>
                    <strong className="font-mono text-[#0B5D32]">
                      {formatCurrency(Number(minOrderValueIQD) || 0, currency, language)}
                    </strong>
                  </div>
                  {(Number(minCartons) > 0 || Number(minSkuCount) > 0 || Number(minTotalQuantity) > 0) && (
                    <div className="flex items-center justify-between text-[#3D5244]">
                      <span className="text-[#5F7164]">{isAr ? 'شروط الكمية والأصناف:' : 'Quantity / SKU Floor:'}</span>
                      <span className="font-mono font-bold">
                        {Number(minCartons) > 0 ? `${minCartons} ${isAr ? 'كرتون' : 'ctns'}` : ''}
                        {Number(minCartons) > 0 && Number(minSkuCount) > 0 ? ' · ' : ''}
                        {Number(minSkuCount) > 0 ? `${minSkuCount} SKU` : ''}
                        {(Number(minCartons) > 0 || Number(minSkuCount) > 0) && Number(minTotalQuantity) > 0 ? ' · ' : ''}
                        {Number(minTotalQuantity) > 0 ? `${minTotalQuantity} ${isAr ? 'وحدة' : 'units'}` : ''}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Official Compliance & KYC Record */}
            <div className="bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-3 text-xs">
              <div className="flex items-center gap-2 font-black text-[#142018] border-b border-[#EAEFEA] pb-2.5">
                <FileCheck2 className="w-4 h-4 text-[#0B5D32]" />
                <span>{isAr ? 'السجل التجاري والاعتماد المؤسسي' : 'Official Compliance & Credentials'}</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 tabular-nums">
                <div className="bg-[#FAFBF6] border border-[#DCE5DC] rounded-xl p-3">
                  <span className="text-[10.5px] text-[#5F7164] block">{isAr ? 'رقم السجل التجاري' : 'Commercial Reg.'}</span>
                  <strong className="font-mono text-xs text-[#142018] mt-0.5 block">
                    {supplierProfile.kyc?.licenseNo || 'BGD-VERIFIED'}
                  </strong>
                </div>
                <div className="bg-[#FAFBF6] border border-[#DCE5DC] rounded-xl p-3">
                  <span className="text-[10.5px] text-[#5F7164] block">{isAr ? 'الرقم الضريبي' : 'Tax ID'}</span>
                  <strong className="font-mono text-xs text-[#142018] mt-0.5 block">
                    {supplierProfile.kyc?.taxId || 'TX-VERIFIED'}
                  </strong>
                </div>
              </div>

              <div className="pt-1 space-y-1.5 text-[11px] text-[#3D5244]">
                <div className="flex items-start justify-between gap-2">
                  <span className="flex items-center gap-1.5 shrink-0">
                    <Truck className="w-3.5 h-3.5 text-[#0B5D32]" />
                    <span>{isAr ? 'قنوات التوصيل:' : 'Delivery Channels:'}</span>
                  </span>
                  <strong className="text-[#0B5D32] text-end">
                    {activeDeliveryLabels.length > 0
                      ? activeDeliveryLabels.join(' · ')
                      : isAr ? 'غير محدد' : 'None'}
                  </strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>{isAr ? 'تاريخ الانضمام للمنصة:' : 'Member Since:'}</span>
                  <span className="font-mono font-bold tabular-nums">{supplierProfile.createdAt || '2023-01-15'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

