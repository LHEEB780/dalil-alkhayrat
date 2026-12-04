import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Layers,
  Package,
  ShieldCheck,
  TrendingUp,
  Truck
} from 'lucide-react';
import { CreditAccountItem, CreditUpgradeRequestItem, Currency, Language, OrderItem } from '../../types/index.ts';
import { formatCurrency } from '../../utils/format.ts';

export type SupplierSubTab =
  | 'overview'
  | 'catalog'
  | 'credit'
  | 'orders'
  | 'vans'
  | 'analytics'
  | 'disputes'
  | 'expiry_offers'
  | 'profile';

interface SupplierOverviewTabProps {
  language: Language;
  currency: Currency;
  incomingOrders: OrderItem[];
  creditAccounts: CreditAccountItem[];
  upgradeRequests: CreditUpgradeRequestItem[];
  fleetData: any[];
  vanLoadRequests: any[];
  shiftReports: any[];
  nearExpiryCount: number;
  onNavigateTab: (tab: SupplierSubTab) => void;
  onSelectCreditAccount: (accountId: string) => void;
}

export const SupplierOverviewTab: React.FC<SupplierOverviewTabProps> = ({
  language,
  currency,
  incomingOrders,
  creditAccounts,
  upgradeRequests,
  fleetData,
  vanLoadRequests,
  shiftReports,
  nearExpiryCount,
  onNavigateTab,
  onSelectCreditAccount
}) => {
  const isAr = language === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  // Live financial & operational aggregations
  const b2bOrdersTotalIQD = incomingOrders.reduce((sum, o) => sum + (o.subtotalIQD || 0), 0);
  const fleetTodaySalesIQD = fleetData.reduce(
    (sum, f) => sum + (f.commissionSummary?.totalAchievedIQD || 0),
    0
  );
  const totalCommercialVolumeIQD = b2bOrdersTotalIQD + fleetTodaySalesIQD;

  const totalUsedCreditIQD = creditAccounts.reduce((sum, c) => sum + (c.currentUsedCreditIQD || 0), 0);
  const totalCreditLimitIQD = creditAccounts.reduce((sum, c) => sum + (c.creditLimitIQD || 0), 0);
  const totalOverdueIQD = creditAccounts.reduce(
    (sum, c) =>
      sum +
      (c.aging?.bucket31_60 || 0) +
      (c.aging?.bucket61_90 || 0) +
      (c.aging?.bucket90Plus || 0),
    0
  );
  const overdueAccounts = creditAccounts.filter(
    (c) => (c.aging?.bucket61_90 || 0) + (c.aging?.bucket90Plus || 0) > 0
  );

  const pendingOrders = incomingOrders.filter((o) => o.status === 'pending');
  const activeDeliveryOrders = incomingOrders.filter(
    (o) => o.status === 'assigned_driver' || o.status === 'out_for_delivery'
  );
  const deliveredOrders = incomingOrders.filter((o) => o.status === 'delivered');

  const activeFleetCount = fleetData.filter((f) => f.driver?.isActiveShift).length;
  const pendingLoadReqs = vanLoadRequests.filter((r) => r.status === 'pending_approval');
  const pendingShiftReports = shiftReports.filter((r) => r.status !== 'settled');
  const pendingUpgradeReviews = upgradeRequests.filter((r) => r.status === 'platform_review');

  const actionQueue: Array<{
    id: string;
    title: string;
    detail: string;
    ctaLabel: string;
    tone: 'critical' | 'warning' | 'primary';
    onAction: () => void;
  }> = [];

  if (pendingOrders.length > 0) {
    actionQueue.push({
      id: 'pending_orders',
      title: isAr
        ? `${pendingOrders.length} طلبية جملة جديدة بانتظار التجهيز`
        : `${pendingOrders.length} incoming wholesale order(s) awaiting dispatch`,
      detail: isAr
        ? 'اعتمد الطلبيات وأسندها إلى السائقين لبدء التوزيع'
        : 'Approve orders and assign drivers for delivery',
      ctaLabel: isAr ? 'مراجعة الطلبيات' : 'Review Orders',
      tone: 'primary',
      onAction: () => onNavigateTab('orders')
    });
  }

  if (pendingLoadReqs.length > 0) {
    actionQueue.push({
      id: 'pending_load_reqs',
      title: isAr
        ? `${pendingLoadReqs.length} طلب تجهيز صباحي لفانات التوزيع`
        : `${pendingLoadReqs.length} pending van restock request(s)`,
      detail: isAr
        ? 'بانتظار اعتماد المستودع لتحميل البضاعة إلى كاشير السائقين'
        : 'Awaiting warehouse approval to sync stock into Van POS',
      ctaLabel: isAr ? 'اعتماد التجهيز' : 'Approve Restock',
      tone: 'warning',
      onAction: () => onNavigateTab('vans')
    });
  }

  if (pendingUpgradeReviews.length > 0) {
    actionQueue.push({
      id: 'pending_credit_reviews',
      title: isAr
        ? `${pendingUpgradeReviews.length} توصية لرفع سقف الائتمان`
        : `${pendingUpgradeReviews.length} credit limit upgrade review(s)`,
      detail: isAr
        ? 'قرارات مؤتمتة من لجنة المنصة بناءً على التزام التجار'
        : 'Platform credit recommendations awaiting decision',
      ctaLabel: isAr ? 'مراجعة السقوف' : 'Review Limits',
      tone: 'warning',
      onAction: () => onNavigateTab('credit')
    });
  }

  if (overdueAccounts.length > 0) {
    actionQueue.push({
      id: 'overdue_accounts',
      title: isAr
        ? `${overdueAccounts.length} حساب متجر بذمم متجاوزة 60 يوماً`
        : `${overdueAccounts.length} store account(s) overdue +60 days`,
      detail: isAr
        ? 'تابع التحصيل أو سجّل سندات القبض في دفتر الأستاذ'
        : 'Follow up collections or record payment receipts',
      ctaLabel: isAr ? 'متابعة التحصيل' : 'Open Ledger',
      tone: 'critical',
      onAction: () => {
        onSelectCreditAccount(overdueAccounts[0].id);
        onNavigateTab('credit');
      }
    });
  }

  if (pendingShiftReports.length > 0) {
    actionQueue.push({
      id: 'shift_reports',
      title: isAr
        ? `${pendingShiftReports.length} تقرير إغلاق وردية بانتظار التسوية`
        : `${pendingShiftReports.length} van shift report(s) pending settlement`,
      detail: isAr
        ? 'مطابقة الكاش الميداني مع عهدة السائق'
        : 'Reconcile field cash custody with driver totals',
      ctaLabel: isAr ? 'تسوية الورديات' : 'Settle Shifts',
      tone: 'warning',
      onAction: () => onNavigateTab('vans')
    });
  }

  if (nearExpiryCount > 0) {
    actionQueue.push({
      id: 'near_expiry',
      title: isAr
        ? `${nearExpiryCount} دفعة قريبة انتهاء الصلاحية في المستودع`
        : `${nearExpiryCount} near-expiry warehouse batch(es)`,
      detail: isAr
        ? 'حوّل الدفعات فوراً إلى عروض تصفيات الجملة لحماية رأس المال'
        : 'Convert batches into wholesale clearance offers',
      ctaLabel: isAr ? 'تحويل للعروض' : 'Manage Clearance',
      tone: 'warning',
      onAction: () => onNavigateTab('expiry_offers')
    });
  }

  const topCreditStores = [...creditAccounts]
    .sort((a, b) => (b.currentUsedCreditIQD || 0) - (a.currentUsedCreditIQD || 0))
    .slice(0, 5);

  const recentOrders = incomingOrders.slice(0, 4);

  return (
    <div className="space-y-5">
      {/* Executive KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#5F7164]">
            <span>{isAr ? 'حجم المبيعات والطلبيات' : 'Total Trade Volume'}</span>
            <TrendingUp className="w-4 h-4 text-[#0B5D32] shrink-0" />
          </div>
          <div className="text-lg sm:text-xl font-black font-mono tabular-nums text-[#142018]">
            {formatCurrency(totalCommercialVolumeIQD, currency, language)}
          </div>
          <div className="text-[11px] text-[#5F7164] tabular-nums flex flex-wrap items-center gap-x-1.5">
            <span>{isAr ? 'جملة:' : 'B2B:'} {formatCurrency(b2bOrdersTotalIQD, currency, language)}</span>
            <span aria-hidden="true">·</span>
            <span>{isAr ? 'فانات:' : 'Vans:'} {formatCurrency(fleetTodaySalesIQD, currency, language)}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#5F7164]">
            <span>{isAr ? 'الذمم الآجلة القائمة' : 'Active Receivables'}</span>
            <CreditCard className="w-4 h-4 text-[#0B5D32] shrink-0" />
          </div>
          <div className="text-lg sm:text-xl font-black font-mono tabular-nums text-[#0B5D32]">
            {formatCurrency(totalUsedCreditIQD, currency, language)}
          </div>
          <div className="text-[11px] tabular-nums flex flex-wrap items-center gap-x-1.5">
            <span className="text-[#5F7164]">
              {isAr ? 'السقوف:' : 'Limits:'} {formatCurrency(totalCreditLimitIQD, currency, language)}
            </span>
            {totalOverdueIQD > 0 && (
              <>
                <span aria-hidden="true" className="text-[#9CA3AF]">·</span>
                <span className="font-bold text-[#B45309]">
                  {isAr ? 'متأخر:' : 'Overdue:'} {formatCurrency(totalOverdueIQD, currency, language)}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#5F7164]">
            <span>{isAr ? 'طلبيات الجملة الواردة' : 'Incoming B2B Orders'}</span>
            <ClipboardList className="w-4 h-4 text-[#0B5D32] shrink-0" />
          </div>
          <div className="text-lg sm:text-xl font-black font-mono tabular-nums text-[#142018]">
            {incomingOrders.length}
          </div>
          <div className="text-[11px] text-[#5F7164] tabular-nums flex flex-wrap items-center gap-x-1.5">
            <span className={pendingOrders.length > 0 ? 'text-[#B45309] font-bold' : ''}>
              {pendingOrders.length} {isAr ? 'بانتظار' : 'pending'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeDeliveryOrders.length} {isAr ? 'توزيع' : 'in transit'}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#0B5D32] font-bold">{deliveredOrders.length} {isAr ? 'مكتملة' : 'done'}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#5F7164]">
            <span>{isAr ? 'الأسطول وتنبيهات المخزون' : 'Fleet & Stock Health'}</span>
            <Truck className="w-4 h-4 text-[#0B5D32] shrink-0" />
          </div>
          <div className="text-lg sm:text-xl font-black font-mono tabular-nums text-[#142018]">
            {activeFleetCount} / {fleetData.length}{' '}
            <span className="text-xs font-bold text-[#5F7164]">{isAr ? 'فان نشط' : 'active'}</span>
          </div>
          <div className="text-[11px] tabular-nums flex flex-wrap items-center gap-x-1.5">
            <span className={pendingLoadReqs.length > 0 ? 'text-[#B45309] font-bold' : 'text-[#5F7164]'}>
              {pendingLoadReqs.length} {isAr ? 'طلب تحميل' : 'load reqs'}
            </span>
            <span aria-hidden="true" className="text-[#9CA3AF]">·</span>
            <span className={nearExpiryCount > 0 ? 'text-[#DC2626] font-bold' : 'text-[#0B5D32]'}>
              {nearExpiryCount} {isAr ? 'قرب انتهاء' : 'near-expiry'}
            </span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Executive Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Operational Action Center (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#EAEFEA] pb-3">
            <div>
              <h2 className="text-sm sm:text-base font-black text-[#142018]">
                {isAr ? 'مركز المتابعة والإجراءات المطلوبة' : 'Operational Action Center'}
              </h2>
              <p className="text-xs text-[#5F7164] mt-0.5">
                {isAr
                  ? 'المهام التشغيلية والمالية التي تحتاج قراراً فورياً من إدارة الشركة'
                  : 'Live financial and dispatch items awaiting management action'}
              </p>
            </div>
            <span className="text-xs font-mono font-black text-[#0B5D32] tabular-nums shrink-0">
              {actionQueue.length} {isAr ? 'بنود' : 'items'}
            </span>
          </div>

          {actionQueue.length === 0 ? (
            <div className="py-8 text-center space-y-2 bg-[#FAFBF6] rounded-xl border border-dashed border-[#DCE5DC]">
              <CheckCircle2 className="w-8 h-8 text-[#0B5D32] mx-auto" />
              <div className="text-xs font-black text-[#142018]">
                {isAr ? 'جميع العمليات التشغيلية والمالية مستقرة الآن' : 'All operations and credit accounts are in order'}
              </div>
              <p className="text-[11px] text-[#5F7164]">
                {isAr ? 'لا توجد طلبيات معلقة أو تنبيهات عاجلة بانتظار المراجعة.' : 'No pending orders, load requests, or urgent alerts.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#EAEFEA]">
              {actionQueue.map((item) => (
                <div
                  key={item.id}
                  className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    {item.tone === 'critical' ? (
                      <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                    ) : item.tone === 'warning' ? (
                      <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                    ) : (
                      <Package className="w-4 h-4 text-[#0B5D32] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-black text-[#142018]">{item.title}</div>
                      <p className="text-[11px] text-[#5F7164] mt-0.5">{item.detail}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={item.onAction}
                    className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#0B5D32] hover:bg-[#084726] text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition"
                  >
                    <span>{item.ctaLabel}</span>
                    <ArrowIcon className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Latest Incoming Orders Snapshot */}
          <div className="pt-3 border-t border-[#EAEFEA] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-black text-[#142018]">
                {isAr ? 'أحدث طلبيات الجملة الواردة' : 'Latest Wholesale Orders'}
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('orders')}
                className="text-xs font-black text-[#0B5D32] hover:underline cursor-pointer whitespace-nowrap"
              >
                {isAr ? 'عرض الكل' : 'View All'}
              </button>
            </div>

            {recentOrders.length === 0 ? (
              <p className="text-xs text-[#5F7164] py-3">
                {isAr ? 'لا توجد طلبيات مسجلة حتى الآن.' : 'No orders recorded yet.'}
              </p>
            ) : (
              <div className="divide-y divide-[#EAEFEA] text-xs">
                {recentOrders.map((ord) => (
                  <div key={ord.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-[#142018] truncate flex items-center gap-1.5">
                        <span>{ord.storeName}</span>
                        <span className="text-[#9CA3AF]" aria-hidden="true">·</span>
                        <span className="font-mono text-[11px] text-[#5F7164]">{ord.id}</span>
                      </div>
                      <div className="text-[11px] text-[#5F7164] mt-0.5 flex items-center gap-1.5 tabular-nums">
                        <span>{ord.items.length} {isAr ? 'أصناف' : 'items'}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {ord.paymentMethod === 'credit'
                            ? isAr ? 'آجل' : 'Credit'
                            : isAr ? 'نقدي' : 'Cash'}
                        </span>
                      </div>
                    </div>
                    <div className="text-end shrink-0 tabular-nums">
                      <div className="font-mono font-black text-[#0B5D32]">
                        {formatCurrency(ord.subtotalIQD, currency, language)}
                      </div>
                      <div className="text-[10.5px] font-bold text-[#5F7164]">
                        {ord.status === 'pending'
                          ? isAr ? 'بانتظار الاعتماد' : 'Pending'
                          : ord.status === 'assigned_driver'
                          ? isAr ? 'مع السائق' : 'Assigned'
                          : ord.status === 'out_for_delivery'
                          ? isAr ? 'قيد التوصيل' : 'In Transit'
                          : isAr ? 'تم التسليم' : 'Delivered'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Partner Retailers & Credit Exposure (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2 border-b border-[#EAEFEA] pb-3">
              <div>
                <h2 className="text-sm sm:text-base font-black text-[#142018]">
                  {isAr ? 'كبار التجار والحسابات الآجلة' : 'Top Partner Stores'}
                </h2>
                <p className="text-[11px] text-[#5F7164] mt-0.5">
                  {isAr ? 'انقر على أي متجر لفتح كشف الحساب ودفتر الأستاذ' : 'Select any store to open its financial ledger'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('credit')}
                className="text-xs font-black text-[#0B5D32] hover:underline cursor-pointer whitespace-nowrap"
              >
                {isAr ? 'الائتمان' : 'All'}
              </button>
            </div>

            {topCreditStores.length === 0 ? (
              <p className="text-xs text-[#5F7164] py-4 text-center">
                {isAr ? 'لا توجد حسابات ائتمانية مرتبطة حالياً.' : 'No credit accounts linked yet.'}
              </p>
            ) : (
              <div className="space-y-3">
                {topCreditStores.map((acc) => {
                  const pct =
                    acc.creditLimitIQD > 0
                      ? Math.min(100, Math.round((acc.currentUsedCreditIQD / acc.creditLimitIQD) * 100))
                      : 0;
                  const overdue =
                    (acc.aging?.bucket61_90 || 0) + (acc.aging?.bucket90Plus || 0);
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        onSelectCreditAccount(acc.id);
                        onNavigateTab('credit');
                      }}
                      className="w-full text-start p-3 rounded-xl border border-[#DCE5DC] bg-[#FAFBF6] hover:bg-white hover:border-[#0B5D32] transition cursor-pointer space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-black text-[#142018] truncate">{acc.storeName}</span>
                        <span className="font-mono font-black text-[#0B5D32] tabular-nums shrink-0">
                          {formatCurrency(acc.currentUsedCreditIQD, currency, language)}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#DCE5DC] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            overdue > 0 || pct >= 90 ? 'bg-[#D97706]' : 'bg-[#0B5D32]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10.5px] text-[#5F7164] tabular-nums">
                        <span>
                          {isAr ? `الاستخدام: ${pct}%` : `Utilization: ${pct}%`} ·{' '}
                          {isAr ? `السقف: ${formatCurrency(acc.creditLimitIQD, currency, language)}` : `Limit: ${formatCurrency(acc.creditLimitIQD, currency, language)}`}
                        </span>
                        {overdue > 0 && (
                          <span className="font-bold text-[#DC2626]">
                            {isAr ? 'متأخر' : 'Overdue'}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Corporate Shortcuts */}
          <div className="bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-black text-[#142018]">
              <ShieldCheck className="w-4 h-4 text-[#0B5D32]" />
              <span>{isAr ? 'وصول سريع لأدوات الإدارة' : 'Quick Management Access'}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => onNavigateTab('catalog')}
                className="min-h-[40px] px-3 py-2 rounded-xl border border-[#DCE5DC] bg-[#F4F4EA] hover:bg-[#EBF4EE] text-[#142018] font-black flex items-center justify-center gap-1.5 cursor-pointer transition whitespace-nowrap"
              >
                <Layers className="w-3.5 h-3.5 text-[#0B5D32] shrink-0" />
                <span>{isAr ? 'الكتالوج والأسعار' : 'Catalog & Pricing'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('analytics')}
                className="min-h-[40px] px-3 py-2 rounded-xl border border-[#DCE5DC] bg-[#F4F4EA] hover:bg-[#EBF4EE] text-[#142018] font-black flex items-center justify-center gap-1.5 cursor-pointer transition whitespace-nowrap"
              >
                <BarChart3 className="w-3.5 h-3.5 text-[#0B5D32] shrink-0" />
                <span>{isAr ? 'التحليلات والتقارير' : 'Analytics'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('vans')}
                className="min-h-[40px] px-3 py-2 rounded-xl border border-[#DCE5DC] bg-[#F4F4EA] hover:bg-[#EBF4EE] text-[#142018] font-black flex items-center justify-center gap-1.5 cursor-pointer transition whitespace-nowrap"
              >
                <Truck className="w-3.5 h-3.5 text-[#0B5D32] shrink-0" />
                <span>{isAr ? 'إدارة الفانات' : 'Manage Vans'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('profile')}
                className="min-h-[40px] px-3 py-2 rounded-xl border border-[#DCE5DC] bg-[#F4F4EA] hover:bg-[#EBF4EE] text-[#142018] font-black flex items-center justify-center gap-1.5 cursor-pointer transition whitespace-nowrap"
              >
                <Building2 className="w-3.5 h-3.5 text-[#0B5D32] shrink-0" />
                <span>{isAr ? 'الشركة والفريق' : 'Company & Team'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
