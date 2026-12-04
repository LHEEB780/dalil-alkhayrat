import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  FileText,
  MapPin,
  Phone,
  Printer,
  Truck,
  X,
  XCircle
} from 'lucide-react';
import { Currency, Language, OrderItem } from '../../types/index.ts';
import { formatCurrency } from '../../utils/format.ts';
import { getLocalizedText } from '../../utils/translations.ts';
import { SupplierCompanyProfileData } from './SupplierProfileTab.tsx';

interface WholesaleOrderInvoiceModalProps {
  order: OrderItem;
  supplierProfile: SupplierCompanyProfileData | null;
  fleetDrivers: Array<{
    driver: {
      id: string;
      name: string;
      vehiclePlate: string;
      vanWarehouseName?: string;
      isActiveShift?: boolean;
    };
  }>;
  language: Language;
  currency: Currency;
  onClose: () => void;
  onUpdateStatus: (
    orderId: string,
    nextStatus: string,
    options?: { driverId?: string; reason?: string }
  ) => Promise<void>;
}

export const WholesaleOrderInvoiceModal: React.FC<WholesaleOrderInvoiceModalProps> = ({
  order,
  supplierProfile,
  fleetDrivers,
  language,
  currency,
  onClose,
  onUpdateStatus
}) => {
  const isAr = language === 'ar';
  const [selectedDriverId, setSelectedDriverId] = useState<string>(
    order.assignedDriverId || fleetDrivers[0]?.driver.id || ''
  );
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedDriverId(order.assignedDriverId || fleetDrivers[0]?.driver.id || '');
  }, [order.id, order.assignedDriverId, fleetDrivers]);

  const isPlatformDelivery = order.deliveryType === 'platform_driver';
  const statusHistory: Array<{
    status: string;
    at: string;
    actorName?: string;
    note?: string;
  }> = Array.isArray((order as any).statusHistory) ? (order as any).statusHistory : [];

  const getStatusLabel = (st: string) => {
    const labels: Record<string, { ar: string; en: string }> = {
      pending: { ar: 'بانتظار الاعتماد', en: 'Pending Approval' },
      approved: { ar: 'معتمدة للتجهيز', en: 'Approved' },
      assigned_driver: { ar: 'مُسندة للسائق', en: 'Driver Assigned' },
      out_for_delivery: { ar: 'قيد التوزيع الميداني', en: 'Out for Delivery' },
      delivered: { ar: 'تم التسليم', en: 'Delivered' },
      disputed: { ar: 'قيد النزاع', en: 'Disputed' },
      cancelled: { ar: 'ملغاة', en: 'Cancelled' }
    };
    const item = labels[st];
    return item ? (isAr ? item.ar : item.en) : st;
  };

  const handleAssignOrApprove = async () => {
    setSubmitting(true);
    setActionError(null);
    try {
      if (isPlatformDelivery && order.status === 'pending') {
        await onUpdateStatus(order.id, 'approved');
      } else {
        await onUpdateStatus(order.id, 'assigned_driver', {
          driverId: selectedDriverId || undefined
        });
      }
      onClose();
    } catch (err: any) {
      setActionError(err?.message || (isAr ? 'تعذر تحديث حالة الطلبية' : 'Failed to update order'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDispatchOut = async () => {
    setSubmitting(true);
    setActionError(null);
    try {
      await onUpdateStatus(order.id, 'out_for_delivery', {
        driverId: selectedDriverId || order.assignedDriverId
      });
      onClose();
    } catch (err: any) {
      setActionError(err?.message || (isAr ? 'تعذر بدء التوزيع' : 'Failed to dispatch'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelOrder = async () => {
    if (cancelReason.trim().length < 5) {
      setActionError(
        isAr
          ? 'يرجى كتابة سبب إلغاء واضح لا يقل عن 5 أحرف'
          : 'Please enter a cancellation reason (at least 5 characters)'
      );
      return;
    }
    setSubmitting(true);
    setActionError(null);
    try {
      await onUpdateStatus(order.id, 'cancelled', { reason: cancelReason.trim() });
      onClose();
    } catch (err: any) {
      setActionError(err?.message || (isAr ? 'تعذر إلغاء الطلبية' : 'Failed to cancel order'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      data-testid="wholesale-invoice-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-5 overflow-y-auto print:static print:bg-white print:p-0"
    >
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-[#DCE5DC] overflow-hidden my-auto print:shadow-none print:border-0">
        {/* Top Interactive Modal Header */}
        <div className="bg-[#142018] text-white px-5 py-4 flex items-center justify-between gap-3 print:bg-white print:text-[#142018] print:border-b-2 print:border-[#142018]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#0B5D32] border border-[#FFE600]/35 flex items-center justify-center shrink-0 print:border-[#0B5D32]">
              <FileText className="w-5 h-5 text-[#FFE600] print:text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black truncate">
                {isAr ? 'فاتورة بيع جملة رسمية وتفاصيل التجهيز' : 'Official Wholesale Invoice & Dispatch'}
              </h3>
              <div className="text-[11px] text-[#CBE0D0] font-mono tabular-nums print:text-[#5F7164]">
                {order.id} · {new Date(order.createdAt).toLocaleDateString(isAr ? 'ar-IQ' : 'en-US')}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#0B5D32] hover:bg-[#0d6e3b] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isAr ? 'طباعة الفاتورة' : 'Print Invoice'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={isAr ? 'إغلاق' : 'Close'}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5 max-h-[82vh] overflow-y-auto print:max-h-none print:overflow-visible">
          {actionError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold print:hidden">
              {actionError}
            </div>
          )}

          {/* Corporate Letterhead: Seller vs Buyer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            <div className="rounded-xl border border-[#DCE5DC] bg-[#FAFBF6] p-3.5 space-y-1.5">
              <div className="text-[10.5px] font-black text-[#0B5D32] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                <span>{isAr ? 'بيانات الشركة المورّدة (البائع)' : 'Supplier Corporate Info (Seller)'}</span>
              </div>
              <div className="font-black text-sm text-[#142018]">
                {supplierProfile?.companyName || order.supplierName}
              </div>
              <div className="text-[#3D5244]">
                {supplierProfile?.city || ''} {supplierProfile?.address ? `· ${supplierProfile.address}` : ''}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-mono text-[#5F7164] tabular-nums">
                {supplierProfile?.kyc?.licenseNo && (
                  <span>{isAr ? 'السجل:' : 'CR:'} {supplierProfile.kyc.licenseNo}</span>
                )}
                {supplierProfile?.kyc?.taxId && (
                  <span>{isAr ? 'الضريبي:' : 'Tax:'} {supplierProfile.kyc.taxId}</span>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-[#DCE5DC] bg-[#FAFBF6] p-3.5 space-y-1.5">
              <div className="text-[10.5px] font-black text-[#0B5D32] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                <span>{isAr ? 'بيانات المتجر المستلم (المشتري)' : 'Retailer Store (Buyer)'}</span>
              </div>
              <div className="font-black text-sm text-[#142018]">{order.storeName}</div>
              <div className="text-[#3D5244]">
                {order.storeCity} · {order.storeAddress}
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono text-[#5F7164]">
                <Phone className="w-3 h-3 text-[#0B5D32]" />
                <span dir="ltr">{order.storePhone}</span>
              </div>
            </div>
          </div>

          {/* Invoice Metadata Summary Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs tabular-nums">
            <div className="rounded-xl border border-[#DCE5DC] p-3">
              <span className="text-[10.5px] text-[#5F7164] block">{isAr ? 'الحالة التشغيلية' : 'Order Status'}</span>
              <strong className="text-[#0B5D32] font-black mt-0.5 block">{getStatusLabel(order.status)}</strong>
            </div>
            <div className="rounded-xl border border-[#DCE5DC] p-3">
              <span className="text-[10.5px] text-[#5F7164] block">{isAr ? 'طريقة التسوية' : 'Payment Term'}</span>
              <strong className="text-[#142018] font-black mt-0.5 block">
                {order.paymentMethod === 'credit'
                  ? isAr ? 'آجل في دفتر الأستاذ' : 'Credit Ledger'
                  : order.paymentMethod === 'wallet'
                  ? isAr ? 'محفظة المتجر' : 'Store Wallet'
                  : isAr ? 'نقداً عند التسليم' : 'Cash on Delivery'}
              </strong>
            </div>
            <div className="rounded-xl border border-[#DCE5DC] p-3">
              <span className="text-[10.5px] text-[#5F7164] block">{isAr ? 'قناة التوصيل' : 'Delivery Channel'}</span>
              <strong className="text-[#142018] font-black mt-0.5 block">
                {isPlatformDelivery
                  ? isAr ? 'شبكة المنصة' : 'Platform Fleet'
                  : order.deliveryType === 'store_pickup'
                  ? isAr ? 'استلام من المستودع' : 'Warehouse Pickup'
                  : isAr ? 'أسطول المورّد' : 'Supplier Fleet'}
              </strong>
            </div>
            <div className="rounded-xl border border-[#DCE5DC] p-3">
              <span className="text-[10.5px] text-[#5F7164] block">{isAr ? 'رمز تأكيد التسليم' : 'Delivery PIN'}</span>
              <strong className="font-mono text-[#142018] font-black mt-0.5 block">
                {order.deliveryPin || '----'}
              </strong>
            </div>
          </div>

          {/* Itemized SKU Invoice Table */}
          <div className="border border-[#DCE5DC] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead className="bg-[#FAFBF6] border-b border-[#DCE5DC] text-[#5F7164] font-black">
                  <tr>
                    <th className="py-2.5 px-3 text-start">{isAr ? 'الصنف والباركود' : 'Product & GTIN'}</th>
                    <th className="py-2.5 px-3 text-start">{isAr ? 'الوحدة' : 'Unit'}</th>
                    <th className="py-2.5 px-3 text-center">{isAr ? 'الكمية' : 'Qty'}</th>
                    <th className="py-2.5 px-3 text-end">{isAr ? 'سعر الوحدة' : 'Unit Price'}</th>
                    <th className="py-2.5 px-3 text-end">{isAr ? 'الإجمالي' : 'Line Total'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEFEA] tabular-nums">
                  {order.items.map((item, idx) => (
                    <tr key={`${item.barcode}-${idx}`}>
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-[#142018]">
                          {isAr ? item.productName : getLocalizedText(item.productName, 'en')}
                        </div>
                        <div className="text-[10.5px] font-mono text-[#5F7164]">{item.barcode}</div>
                      </td>
                      <td className="py-2.5 px-3 text-[#3D5244]">
                        {isAr ? item.unit : getLocalizedText(item.unit, 'en')}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-black text-[#142018]">
                        {item.quantity}
                      </td>
                      <td className="py-2.5 px-3 text-end font-mono text-[#3D5244]">
                        {formatCurrency(item.unitPriceIQD, currency, language)}
                      </td>
                      <td className="py-2.5 px-3 text-end font-mono font-black text-[#0B5D32]">
                        {formatCurrency(item.totalPriceIQD, currency, language)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-[#EFF7F1] border-t border-[#CBE0D0] tabular-nums">
                  <tr>
                    <td colSpan={4} className="py-3 px-3 text-end font-black text-[#142018]">
                      {isAr ? 'صافي إجمالي فاتورة الجملة:' : 'Wholesale Invoice Total:'}
                    </td>
                    <td className="py-3 px-3 text-end font-mono font-black text-base text-[#0B5D32]">
                      {formatCurrency(order.subtotalIQD, currency, language)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {order.notes && (
            <div className="rounded-xl border border-[#DCE5DC] bg-[#FAFBF6] p-3 text-xs text-[#3D5244]">
              <strong className="text-[#142018]">{isAr ? 'ملاحظات الطلب: ' : 'Order Notes: '}</strong>
              <span>{order.notes}</span>
            </div>
          )}

          {/* Fleet Driver Dispatch Controls (Hidden on Print) */}
          {(order.status === 'pending' || order.status === 'approved' || order.status === 'assigned_driver') && (
            <div className="rounded-xl border border-[#CBE0D0] bg-[#EFF7F1]/70 p-4 space-y-3 print:hidden">
              <div className="flex items-center gap-2 text-xs font-black text-[#142018]">
                <Truck className="w-4 h-4 text-[#0B5D32]" />
                <span>
                  {isPlatformDelivery
                    ? isAr
                      ? 'توصيل عبر شبكة المنصة — يتولى قسم اللوجستيات بالمنصة إسناد المندوب بعد اعتمادك'
                      : 'Platform Delivery Network — Platform logistics dispatches after your approval'
                    : isAr
                    ? 'إسناد مندوب وفان التوزيع وإطلاق الشحنة'
                    : 'Assign Van Driver & Dispatch Shipment'}
                </span>
              </div>

              {!isPlatformDelivery && fleetDrivers.length > 0 && (
                <div className="space-y-1 text-xs">
                  <label className="font-bold text-[#3D5244] block">
                    {isAr ? 'اختر سائق الفان المكلّف بالتوصيل:' : 'Select Assigned Van Driver:'}
                  </label>
                  <select
                    value={selectedDriverId}
                    onChange={(e) => setSelectedDriverId(e.target.value)}
                    data-testid="invoice-driver-select"
                    className="w-full min-h-[40px] bg-white border border-[#DCE5DC] rounded-xl px-3 font-bold text-[#142018]"
                  >
                    {fleetDrivers.map((f) => (
                      <option key={f.driver.id} value={f.driver.id}>
                        {f.driver.name} — {f.driver.vehiclePlate}{' '}
                        {f.driver.vanWarehouseName ? `(${f.driver.vanWarehouseName})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {order.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => setShowCancelConfirm((v) => !v)}
                    disabled={submitting}
                    className="min-h-[38px] px-3.5 py-2 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>{isAr ? 'رفض / إلغاء الطلبية' : 'Reject / Cancel Order'}</span>
                  </button>
                )}

                <div className="flex flex-wrap items-center gap-2 ms-auto">
                  {(order.status === 'pending' || order.status === 'approved') && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleAssignOrApprove}
                      data-testid="invoice-assign-btn"
                      className="min-h-[38px] px-4 py-2 rounded-xl bg-[#0B5D32] hover:bg-[#084726] disabled:opacity-60 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {isPlatformDelivery
                          ? isAr ? 'اعتماد وإحالة لشبكة المنصة' : 'Approve for Platform Dispatch'
                          : isAr ? 'اعتماد وإسناد للسائق المحدد' : 'Approve & Assign Driver'}
                      </span>
                    </button>
                  )}

                  {order.status === 'assigned_driver' && !isPlatformDelivery && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleDispatchOut}
                      className="min-h-[38px] px-4 py-2 rounded-xl bg-[#142018] hover:bg-black disabled:opacity-60 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>{isAr ? 'خروج الفان للتوصيل الآن' : 'Dispatch Out for Delivery'}</span>
                    </button>
                  )}
                </div>
              </div>

              {showCancelConfirm && order.status === 'pending' && (
                <div className="pt-2 border-t border-red-200 space-y-2 text-xs">
                  <label className="font-bold text-red-800 block">
                    {isAr ? 'سبب رفض أو إلغاء الطلبية (سيصل للمتجر):' : 'Cancellation Reason:'}
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder={isAr ? 'مثال: نفاد الكمية المطلوبة من المستودع مؤقتاً' : 'e.g. Temporary stock shortage'}
                      className="flex-1 min-h-[38px] bg-white border border-red-200 rounded-xl px-3 font-medium"
                    />
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleCancelOrder}
                      className="min-h-[38px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black cursor-pointer whitespace-nowrap"
                    >
                      {isAr ? 'تأكيد الإلغاء' : 'Confirm Cancel'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Operational Audit Timeline */}
          {statusHistory.length > 0 && (
            <div className="space-y-2 text-xs">
              <div className="font-black text-[#142018]">
                {isAr ? 'السجل الزمني لحالة الطلبية' : 'Order Operational Timeline'}
              </div>
              <div className="divide-y divide-[#EAEFEA] rounded-xl border border-[#DCE5DC] bg-[#FAFBF6] px-3.5">
                {statusHistory.map((h, idx) => (
                  <div key={idx} className="py-2 flex items-center justify-between gap-2 text-[11px]">
                    <div className="min-w-0">
                      <strong className="text-[#0B5D32]">{getStatusLabel(h.status)}</strong>
                      {h.actorName && <span className="text-[#5F7164]"> · {h.actorName}</span>}
                      {h.note && <div className="text-[#3D5244] mt-0.5">{h.note}</div>}
                    </div>
                    <span className="font-mono text-[#5F7164] shrink-0 tabular-nums">
                      {new Date(h.at).toLocaleString(isAr ? 'ar-IQ' : 'en-US')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
