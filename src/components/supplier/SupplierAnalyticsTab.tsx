import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  CreditCard,
  Download,
  RefreshCw,
  Star,
  TrendingUp,
  Users
} from 'lucide-react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Currency, Language } from '../../types/index.ts';
import { formatCurrency } from '../../utils/format.ts';

interface SupplierAnalyticsPayload {
  summary: {
    totalOrders: number;
    deliveredOrders: number;
    pendingOrders: number;
    cancelledOrders: number;
    fulfillmentRatePercent: number;
    b2bOrdersRevenueIQD: number;
    vanSalesRevenueIQD: number;
    totalGrossRevenueIQD: number;
    collectedReceiptsIQD: number;
    totalReceivablesIQD: number;
    totalCreditLimitIQD: number;
    overdueReceivablesIQD: number;
    activeCatalogSkus: number;
    totalCatalogSkus: number;
    lowStockSkus: number;
    openDisputesCount: number;
    averageRating: number;
    reviewsCount: number;
  };
  paymentMix: {
    credit: { count: number; totalIQD: number };
    wallet: { count: number; totalIQD: number };
    cod: { count: number; totalIQD: number };
  };
  agingBreakdown: {
    bucket0_30: number;
    bucket31_60: number;
    bucket61_90: number;
    bucket90Plus: number;
  };
  topProducts: Array<{
    barcode: string;
    productName: string;
    unitsSold: number;
    revenueIQD: number;
  }>;
  topStores: Array<{
    storeId: string;
    storeName: string;
    ordersCount: number;
    totalVolumeIQD: number;
    usedCreditIQD: number;
    creditLimitIQD: number;
    isBlocked: boolean;
  }>;
  reviewSummary: {
    averageRating: number;
    reviewsCount: number;
    serviceAvg: number;
    qualityAvg: number;
  };
}

interface SupplierAnalyticsTabProps {
  supplierId: string;
  companyName: string;
  language: Language;
  currency: Currency;
}

export const SupplierAnalyticsTab: React.FC<SupplierAnalyticsTabProps> = ({
  supplierId,
  companyName,
  language,
  currency
}) => {
  const isAr = language === 'ar';
  const [data, setData] = useState<SupplierAnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAnalytics = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/suppliers/${encodeURIComponent(supplierId)}/analytics`);
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || (isAr ? 'تعذر تحميل التحليلات' : 'Failed to load analytics'));
      }
      setData(json.data);
    } catch (err: any) {
      setErrorMsg(err?.message || (isAr ? 'خطأ في الاتصال' : 'Network error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [supplierId]);

  const handleExportCsv = () => {
    if (!data) return;
    const rows = [
      ['Metric', 'Value'],
      ['Company', companyName],
      ['Total Gross Revenue (IQD)', String(data.summary.totalGrossRevenueIQD)],
      ['B2B Wholesale Orders (IQD)', String(data.summary.b2bOrdersRevenueIQD)],
      ['Direct Van Sales (IQD)', String(data.summary.vanSalesRevenueIQD)],
      ['Collected Receipts (IQD)', String(data.summary.collectedReceiptsIQD)],
      ['Active Receivables (IQD)', String(data.summary.totalReceivablesIQD)],
      ['Overdue Receivables (IQD)', String(data.summary.overdueReceivablesIQD)],
      ['Fulfillment Rate (%)', String(data.summary.fulfillmentRatePercent)],
      ['Average Rating', String(data.summary.averageRating)],
      [],
      ['Top Products', 'Barcode', 'Units Sold', 'Revenue (IQD)'],
      ...data.topProducts.map((p) => [p.productName, p.barcode, String(p.unitsSold), String(p.revenueIQD)]),
      [],
      ['Top Stores', 'Orders', 'Trade Volume (IQD)', 'Used Credit (IQD)'],
      ...data.topStores.map((s) => [
        s.storeName,
        String(s.ordersCount),
        String(s.totalVolumeIQD),
        String(s.usedCreditIQD)
      ])
    ];

    const csvContent =
      '\uFEFF' +
      rows
        .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `supplier-analytics-${supplierId}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading && !data) {
    return (
      <div className="bg-white rounded-2xl border border-[#DCE5DC] p-10 text-center text-xs text-[#5F7164]">
        {isAr ? 'جارٍ احتساب المؤشرات والتقارير المالية...' : 'Calculating commercial analytics...'}
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-6 text-center text-xs text-red-700">
        {errorMsg || (isAr ? 'لا تتوفر بيانات تحليلية حالياً' : 'No analytics available')}
      </div>
    );
  }

  const agingChartData = [
    { name: isAr ? '0-30 يوم' : '0-30d', amount: data.agingBreakdown.bucket0_30, color: '#0B5D32' },
    { name: isAr ? '31-60 يوم' : '31-60d', amount: data.agingBreakdown.bucket31_60, color: '#D97706' },
    { name: isAr ? '61-90 يوم' : '61-90d', amount: data.agingBreakdown.bucket61_90, color: '#EA580C' },
    { name: isAr ? '+90 يوم' : '90+d', amount: data.agingBreakdown.bucket90Plus, color: '#DC2626' }
  ];

  const totalMixIQD =
    data.paymentMix.credit.totalIQD + data.paymentMix.wallet.totalIQD + data.paymentMix.cod.totalIQD;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-black text-[#142018] flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#0B5D32]" />
            <span>{isAr ? 'التقارير والتحليلات التجارية التنفيذية' : 'Executive Commercial Analytics'}</span>
          </h2>
          <p className="text-xs text-[#5F7164] mt-0.5">
            {isAr
              ? 'ملخص أداء المبيعات، التحصيل، أعمار الذمم، وأكثر الأصناف والمتاجر طلباً'
              : 'Live breakdown of wholesale revenue, collections, aging buckets, and top partners'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={loadAnalytics}
            className="min-h-[38px] px-3 py-2 rounded-xl bg-[#F4F4EA] hover:bg-[#EBF4EE] border border-[#DCE5DC] text-xs font-bold text-[#142018] flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isAr ? 'تحديث' : 'Refresh'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#0B5D32] hover:bg-[#084726] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isAr ? 'تصدير التقرير (CSV)' : 'Export CSV'}</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#5F7164]">
            <span>{isAr ? 'إجمالي الإيراد التجاري' : 'Gross Commercial Revenue'}</span>
            <TrendingUp className="w-4 h-4 text-[#0B5D32]" />
          </div>
          <div className="text-lg sm:text-xl font-black font-mono tabular-nums text-[#142018]">
            {formatCurrency(data.summary.totalGrossRevenueIQD, currency, language)}
          </div>
          <div className="text-[11px] text-[#5F7164] tabular-nums">
            {isAr ? 'سندات محصّلة:' : 'Collected:'}{' '}
            <strong className="text-[#0B5D32]">{formatCurrency(data.summary.collectedReceiptsIQD, currency, language)}</strong>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#5F7164]">
            <span>{isAr ? 'نسبة إتمام التسليم (SLA)' : 'Order Fulfillment Rate'}</span>
            <CheckCircle2 className="w-4 h-4 text-[#0B5D32]" />
          </div>
          <div className="text-lg sm:text-xl font-black font-mono tabular-nums text-[#0B5D32]">
            {data.summary.fulfillmentRatePercent}%
          </div>
          <div className="text-[11px] text-[#5F7164] tabular-nums">
            {data.summary.deliveredOrders} / {data.summary.totalOrders}{' '}
            {isAr ? 'طلبية' : 'orders'} · {data.summary.openDisputesCount} {isAr ? 'نزاع مفتوح' : 'disputes'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#5F7164]">
            <span>{isAr ? 'محفظة الذمم الآجلة' : 'Receivables Portfolio'}</span>
            <CreditCard className="w-4 h-4 text-[#0B5D32]" />
          </div>
          <div className="text-lg sm:text-xl font-black font-mono tabular-nums text-[#142018]">
            {formatCurrency(data.summary.totalReceivablesIQD, currency, language)}
          </div>
          <div className="text-[11px] text-amber-700 font-bold tabular-nums">
            {isAr ? 'متجاوز 30 يوماً:' : 'Overdue +30d:'}{' '}
            {formatCurrency(data.summary.overdueReceivablesIQD, currency, language)}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#5F7164]">
            <span>{isAr ? 'تقييم التجار المعتمد' : 'Verified Store Rating'}</span>
            <Star className="w-4 h-4 text-[#D97706]" />
          </div>
          <div className="text-lg sm:text-xl font-black font-mono tabular-nums text-[#142018]">
            {data.summary.averageRating.toFixed(1)} <span className="text-xs font-bold text-[#5F7164]">/ 5.0</span>
          </div>
          <div className="text-[11px] text-[#5F7164] tabular-nums">
            {isAr
              ? `التوصيل ${data.reviewSummary.serviceAvg || 4.8} · الجودة ${data.reviewSummary.qualityAvg || 4.9}`
              : `Service ${data.reviewSummary.serviceAvg || 4.8} · Quality ${data.reviewSummary.qualityAvg || 4.9}`}
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Credit Aging Distribution Chart (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-[#EAEFEA] pb-2.5">
            <h3 className="text-xs sm:text-sm font-black text-[#142018]">
              {isAr ? 'توزيع أعمار الديون عبر جميع المتاجر' : 'Receivables Aging Distribution'}
            </h3>
            <span className="text-[11px] font-mono text-[#5F7164] tabular-nums">
              {isAr ? 'بالدينار العراقي' : 'IQD'}
            </span>
          </div>

          <div className="h-56 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={agingChartData} margin={{ top: 10, right: 12, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#3D5244', fontWeight: 700 }} />
                <YAxis
                  tick={{ fontSize: 10, fill: '#5F7164' }}
                  tickFormatter={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : `${Math.round(v / 1000)}k`)}
                />
                <Tooltip
                  formatter={(value: any) => [formatCurrency(Number(value) || 0, currency, language), isAr ? 'المبلغ' : 'Amount']}
                  contentStyle={{ borderRadius: '12px', borderColor: '#DCE5DC', fontSize: '12px' }}
                />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                  {agingChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Mix Breakdown (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-4">
          <div className="border-b border-[#EAEFEA] pb-2.5">
            <h3 className="text-xs sm:text-sm font-black text-[#142018]">
              {isAr ? 'توزيع قنوات الدفع للطلبيات' : 'Order Payment Method Mix'}
            </h3>
          </div>

          <div className="space-y-3.5 text-xs">
            {[
              {
                key: 'credit',
                label: isAr ? 'دفع آجل (الخطوط الائتمانية)' : 'Credit Lines',
                item: data.paymentMix.credit,
                barColor: 'bg-[#0B5D32]'
              },
              {
                key: 'wallet',
                label: isAr ? 'محفظة المتاجر' : 'Store Wallets',
                item: data.paymentMix.wallet,
                barColor: 'bg-[#142018]'
              },
              {
                key: 'cod',
                label: isAr ? 'نقدي عند الاستلام' : 'Cash on Delivery',
                item: data.paymentMix.cod,
                barColor: 'bg-[#D97706]'
              }
            ].map((row) => {
              const pct = totalMixIQD > 0 ? Math.round((row.item.totalIQD / totalMixIQD) * 100) : 0;
              return (
                <div key={row.key} className="space-y-1.5 tabular-nums">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-[#142018]">{row.label}</span>
                    <span className="font-mono text-[#0B5D32]">
                      {formatCurrency(row.item.totalIQD, currency, language)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#F4F4EA] overflow-hidden">
                    <div className={`h-full rounded-full ${row.barColor}`} style={{ width: `${pct}%` }} />
                  </div>
                  <div className="text-[10.5px] text-[#5F7164]">
                    {row.item.count} {isAr ? 'طلبية' : 'orders'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top SKUs & Top Partner Stores */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top Products */}
        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-3">
          <h3 className="text-xs sm:text-sm font-black text-[#142018] border-b border-[#EAEFEA] pb-2.5">
            {isAr ? 'أكثر الأصناف مبيعاً وإيراداً' : 'Top Performing Wholesale SKUs'}
          </h3>
          {data.topProducts.length === 0 ? (
            <p className="text-xs text-[#5F7164] py-4 text-center">
              {isAr ? 'لا توجد حركات بيع مسجلة بعد' : 'No product sales recorded yet'}
            </p>
          ) : (
            <div className="divide-y divide-[#EAEFEA] text-xs">
              {data.topProducts.map((p, idx) => (
                <div key={p.barcode} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-md bg-[#F4F4EA] border border-[#DCE5DC] font-mono font-black text-[11px] text-[#142018] flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-[#142018] truncate">{p.productName}</div>
                      <div className="text-[10.5px] font-mono text-[#5F7164] tabular-nums">
                        {p.barcode} · {p.unitsSold} {isAr ? 'وحدة مباعة' : 'units'}
                      </div>
                    </div>
                  </div>
                  <div className="font-mono font-black text-[#0B5D32] tabular-nums shrink-0">
                    {formatCurrency(p.revenueIQD, currency, language)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Partner Stores */}
        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-3">
          <h3 className="text-xs sm:text-sm font-black text-[#142018] border-b border-[#EAEFEA] pb-2.5 flex items-center gap-2">
            <Users className="w-4 h-4 text-[#0B5D32]" />
            <span>{isAr ? 'أبرز المتاجر والعملاء التجاريين' : 'Top Retail Accounts'}</span>
          </h3>
          {data.topStores.length === 0 ? (
            <p className="text-xs text-[#5F7164] py-4 text-center">
              {isAr ? 'لا توجد حسابات متاجر مسجلة بعد' : 'No store accounts yet'}
            </p>
          ) : (
            <div className="divide-y divide-[#EAEFEA] text-xs">
              {data.topStores.map((st) => (
                <div key={st.storeId} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-black text-[#142018] truncate">{st.storeName}</div>
                    <div className="text-[10.5px] text-[#5F7164] tabular-nums">
                      {st.ordersCount} {isAr ? 'طلبيات' : 'orders'} ·{' '}
                      {isAr ? 'آجل مستخدم:' : 'Credit Used:'} {formatCurrency(st.usedCreditIQD, currency, language)}
                    </div>
                  </div>
                  <div className="text-end shrink-0 tabular-nums">
                    <div className="font-mono font-black text-[#142018]">
                      {formatCurrency(st.totalVolumeIQD, currency, language)}
                    </div>
                    {st.isBlocked && (
                      <span className="text-[10px] font-bold text-red-700">
                        {isAr ? 'موقوف' : 'Blocked'}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
