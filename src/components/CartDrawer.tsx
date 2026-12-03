import React, { useEffect, useMemo, useState } from 'react';
import { 
  X, 
  Trash2, 
  ShoppingBag, 
  Building2, 
  CreditCard, 
  Banknote, 
  Wallet, 
  CalendarClock, 
  AlertTriangle, 
  CheckCircle2, 
  Truck,
  ArrowRight
} from 'lucide-react';
import { CartItem, CreditAccountItem, Currency, Language } from '../types/index.ts';
import { StoreDistrict, resolveWholesaleSupplierByOffer } from '../data/nearbySuppliers.ts';
import { formatCurrency } from '../utils/format.ts';
import { translations } from '../utils/translations.ts';
import {
  validateSupplierOrderRules,
  getEffectiveOrderRules,
  getOrderRulesSummary,
  FailedSupplierOrderRule,
  SupplierOrderRules
} from '../../shared/orderRules.ts';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  currency: Currency;
  onUpdateQuantity: (offerId: string, quantity: number) => void;
  onRemoveItem: (offerId: string) => void;
  onClearCart: () => void;
  onOrderSuccess: (orderData: any) => void;
  language?: Language;
  currentDistrict?: StoreDistrict;
  suppliers?: { id: string; serviceZoneIds?: string[]; orderRules?: SupplierOrderRules }[];
  storeId?: string;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  currency,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onOrderSuccess,
  language = 'ar',
  currentDistrict,
  suppliers = [],
  storeId = 'store_almansoor'
}) => {
  const isAr = language === 'ar';
  const t = translations[language];
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'credit' | 'wallet' | 'online'>('credit');
  const [hasManualPaymentSelection, setHasManualPaymentSelection] = useState(false);
  const [creditAccounts, setCreditAccounts] = useState<CreditAccountItem[]>([]);
  const [creditLoaded, setCreditLoaded] = useState(false);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setErrorMessage(null);
  }, [isOpen, cartItems, paymentMethod]);

  useEffect(() => {
    if (!isOpen) {
      setHasManualPaymentSelection(false);
      return;
    }

    let cancelled = false;
    setCreditLoaded(false);

    fetch(`/api/credit/accounts?storeId=${encodeURIComponent(storeId)}`)
      .then(async (res) => {
        const json = await res.json().catch(() => null);
        if (!cancelled && res.ok && json?.success && Array.isArray(json.data)) {
          setCreditAccounts(json.data);
          setCreditLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCreditLoaded(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, storeId]);

  // Group items automatically by supplier! (Core B2B requirement)
  const supplierGroups = useMemo(() => {
    const groupedBySupplier = cartItems.reduce((acc, item) => {
      const suppId = item.offer.supplierId;
      if (!acc[suppId]) {
        acc[suppId] = {
          supplierId: suppId,
          supplierName: item.offer.supplierName,
          supplierCity: item.offer.supplierCity,
          allowsCredit: item.offer.paymentTerms.allowsCredit,
          maxCreditDays: item.offer.paymentTerms.maxCreditDays,
          items: [],
          subtotalIQD: 0
        };
      }
      acc[suppId].items.push(item);
      acc[suppId].subtotalIQD += item.offer.priceIQD * item.quantity;
      return acc;
    }, {} as Record<string, {
      supplierId: string;
      supplierName: string;
      supplierCity: string;
      allowsCredit: boolean;
      maxCreditDays: number;
      items: CartItem[];
      subtotalIQD: number;
    }>);
    return Object.values(groupedBySupplier);
  }, [cartItems]);

  const totalAmountIQD = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.offer.priceIQD * item.quantity, 0),
    [cartItems]
  );

  const unsupportedSupplierIds = useMemo(() => {
    const activeZoneId = currentDistrict?.deliveryZoneId;
    if (!activeZoneId) return new Set<string>();
    return new Set(
      supplierGroups
        .filter((g) => {
          const supp = suppliers.find((s) => s.id === g.supplierId);
          if (!supp || !Array.isArray(supp.serviceZoneIds)) return false;
          return !supp.serviceZoneIds.includes(activeZoneId);
        })
        .map((g) => g.supplierId)
    );
  }, [supplierGroups, suppliers, currentDistrict?.deliveryZoneId]);

  const hasUnsupportedSuppliers = unsupportedSupplierIds.size > 0;

  const supplierOrderRulesMap = useMemo(() => {
    return supplierGroups.reduce((acc, group) => {
      const apiSupplier = suppliers.find((s) => s.id === group.supplierId);
      const localSupplier = resolveWholesaleSupplierByOffer(
        group.supplierId,
        group.supplierName,
        group.supplierCity
      );
      const effectiveRules = getEffectiveOrderRules(
        apiSupplier?.orderRules || localSupplier?.orderRules,
        localSupplier?.minOrderIQD
      );
      acc[group.supplierId] = {
        effectiveRules,
        summary: getOrderRulesSummary(effectiveRules, localSupplier?.minOrderIQD)
      };
      return acc;
    }, {} as Record<string, { effectiveRules: SupplierOrderRules | undefined; summary: ReturnType<typeof getOrderRulesSummary> }>);
  }, [supplierGroups, suppliers]);

  const supplierOrderValidations = useMemo(() => {
    return supplierGroups.reduce((acc, group) => {
      const ruleItems = group.items.map((item) => ({
        barcode: item.product.barcode,
        quantity: item.quantity,
        unitPriceIQD: item.offer.priceIQD,
        unit: item.product.unit,
        packageQuantity: item.product.packageQuantity
      }));
      acc[group.supplierId] = validateSupplierOrderRules(
        ruleItems,
        supplierOrderRulesMap[group.supplierId]?.effectiveRules
      );
      return acc;
    }, {} as Record<string, ReturnType<typeof validateSupplierOrderRules>>);
  }, [supplierGroups, supplierOrderRulesMap]);

  const hasUnmetOrderRules = useMemo(
    () => supplierGroups.some((g) => !supplierOrderValidations[g.supplierId]?.isValid),
    [supplierGroups, supplierOrderValidations]
  );

  const creditAccountSupplierIds = useMemo(
    () => new Set(creditAccounts.map((acc) => acc.supplierId)),
    [creditAccounts]
  );

  const missingCreditSupplierIds = useMemo(() => {
    if (!creditLoaded) return new Set<string>();
    return new Set(
      supplierGroups
        .filter((g) => !creditAccountSupplierIds.has(g.supplierId))
        .map((g) => g.supplierId)
    );
  }, [creditLoaded, supplierGroups, creditAccountSupplierIds]);

  const hasAnyCreditAccountInCart = useMemo(
    () => creditLoaded && supplierGroups.some((g) => creditAccountSupplierIds.has(g.supplierId)),
    [creditLoaded, supplierGroups, creditAccountSupplierIds]
  );

  const hasMissingCreditAccount =
    paymentMethod === 'credit' && creditLoaded && missingCreditSupplierIds.size > 0;

  useEffect(() => {
    if (!isOpen || !creditLoaded || supplierGroups.length === 0 || hasManualPaymentSelection) {
      return;
    }
    setPaymentMethod(hasAnyCreditAccountInCart ? 'credit' : 'cod');
  }, [isOpen, creditLoaded, supplierGroups.length, hasManualPaymentSelection, hasAnyCreditAccountInCart]);

  if (!isOpen) return null;

  const formatFailedRuleAlert = (rule: FailedSupplierOrderRule): string => {
    switch (rule.rule) {
      case 'minOrderValueIQD':
        return t.orderRuleMissingValue(
          formatCurrency(rule.missing, currency, language),
          formatCurrency(rule.required, currency, language)
        );
      case 'minTotalQuantity':
        return t.orderRuleMissingQuantity(rule.missing, rule.required);
      case 'minCartons':
        return t.orderRuleMissingCartons(rule.missing, rule.required);
      case 'minSkuCount':
        return t.orderRuleMissingSkus(rule.missing, rule.required);
    }
  };

  const handleRemoveSupplierItems = (supplierId: string) => {
    cartItems
      .filter((item) => item.offer.supplierId === supplierId)
      .forEach((item) => onRemoveItem(item.offer.id));
  };

  const handleCheckout = async () => {
    if (isSubmitting) return;

    if (cartItems.length === 0) {
      setErrorMessage(t.cartEmptyCheckoutErr);
      return;
    }
    if (hasUnsupportedSuppliers) {
      setErrorMessage(t.geoCartZoneBlockedNotice);
      return;
    }
    if (hasUnmetOrderRules) {
      setErrorMessage(t.orderRulesCartBlockedNotice);
      return;
    }
    if (hasMissingCreditAccount) {
      setErrorMessage(t.cartMissingCreditCheckoutErr);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const payload = {
        storeId,
        items: cartItems.map(item => ({
          offerId: item.offer.id,
          barcode: item.product.barcode,
          quantity: item.quantity
        })),
        paymentMethod,
        notes,
        deliveryZoneId: currentDistrict?.deliveryZoneId
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const rawText = await res.text();
      let data: any = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        data = null;
      }

      if (!res.ok || !data?.success) {
        throw new Error(data?.message || t.cartOrderFailedStatus(res.status));
      }

      onClearCart();
      onOrderSuccess(data.data);
      onClose();
    } catch (err: any) {
      const fallbackMsg = !navigator.onLine ? t.cartNetworkErr : t.cartOrderProcessErr;
      setErrorMessage(err?.message || fallbackMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-xl bg-white h-full flex flex-col shadow-2xl relative">
        
        {/* Drawer Header */}
        <div className="p-4 border-b border-[#E5E7EB] bg-[#F7F8FA] flex items-center justify-between font-brand">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-[#00A046] text-white flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1F2328]">
                {t.cartDrawerTitle}
              </h2>
              <span className="text-xs text-[#6B7280]">
                {t.cartDrawerItemsSummary(cartItems.length, supplierGroups.length)}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5 font-brand">
          {cartItems.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center justify-center text-[#6B7280]">
              <ShoppingBag className="w-16 h-16 stroke-1 text-gray-300 mb-3" />
              <p className="font-bold text-[#1F2328]">{t.cartEmpty}</p>
              <p className="text-xs mt-1 max-w-xs">
                {t.cartEmptySubtext}
              </p>
              <button
                onClick={onClose}
                className="mt-4 px-4 py-2 bg-[#00A046] text-white rounded-lg text-xs font-semibold hover:bg-[#008a3c] cursor-pointer"
              >
                {t.cartBrowseProductsBtn}
              </button>
            </div>
          ) : (
            <>
              {/* Auto Split Notice */}
              <div className="bg-emerald-50 border border-[#00A046]/20 rounded-xl p-3 flex items-start gap-2.5 text-xs text-[#00A046]">
                <Truck className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">{t.cartSmartSplitTitle}</span>
                  <p className="mt-0.5 text-emerald-800 leading-relaxed">
                    {t.cartSmartSplitPrefix}
                    <strong>{t.cartSmartSplitCount(supplierGroups.length)}</strong>
                    {t.cartSmartSplitSuffix}
                  </p>
                </div>
              </div>

              {/* Grouped Supplier Orders */}
              {supplierGroups.map((group) => {
                const isUnsupported = unsupportedSupplierIds.has(group.supplierId);
                const isMissingCredit =
                  paymentMethod === 'credit' &&
                  creditLoaded &&
                  missingCreditSupplierIds.has(group.supplierId);
                const orderValidation = supplierOrderValidations[group.supplierId];
                const hasFailedOrderRules = orderValidation && !orderValidation.isValid;
                const hasSupplierIssue = isUnsupported || hasFailedOrderRules || isMissingCredit;
                return (
                <div key={group.supplierId} className={`border rounded-xl overflow-hidden bg-white shadow-xs ${hasSupplierIssue ? 'border-red-300' : 'border-[#E5E7EB]'}`}>
                  
                  {/* Supplier Sub-Header */}
                  <div className="bg-[#F7F8FA] px-3.5 py-2.5 border-b border-[#E5E7EB] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Building2 className={`w-4 h-4 ${hasSupplierIssue ? 'text-[#B91C1C]' : 'text-[#00A046]'}`} />
                      <span className="font-bold text-xs sm:text-sm text-[#1F2328]">{group.supplierName}</span>
                    </div>
                    <span className="text-xs font-bold text-[#00A046]">
                      {formatCurrency(group.subtotalIQD, currency)}
                    </span>
                  </div>

                  {isUnsupported && (
                    <div className="px-3.5 py-2.5 bg-red-50 border-b border-red-200 text-red-700 text-xs flex items-center justify-between gap-2">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B91C1C]" />
                        <span>{t.geoSupplierNotServingZone}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveSupplierItems(group.supplierId)}
                        className="shrink-0 px-2.5 py-1 rounded-lg bg-white border border-red-200 text-red-700 font-bold text-[11px] hover:bg-red-100 transition cursor-pointer"
                      >
                        {t.geoRemoveSupplierItems}
                      </button>
                    </div>
                  )}

                  {isMissingCredit && (
                    <div className="px-3.5 py-2.5 bg-red-50 border-b border-red-200 text-red-700 text-xs space-y-2">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B91C1C]" />
                        <span>
                          {t.cartMissingCreditSupplierNotice}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setHasManualPaymentSelection(true);
                            setPaymentMethod('cod');
                          }}
                          className="shrink-0 px-2.5 py-1 rounded-lg bg-white border border-red-200 text-red-700 font-bold text-[11px] hover:bg-red-100 transition cursor-pointer"
                        >
                          {t.cartCashOnDeliveryBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveSupplierItems(group.supplierId)}
                          className="shrink-0 px-2.5 py-1 rounded-lg bg-white border border-red-200 text-red-700 font-bold text-[11px] hover:bg-red-100 transition cursor-pointer"
                        >
                          {t.cartRemoveSupplierItemsBtn}
                        </button>
                      </div>
                    </div>
                  )}

                  {(() => {
                    const orderSummary = supplierOrderRulesMap[group.supplierId]?.summary;
                    if (hasFailedOrderRules) {
                      return (
                        <div className="px-3.5 py-2.5 bg-red-50 border-b border-red-200 text-red-700 text-xs flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B91C1C]" />
                          <div className="space-y-0.5">
                            {orderValidation.failedRules.map((rule) => (
                              <div key={rule.rule}>{formatFailedRuleAlert(rule)}</div>
                            ))}
                          </div>
                        </div>
                      );
                    }
                    if (orderSummary && orderSummary.minOrderValueIQD > 0) {
                      return (
                        <div className="px-3.5 py-2.5 bg-emerald-50 border-b border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#00A046]" />
                          <span>
                            {t.cartMinOrderReached(formatCurrency(orderSummary.minOrderValueIQD, currency, language))}
                          </span>
                        </div>
                      );
                    }
                    return null;
                  })()}

                  {/* Items in this supplier's sub-order */}
                  <div className="divide-y divide-[#E5E7EB] p-3 space-y-3">
                    {group.items.map((item) => (
                      <div key={item.offer.id} className="pt-2 first:pt-0 flex items-center justify-between gap-3 text-xs">
                        <div className="flex-1">
                          <h4 className="font-bold text-[#1F2328] line-clamp-1">{item.product.nameAr}</h4>
                          <span className="text-[11px] text-[#6B7280]">
                            {item.product.unit} × {formatCurrency(item.offer.priceIQD, currency)}
                          </span>
                        </div>

                        {/* Quantity Counter */}
                        <div className="flex items-center gap-2">
                          <div className="flex items-center border border-[#E5E7EB] rounded-md bg-[#F7F8FA]">
                            <button
                              onClick={() => onUpdateQuantity(item.offer.id, item.quantity - 1)}
                              className="px-2 py-0.5 text-gray-600 hover:bg-gray-200 text-xs font-bold"
                            >
                              -
                            </button>
                            <span className="w-8 text-center font-bold text-xs">{item.quantity}</span>
                            <button
                              onClick={() => onUpdateQuantity(item.offer.id, item.quantity + 1)}
                              className="px-2 py-0.5 text-gray-600 hover:bg-gray-200 text-xs font-bold"
                            >
                              +
                            </button>
                          </div>

                          <span className="w-20 text-left font-bold text-[#1F2328]">
                            {formatCurrency(item.offer.priceIQD * item.quantity, currency)}
                          </span>

                          <button
                            onClick={() => onRemoveItem(item.offer.id)}
                            className="p-1 text-gray-400 hover:text-red-600 transition"
                            title={t.delete}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Credit condition badge */}
                  <div className="bg-[#F7F8FA] px-3.5 py-1.5 border-t border-[#E5E7EB] text-[11px] text-[#6B7280] flex items-center justify-between">
                    <span>
                      {group.allowsCredit 
                        ? t.cartCreditEligibleDays(group.maxCreditDays)
                        : t.cartCashOnlySupplier}
                    </span>
                    <span className="text-gray-500">{t.cartSupplierItemsCount(group.items.length)}</span>
                  </div>

                </div>
                );
              })}

              {/* Payment Methods Section */}
              <div className="border border-[#E5E7EB] rounded-xl p-4 bg-white">
                <h3 className="font-bold text-xs text-[#1F2328] mb-3">{t.cartSelectPaymentTitle}</h3>
                
                <div className="grid grid-cols-2 gap-2 text-xs">
                  
                  {/* Credit */}
                  <button
                    type="button"
                    onClick={() => {
                      setHasManualPaymentSelection(true);
                      setPaymentMethod('credit');
                    }}
                    className={`p-3 rounded-lg border text-right transition flex items-start gap-2 ${
                      paymentMethod === 'credit'
                        ? 'border-[#00A046] bg-emerald-50/40 text-[#00A046] font-bold shadow-xs'
                        : 'border-[#E5E7EB] hover:bg-[#F7F8FA] text-[#1F2328]'
                    }`}
                  >
                    <CalendarClock className="w-4 h-4 text-[#00A046] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">{t.cartPayCreditTitle}</div>
                      <div className="text-[10px] text-[#6B7280] font-normal mt-0.5">{t.cartPayCreditDesc}</div>
                    </div>
                  </button>

                  {/* COD */}
                  <button
                    type="button"
                    onClick={() => {
                      setHasManualPaymentSelection(true);
                      setPaymentMethod('cod');
                    }}
                    className={`p-3 rounded-lg border text-right transition flex items-start gap-2 ${
                      paymentMethod === 'cod'
                        ? 'border-[#00A046] bg-emerald-50/40 text-[#00A046] font-bold shadow-xs'
                        : 'border-[#E5E7EB] hover:bg-[#F7F8FA] text-[#1F2328]'
                    }`}
                  >
                    <Banknote className="w-4 h-4 text-[#00A046] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">{t.cartPayCodTitle}</div>
                      <div className="text-[10px] text-[#6B7280] font-normal mt-0.5">{t.cartPayCodDesc}</div>
                    </div>
                  </button>

                  {/* Wallet */}
                  <button
                    type="button"
                    onClick={() => {
                      setHasManualPaymentSelection(true);
                      setPaymentMethod('wallet');
                    }}
                    className={`p-3 rounded-lg border text-right transition flex items-start gap-2 ${
                      paymentMethod === 'wallet'
                        ? 'border-[#00A046] bg-emerald-50/40 text-[#00A046] font-bold shadow-xs'
                        : 'border-[#E5E7EB] hover:bg-[#F7F8FA] text-[#1F2328]'
                    }`}
                  >
                    <Wallet className="w-4 h-4 text-[#00A046] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">{t.cartPayWalletTitle}</div>
                      <div className="text-[10px] text-[#6B7280] font-normal mt-0.5">{t.cartPayWalletDesc}</div>
                    </div>
                  </button>

                  {/* Online / Cards */}
                  <button
                    type="button"
                    onClick={() => {
                      setHasManualPaymentSelection(true);
                      setPaymentMethod('online');
                    }}
                    className={`p-3 rounded-lg border text-right transition flex items-start gap-2 ${
                      paymentMethod === 'online'
                        ? 'border-[#00A046] bg-emerald-50/40 text-[#00A046] font-bold shadow-xs'
                        : 'border-[#E5E7EB] hover:bg-[#F7F8FA] text-[#1F2328]'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-[#00A046] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">{t.cartPayOnlineTitle}</div>
                      <div className="text-[10px] text-[#6B7280] font-normal mt-0.5">{t.cartPayOnlineDesc}</div>
                    </div>
                  </button>

                </div>

                {/* Delivery Notes */}
                <div className="mt-3">
                  <label className="text-[11px] text-[#6B7280] block mb-1">{t.cartNotesLabel}</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t.cartNotesPlaceholder}
                    className="w-full bg-[#F7F8FA] border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-xs text-[#1F2328] focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-[#00A046]"
                  />
                </div>

              </div>

            </>
          )}
        </div>

        {/* Drawer Footer */}
        {cartItems.length > 0 && (
          <div className="p-4 border-t border-[#E5E7EB] bg-[#F7F8FA] space-y-3 font-brand">
            <div className="flex items-center justify-between text-xs text-[#6B7280]">
              <span>
                {t.cartTotalSplitOrders(supplierGroups.length)}
              </span>
              <span className="text-xl font-black text-[#00A046] font-mono">
                {formatCurrency(totalAmountIQD, currency, language)}
              </span>
            </div>

            {hasUnsupportedSuppliers && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B91C1C]" />
                <span>{t.geoCartZoneBlockedNotice}</span>
              </div>
            )}

            {hasUnmetOrderRules && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B91C1C]" />
                <span>{t.orderRulesCartBlockedNotice}</span>
              </div>
            )}

            {hasMissingCreditAccount && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B91C1C]" />
                <span>
                  {t.cartCheckoutDisabledCredit}
                </span>
              </div>
            )}

            {errorMessage && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B91C1C]" />
                <div>
                  <span className="font-bold">{t.cartCheckoutFailedLabel}</span>
                  <p className="mt-0.5">{errorMessage}</p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleCheckout}
              disabled={isSubmitting || hasUnsupportedSuppliers || hasUnmetOrderRules || hasMissingCreditAccount}
              className="w-full py-3 px-4 rounded-xl bg-[#00A046] text-white font-bold text-sm hover:bg-[#008a3c] disabled:bg-gray-400 disabled:cursor-not-allowed transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <span>{t.cartProcessingBtn}</span>
              ) : (
                <>
                  <span>
                    {t.cartConfirmSubmitBtn(supplierGroups.length)}
                  </span>
                  <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                </>
              )}
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
