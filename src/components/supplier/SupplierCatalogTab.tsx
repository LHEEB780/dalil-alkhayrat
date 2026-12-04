import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Layers,
  Package,
  PauseCircle,
  PlayCircle,
  Plus,
  Search,
  Tag,
  Trash2,
  X
} from 'lucide-react';
import { Currency, Language } from '../../types/index.ts';
import { formatCurrency } from '../../utils/format.ts';

export interface DiscountTierItem {
  minQuantity: number;
  discountPercent: number;
}

export interface SupplierCatalogOfferItem {
  id: string;
  barcode: string;
  supplierId: string;
  supplierName: string;
  supplierCity: string;
  priceIQD: number;
  priceUSD: number;
  minOrderQuantity: number;
  availableStock: number;
  deliveryDays: number;
  paymentTerms: {
    allowsCredit: boolean;
    maxCreditDays: number;
    allowsCash: boolean;
  };
  discountTiers?: DiscountTierItem[];
  isClearanceNearExpiry?: boolean;
  clearanceDiscountPercent?: number;
  expiryDate?: string;
  isPausedBySupplier?: boolean;
  status: 'active' | 'suspended';
  productNameAr: string;
  productNameEn?: string;
  brand: string;
  category: string;
  unit: string;
  packageQuantity: number;
  storageType?: string;
  imageUrl?: string;
}

export interface AvailableCatalogProductItem {
  barcode: string;
  nameAr: string;
  nameEn?: string;
  brand: string;
  category: string;
  unit: string;
  packageQuantity: number;
  storageType?: string;
  imageUrl?: string;
}

interface SupplierCatalogTabProps {
  supplierId: string;
  language: Language;
  currency: Currency;
  onCatalogUpdated?: () => Promise<void> | void;
}

export const SupplierCatalogTab: React.FC<SupplierCatalogTabProps> = ({
  supplierId,
  language,
  currency,
  onCatalogUpdated
}) => {
  const isAr = language === 'ar';

  const [offers, setOffers] = useState<SupplierCatalogOfferItem[]>([]);
  const [availableProducts, setAvailableProducts] = useState<AvailableCatalogProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'low_stock' | 'tiered' | 'paused'>('all');

  // Edit / Create Offer Modal State
  const [editingOffer, setEditingOffer] = useState<SupplierCatalogOfferItem | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Shared modal form state
  const [selectedBarcode, setSelectedBarcode] = useState('');
  const [formPriceIQD, setFormPriceIQD] = useState('0');
  const [formStock, setFormStock] = useState('100');
  const [formMinQty, setFormMinQty] = useState('2');
  const [formDeliveryDays, setFormDeliveryDays] = useState('1');
  const [formAllowsCredit, setFormAllowsCredit] = useState(true);
  const [formMaxCreditDays, setFormMaxCreditDays] = useState('30');
  const [formAllowsCash, setFormAllowsCash] = useState(true);
  const [formTiers, setFormTiers] = useState<DiscountTierItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const fetchCatalog = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/suppliers/${encodeURIComponent(supplierId)}/offers`);
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || (isAr ? 'تعذر تحميل كتالوج المورد' : 'Failed to load catalog'));
      }
      setOffers(json.data.offers || []);
      setAvailableProducts(json.data.availableProducts || []);
    } catch (err: any) {
      setErrorMsg(err?.message || (isAr ? 'تعذر الاتصال بالخادم' : 'Network error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, [supplierId]);

  const categories = Array.from(new Set(offers.map((o) => o.category).filter(Boolean)));

  const filteredOffers = offers.filter((o) => {
    if (categoryFilter !== 'all' && o.category !== categoryFilter) return false;
    if (stockFilter === 'low_stock' && o.availableStock > 25) return false;
    if (stockFilter === 'tiered' && (!o.discountTiers || o.discountTiers.length === 0)) return false;
    if (stockFilter === 'paused' && !o.isPausedBySupplier && o.status !== 'suspended') return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      o.productNameAr.toLowerCase().includes(q) ||
      (o.productNameEn || '').toLowerCase().includes(q) ||
      o.barcode.toLowerCase().includes(q) ||
      o.brand.toLowerCase().includes(q)
    );
  });

  const activeCount = offers.filter((o) => o.status === 'active' && !o.isPausedBySupplier).length;
  const lowStockCount = offers.filter((o) => o.availableStock <= 25).length;
  const tieredCount = offers.filter((o) => (o.discountTiers?.length || 0) > 0).length;

  const openEditModal = (offer: SupplierCatalogOfferItem) => {
    setEditingOffer(offer);
    setShowAddModal(false);
    setModalError(null);
    setFormPriceIQD(String(offer.priceIQD));
    setFormStock(String(offer.availableStock));
    setFormMinQty(String(offer.minOrderQuantity));
    setFormDeliveryDays(String(offer.deliveryDays));
    setFormAllowsCredit(Boolean(offer.paymentTerms?.allowsCredit));
    setFormMaxCreditDays(String(offer.paymentTerms?.maxCreditDays || 30));
    setFormAllowsCash(Boolean(offer.paymentTerms?.allowsCash ?? true));
    setFormTiers(offer.discountTiers ? offer.discountTiers.map((t) => ({ ...t })) : []);
  };

  const openAddModal = () => {
    setEditingOffer(null);
    setShowAddModal(true);
    setModalError(null);
    setSelectedBarcode(availableProducts[0]?.barcode || '');
    setFormPriceIQD('25000');
    setFormStock('150');
    setFormMinQty('2');
    setFormDeliveryDays('1');
    setFormAllowsCredit(true);
    setFormMaxCreditDays('30');
    setFormAllowsCash(true);
    setFormTiers([]);
  };

  const handleTogglePause = async (offer: SupplierCatalogOfferItem) => {
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/suppliers/${encodeURIComponent(supplierId)}/offers/${encodeURIComponent(offer.id)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isPausedBySupplier: !offer.isPausedBySupplier })
        }
      );
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || (isAr ? 'تعذر تغيير حالة العرض' : 'Failed to toggle offer'));
      }
      setStatusMsg(
        json.data.isPausedBySupplier
          ? isAr
            ? `تم إيقاف عرض "${offer.productNameAr}" مؤقتاً عن سوق الجملة.`
            : `Offer "${offer.productNameEn || offer.productNameAr}" paused.`
          : isAr
          ? `تم إعادة تفعيل عرض "${offer.productNameAr}" في سوق الجملة.`
          : `Offer "${offer.productNameEn || offer.productNameAr}" resumed.`
      );
      await fetchCatalog();
      await onCatalogUpdated?.();
    } catch (err: any) {
      setErrorMsg(err?.message || (isAr ? 'حدث خطأ' : 'Operation failed'));
    }
  };

  const handleSubmitOfferForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setModalError(null);
    try {
      const payload = {
        barcode: editingOffer ? editingOffer.barcode : selectedBarcode,
        priceIQD: Number(formPriceIQD),
        availableStock: Number(formStock),
        minOrderQuantity: Number(formMinQty),
        deliveryDays: Number(formDeliveryDays),
        allowsCredit: formAllowsCredit,
        maxCreditDays: Number(formMaxCreditDays),
        allowsCash: formAllowsCash,
        discountTiers: formTiers
      };

      const url = editingOffer
        ? `/api/suppliers/${encodeURIComponent(supplierId)}/offers/${encodeURIComponent(editingOffer.id)}`
        : `/api/suppliers/${encodeURIComponent(supplierId)}/offers`;
      const method = editingOffer ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || (isAr ? 'تعذر حفظ بيانات الصنف' : 'Failed to save offer'));
      }

      setEditingOffer(null);
      setShowAddModal(false);
      setStatusMsg(
        editingOffer
          ? isAr
            ? 'تم تحديث السعر والمخزون وشروط الكمية بنجاح وتحديث السوق.'
            : 'Wholesale pricing and terms updated.'
          : isAr
          ? 'تم إدراج الصنف الجديد في كتالوج المورد بسوق الجملة.'
          : 'New wholesale offer published.'
      );
      await fetchCatalog();
      await onCatalogUpdated?.();
    } catch (err: any) {
      setModalError(err?.message || (isAr ? 'فشل الحفظ' : 'Save failed'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4">
          <div className="text-[11px] font-bold text-[#5F7164]">
            {isAr ? 'إجمالي أصناف المورد' : 'Listed SKUs'}
          </div>
          <div className="text-xl font-black font-mono tabular-nums text-[#142018] mt-1">
            {offers.length}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4">
          <div className="text-[11px] font-bold text-[#5F7164]">
            {isAr ? 'العروض النشطة في السوق' : 'Active in Marketplace'}
          </div>
          <div className="text-xl font-black font-mono tabular-nums text-[#0B5D32] mt-1">
            {activeCount}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4">
          <div className="text-[11px] font-bold text-[#5F7164]">
            {isAr ? 'أصناف بخصم الكميات (Tiers)' : 'Volume Discount SKUs'}
          </div>
          <div className="text-xl font-black font-mono tabular-nums text-[#0B5D32] mt-1">
            {tieredCount}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4">
          <div className="text-[11px] font-bold text-[#5F7164]">
            {isAr ? 'تنبيه انخفاض المخزون (≤25)' : 'Low Stock Alerts (≤25)'}
          </div>
          <div
            className={`text-xl font-black font-mono tabular-nums mt-1 ${
              lowStockCount > 0 ? 'text-amber-700' : 'text-[#142018]'
            }`}
          >
            {lowStockCount}
          </div>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 bg-[#EFF7F1] border border-[#CBE0D0] text-[#0B5D32] rounded-xl text-xs font-bold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
          <button type="button" onClick={() => setStatusMsg(null)} className="cursor-pointer px-1">
            ✕
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-bold">
          {errorMsg}
        </div>
      )}

      {/* Main Catalog Toolbar & List */}
      <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#EAEFEA] pb-3.5">
          <div>
            <h2 className="text-sm sm:text-base font-black text-[#142018]">
              {isAr ? 'كتالوج الجملة وتسعير العقود والكميات' : 'Wholesale Catalog, Pricing & Stock'}
            </h2>
            <p className="text-xs text-[#5F7164] mt-0.5">
              {isAr
                ? 'حدّث أسعار الجملة، المخزون المتاح، شرائح خصم الكميات، وشروط الدفع الآجل مباشرة'
                : 'Manage wholesale unit prices, warehouse stock, tiered discounts, and B2B credit terms'}
            </p>
          </div>

          <button
            type="button"
            disabled={availableProducts.length === 0}
            onClick={openAddModal}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0B5D32] hover:bg-[#084726] disabled:opacity-50 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{isAr ? 'إضافة صنف للكتالوج' : 'Add Product Offer'}</span>
          </button>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5F7164] absolute top-1/2 -translate-y-1/2 start-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAr ? 'ابحث باسم الصنف، العلامة التجارية، أو الباركود...' : 'Search product, brand, or barcode...'
              }
              className="w-full min-h-[40px] bg-[#FAFBF6] border border-[#DCE5DC] focus:border-[#0B5D32] focus:bg-white rounded-xl ps-9 pe-3 text-xs font-bold outline-none transition"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-h-[40px] bg-[#FAFBF6] border border-[#DCE5DC] rounded-xl px-3 text-xs font-bold text-[#142018] outline-none"
          >
            <option value="all">{isAr ? 'جميع الأقسام' : 'All Categories'}</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as any)}
            className="min-h-[40px] bg-[#FAFBF6] border border-[#DCE5DC] rounded-xl px-3 text-xs font-bold text-[#142018] outline-none"
          >
            <option value="all">{isAr ? 'كل الحالات' : 'All Statuses'}</option>
            <option value="low_stock">{isAr ? 'مخزون منخفض (≤25)' : 'Low Stock (≤25)'}</option>
            <option value="tiered">{isAr ? 'بشرائح خصم كمية' : 'With Tiered Discounts'}</option>
            <option value="paused">{isAr ? 'موقوفة مؤقتاً' : 'Paused Offers'}</option>
          </select>
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-[#5F7164]">
            {isAr ? 'جارٍ تحميل قائمة الأصناف والأسعار...' : 'Loading supplier catalog...'}
          </div>
        ) : filteredOffers.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#5F7164] bg-[#FAFBF6] rounded-xl border border-dashed border-[#DCE5DC]">
            {isAr ? 'لا توجد أصناف مطابقة لخيارات البحث الحالية.' : 'No offers match the current filters.'}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block border border-[#DCE5DC] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead className="bg-[#FAFBF6] text-[#5F7164] font-bold border-b border-[#DCE5DC]">
                    <tr>
                      <th className="p-3">{isAr ? 'الصنف والباركود' : 'Product & GTIN'}</th>
                      <th className="p-3">{isAr ? 'سعر الجملة' : 'Wholesale Price'}</th>
                      <th className="p-3">{isAr ? 'المخزون المتاح' : 'Available Stock'}</th>
                      <th className="p-3">{isAr ? 'شرائح الكمية وشروط الدفع' : 'Tiers & Credit'}</th>
                      <th className="p-3">{isAr ? 'الحالة' : 'Status'}</th>
                      <th className="p-3">{isAr ? 'الإجراءات' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE5DC]">
                    {filteredOffers.map((offer) => {
                      const isAdminSuspended = offer.status === 'suspended';
                      const isPaused = Boolean(offer.isPausedBySupplier);
                      return (
                        <tr key={offer.id} className="hover:bg-[#FAFBF6] transition">
                          <td className="p-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-10 h-10 rounded-lg bg-white border border-[#DCE5DC] flex items-center justify-center shrink-0 overflow-hidden p-1">
                                {offer.imageUrl ? (
                                  <img
                                    src={offer.imageUrl}
                                    alt={offer.productNameAr}
                                    className="max-h-full max-w-full object-contain"
                                  />
                                ) : (
                                  <Package className="w-4 h-4 text-[#0B5D32]" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="font-black text-[#142018] truncate max-w-[230px]">
                                  {isAr ? offer.productNameAr : offer.productNameEn || offer.productNameAr}
                                </div>
                                <div className="text-[11px] text-[#5F7164] font-mono tabular-nums">
                                  {offer.barcode} · {offer.unit}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="p-3 whitespace-nowrap tabular-nums">
                            <div className="font-mono font-black text-sm text-[#0B5D32]">
                              {formatCurrency(offer.priceIQD, currency, language)}
                            </div>
                            <div className="text-[10.5px] text-[#5F7164]">
                              {isAr ? `الحد الأدنى: ${offer.minOrderQuantity}` : `MOQ: ${offer.minOrderQuantity}`}
                            </div>
                          </td>
                          <td className="p-3 whitespace-nowrap tabular-nums">
                            <span
                              className={`font-mono font-black ${
                                offer.availableStock <= 25 ? 'text-amber-700' : 'text-[#142018]'
                              }`}
                            >
                              {offer.availableStock}
                            </span>
                            <span className="text-[11px] text-[#5F7164] ms-1">
                              {isAr ? 'وحدة' : 'units'}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="space-y-1">
                              <div className="text-[11px] font-bold text-[#3D5244]">
                                {offer.paymentTerms.allowsCredit
                                  ? isAr
                                    ? `آجل حتى ${offer.paymentTerms.maxCreditDays} يوم`
                                    : `Credit ${offer.paymentTerms.maxCreditDays}d`
                                  : isAr
                                  ? 'نقدي فقط'
                                  : 'Cash Only'}
                                {' · '}
                                {isAr ? `توصيل ${offer.deliveryDays} يوم` : `${offer.deliveryDays}d deliv.`}
                              </div>
                              {offer.discountTiers && offer.discountTiers.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {offer.discountTiers.map((t, idx) => (
                                    <span
                                      key={idx}
                                      className="inline-flex items-center gap-0.5 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#EFF7F1] text-[#0B5D32] border border-[#CBE0D0] tabular-nums"
                                    >
                                      <Tag className="w-2.5 h-2.5" />
                                      +{t.minQuantity}: -{t.discountPercent}%
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            {isAdminSuspended ? (
                              <span className="px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-red-100 text-red-800">
                                {isAr ? 'معلق من الإدارة' : 'Admin Suspended'}
                              </span>
                            ) : isPaused ? (
                              <span className="px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-amber-100 text-amber-800">
                                {isAr ? 'متوقف مؤقتاً' : 'Paused'}
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-[#EFF7F1] text-[#0B5D32]">
                                {isAr ? 'نشط بالسوق' : 'Active'}
                              </span>
                            )}
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditModal(offer)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#F4F4EA] hover:bg-[#EBF4EE] border border-[#DCE5DC] text-[#142018] font-bold flex items-center gap-1 cursor-pointer transition"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-[#0B5D32]" />
                                <span>{isAr ? 'تعديل' : 'Edit'}</span>
                              </button>
                              {!isAdminSuspended && (
                                <button
                                  type="button"
                                  onClick={() => handleTogglePause(offer)}
                                  title={isPaused ? (isAr ? 'تفعيل العرض' : 'Resume') : (isAr ? 'إيقاف مؤقت' : 'Pause')}
                                  className={`p-1.5 rounded-lg border cursor-pointer transition ${
                                    isPaused
                                      ? 'bg-[#EFF7F1] border-[#CBE0D0] text-[#0B5D32]'
                                      : 'bg-white border-[#DCE5DC] text-[#5F7164] hover:text-amber-700'
                                  }`}
                                >
                                  {isPaused ? (
                                    <PlayCircle className="w-4 h-4" />
                                  ) : (
                                    <PauseCircle className="w-4 h-4" />
                                  )}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-2.5">
              {filteredOffers.map((offer) => {
                const isAdminSuspended = offer.status === 'suspended';
                const isPaused = Boolean(offer.isPausedBySupplier);
                return (
                  <div
                    key={offer.id}
                    className="rounded-xl border border-[#DCE5DC] bg-[#FAFBF6] p-3.5 space-y-2.5 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-black text-[#142018]">
                          {isAr ? offer.productNameAr : offer.productNameEn || offer.productNameAr}
                        </div>
                        <div className="text-[11px] text-[#5F7164] font-mono tabular-nums mt-0.5">
                          {offer.barcode} · {offer.unit}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                          isAdminSuspended
                            ? 'bg-red-100 text-red-800'
                            : isPaused
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-[#EFF7F1] text-[#0B5D32]'
                        }`}
                      >
                        {isAdminSuspended
                          ? isAr ? 'معلق إدارياً' : 'Suspended'
                          : isPaused
                          ? isAr ? 'متوقف' : 'Paused'
                          : isAr ? 'نشط' : 'Active'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-white border border-[#DCE5DC] rounded-lg p-2.5 tabular-nums">
                      <div>
                        <span className="text-[10px] text-[#5F7164] block">{isAr ? 'سعر الجملة' : 'Price'}</span>
                        <strong className="font-mono text-[#0B5D32]">
                          {formatCurrency(offer.priceIQD, currency, language)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#5F7164] block">{isAr ? 'المخزون' : 'Stock'}</span>
                        <strong className="font-mono text-[#142018]">{offer.availableStock}</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#5F7164] block">{isAr ? 'الحد الأدنى' : 'MOQ'}</span>
                        <strong className="font-mono text-[#142018]">{offer.minOrderQuantity}</strong>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(offer)}
                        className="flex-1 min-h-[38px] rounded-xl bg-[#0B5D32] text-white font-black flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{isAr ? 'تعديل السعر والكميات' : 'Edit Price & Terms'}</span>
                      </button>
                      {!isAdminSuspended && (
                        <button
                          type="button"
                          onClick={() => handleTogglePause(offer)}
                          className="min-h-[38px] px-3 rounded-xl bg-white border border-[#DCE5DC] text-[#142018] font-bold cursor-pointer"
                        >
                          {isPaused ? (isAr ? 'تفعيل' : 'Resume') : (isAr ? 'إيقاف' : 'Pause')}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Offer Modal */}
      {(editingOffer || showAddModal) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-[#EAEFEA] pb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#0B5D32]" />
                <h3 className="font-black text-sm sm:text-base text-[#142018]">
                  {editingOffer
                    ? isAr
                      ? `تعديل عرض: ${editingOffer.productNameAr}`
                      : `Edit Offer: ${editingOffer.productNameEn || editingOffer.productNameAr}`
                    : isAr
                    ? 'إضافة صنف جديد لكتالوج الجملة'
                    : 'Add New Wholesale Offer'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingOffer(null);
                  setShowAddModal(false);
                }}
                className="w-8 h-8 rounded-full bg-[#F4F4EA] hover:bg-[#DCE5DC] flex items-center justify-center text-[#142018] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSubmitOfferForm} className="space-y-3.5 text-xs">
              {!editingOffer && (
                <div className="space-y-1">
                  <label className="font-bold text-[#3D5244] block">
                    {isAr ? 'اختر الصنف من الكتالوج الموحد (GTIN):' : 'Select Unified Catalog Product:'}
                  </label>
                  <select
                    required
                    value={selectedBarcode}
                    onChange={(e) => setSelectedBarcode(e.target.value)}
                    className="w-full min-h-[42px] bg-[#FAFBF6] border border-[#DCE5DC] rounded-xl px-3 font-bold text-[#142018]"
                  >
                    {availableProducts.map((p) => (
                      <option key={p.barcode} value={p.barcode}>
                        {p.nameAr} ({p.unit}) — {p.barcode}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#3D5244] block">
                    {isAr ? 'سعر الجملة للوحدة (د.ع):' : 'Wholesale Price (IQD):'}
                  </label>
                  <input
                    type="number"
                    min={250}
                    step={50}
                    required
                    dir="ltr"
                    value={formPriceIQD}
                    onChange={(e) => setFormPriceIQD(e.target.value)}
                    className="w-full min-h-[40px] bg-[#FAFBF6] border border-[#DCE5DC] rounded-xl px-3 font-mono font-bold tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#3D5244] block">
                    {isAr ? 'الكمية المتوفرة بالمستودع:' : 'Available Stock:'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    dir="ltr"
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="w-full min-h-[40px] bg-[#FAFBF6] border border-[#DCE5DC] rounded-xl px-3 font-mono font-bold tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#3D5244] block">
                    {isAr ? 'الحد الأدنى للطلب (MOQ):' : 'Min Order Qty (MOQ):'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    dir="ltr"
                    value={formMinQty}
                    onChange={(e) => setFormMinQty(e.target.value)}
                    className="w-full min-h-[40px] bg-[#FAFBF6] border border-[#DCE5DC] rounded-xl px-3 font-mono font-bold tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#3D5244] block">
                    {isAr ? 'مدة التجهيز والتوصيل (أيام):' : 'Delivery Lead Time (days):'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    required
                    dir="ltr"
                    value={formDeliveryDays}
                    onChange={(e) => setFormDeliveryDays(e.target.value)}
                    className="w-full min-h-[40px] bg-[#FAFBF6] border border-[#DCE5DC] rounded-xl px-3 font-mono font-bold tabular-nums"
                  />
                </div>
              </div>

              {/* Payment Terms */}
              <div className="bg-[#FAFBF6] border border-[#DCE5DC] rounded-xl p-3 space-y-2.5">
                <div className="font-black text-[#142018]">
                  {isAr ? 'شروط الدفع المعتمدة لهذا الصنف:' : 'Payment Terms:'}
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="flex items-center gap-2 font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formAllowsCash}
                      onChange={(e) => setFormAllowsCash(e.target.checked)}
                      className="accent-[#0B5D32] w-4 h-4"
                    />
                    <span>{isAr ? 'دفع نقدي / محفظة' : 'Cash / Wallet'}</span>
                  </label>
                  <label className="flex items-center gap-2 font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formAllowsCredit}
                      onChange={(e) => setFormAllowsCredit(e.target.checked)}
                      className="accent-[#0B5D32] w-4 h-4"
                    />
                    <span>{isAr ? 'متاح بالدفع الآجل' : 'Credit Allowed'}</span>
                  </label>
                </div>
                {formAllowsCredit && (
                  <div className="flex items-center gap-2">
                    <span className="text-[#5F7164]">{isAr ? 'أقصى مدة سداد (يوم):' : 'Max Credit Days:'}</span>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      dir="ltr"
                      value={formMaxCreditDays}
                      onChange={(e) => setFormMaxCreditDays(e.target.value)}
                      className="w-24 min-h-[34px] bg-white border border-[#DCE5DC] rounded-lg px-2.5 font-mono font-bold tabular-nums"
                    />
                  </div>
                )}
              </div>

              {/* Tiered Volume Discounts */}
              <div className="bg-[#FAFBF6] border border-[#DCE5DC] rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-[#142018]">
                    {isAr ? 'شرائح خصم الكميات (اختياري):' : 'Volume Discount Tiers:'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setFormTiers((prev) => [...prev, { minQuantity: 10, discountPercent: 3 }])
                    }
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#DCE5DC] hover:border-[#0B5D32] text-[#0B5D32] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isAr ? 'إضافة شريحة' : 'Add Tier'}</span>
                  </button>
                </div>

                {formTiers.length === 0 ? (
                  <p className="text-[11px] text-[#5F7164]">
                    {isAr
                      ? 'لا توجد شرائح خصم مضافة. أضف شريحة لتشجيع التجار على طلب كميات أكبر.'
                      : 'No volume tiers yet. Add tiers to incentivize bulk orders.'}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {formTiers.map((tier, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-[11px] text-[#5F7164] shrink-0">
                          {isAr ? 'عند طلب' : 'From qty'}
                        </span>
                        <input
                          type="number"
                          min={2}
                          dir="ltr"
                          value={tier.minQuantity}
                          onChange={(e) => {
                            const val = Number(e.target.value) || 2;
                            setFormTiers((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, minQuantity: val } : item))
                            );
                          }}
                          className="w-20 min-h-[34px] bg-white border border-[#DCE5DC] rounded-lg px-2 font-mono font-bold tabular-nums"
                        />
                        <span className="text-[11px] text-[#5F7164] shrink-0">
                          {isAr ? 'خصم (%)' : 'Disc (%)'}
                        </span>
                        <input
                          type="number"
                          min={1}
                          max={60}
                          step={0.5}
                          dir="ltr"
                          value={tier.discountPercent}
                          onChange={(e) => {
                            const val = Number(e.target.value) || 1;
                            setFormTiers((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, discountPercent: val } : item))
                            );
                          }}
                          className="w-20 min-h-[34px] bg-white border border-[#DCE5DC] rounded-lg px-2 font-mono font-bold tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => setFormTiers((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                          aria-label={isAr ? 'حذف الشريحة' : 'Remove tier'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#EAEFEA]">
                <button
                  type="button"
                  onClick={() => {
                    setEditingOffer(null);
                    setShowAddModal(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#F4F4EA] text-[#3D5244] font-bold cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#0B5D32] hover:bg-[#084726] disabled:opacity-60 text-white font-black cursor-pointer"
                >
                  {saving
                    ? isAr ? 'جارٍ الحفظ...' : 'Saving...'
                    : isAr ? 'حفظ وتحديث السوق' : 'Save Offer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
