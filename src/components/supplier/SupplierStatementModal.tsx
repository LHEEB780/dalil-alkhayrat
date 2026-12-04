import React from 'react';
import { Building2, Download, FileText, Printer, X } from 'lucide-react';
import { CreditAccountItem, Currency, Language, LedgerEntryItem } from '../../types/index.ts';
import { formatCurrency } from '../../utils/format.ts';
import { SupplierCompanyProfileData } from './SupplierProfileTab.tsx';

interface SupplierStatementModalProps {
  account: CreditAccountItem;
  ledgerEntries: LedgerEntryItem[];
  supplierProfile: SupplierCompanyProfileData | null;
  language: Language;
  currency: Currency;
  onClose: () => void;
}

export const SupplierStatementModal: React.FC<SupplierStatementModalProps> = ({
  account,
  ledgerEntries,
  supplierProfile,
  language,
  currency,
  onClose
}) => {
  const isAr = language === 'ar';

  const handleExportCsv = () => {
    const header = [
      'Entry Date',
      'Reference Type',
      'Reference ID',
      'Description',
      'Debit IQD',
      'Credit IQD',
      'Running Balance IQD',
      'Reversed'
    ];
    const rows = ledgerEntries.map((e) => [
      e.entryDate,
      e.referenceType,
      e.referenceId,
      e.descriptionAr,
      e.debitIQD,
      e.creditIQD,
      e.runningBalanceIQD,
      e.isReversed ? 'YES' : 'NO'
    ]);
    const csvLines = [header, ...rows]
      .map((cols) => cols.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob(['\uFEFF' + csvLines], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `statement_${account.storeId}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      data-testid="supplier-statement-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-5 overflow-y-auto print:static print:bg-white print:p-0"
    >
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-[#DCE5DC] overflow-hidden my-auto print:shadow-none print:border-0">
        {/* Header */}
        <div className="bg-[#142018] text-white px-5 py-4 flex items-center justify-between gap-3 print:bg-white print:text-[#142018] print:border-b-2 print:border-[#142018]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#0B5D32] border border-[#FFE600]/35 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-[#FFE600]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black truncate">
                {isAr ? `كشف حساب مالي رسمي — ${account.storeName}` : `Official Account Statement — ${account.storeName}`}
              </h3>
              <div className="text-[11px] text-[#CBE0D0] font-mono tabular-nums print:text-[#5F7164]">
                {supplierProfile?.companyName || ''} · {new Date().toLocaleDateString(isAr ? 'ar-IQ' : 'en-US')}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 print:hidden">
            <button
              type="button"
              onClick={handleExportCsv}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isAr ? 'تصدير CSV' : 'Export CSV'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#0B5D32] hover:bg-[#0d6e3b] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isAr ? 'طباعة الكشف' : 'Print Statement'}</span>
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
          {/* Corporate & Credit Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-[#DCE5DC] bg-[#FAFBF6] p-3.5 space-y-1">
              <div className="text-[10.5px] font-black text-[#0B5D32] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                <span>{isAr ? 'الشركة المصدِرة للكشف' : 'Issuing Supplier'}</span>
              </div>
              <div className="font-black text-[#142018]">{supplierProfile?.companyName || account.supplierName}</div>
              <div className="text-[#5F7164] font-mono text-[11px]">
                {supplierProfile?.kyc?.licenseNo ? `${isAr ? 'السجل:' : 'CR:'} ${supplierProfile.kyc.licenseNo}` : ''}
                {supplierProfile?.kyc?.taxId ? ` · ${isAr ? 'الضريبي:' : 'Tax:'} ${supplierProfile.kyc.taxId}` : ''}
              </div>
            </div>

            <div className="rounded-xl border border-[#DCE5DC] bg-[#FAFBF6] p-3.5 grid grid-cols-2 gap-2 tabular-nums">
              <div>
                <span className="text-[10.5px] text-[#5F7164] block">{isAr ? 'سقف الائتمان' : 'Credit Limit'}</span>
                <strong className="font-mono text-[#142018]">{formatCurrency(account.creditLimitIQD, currency, language)}</strong>
              </div>
              <div>
                <span className="text-[10.5px] text-[#5F7164] block">{isAr ? 'الرصيد المستحق' : 'Balance Due'}</span>
                <strong className="font-mono text-[#0B5D32]">{formatCurrency(account.currentUsedCreditIQD, currency, language)}</strong>
              </div>
              <div>
                <span className="text-[10.5px] text-[#5F7164] block">{isAr ? 'المتاح المتبقي' : 'Available'}</span>
                <strong className="font-mono text-[#142018]">{formatCurrency(account.availableCreditIQD, currency, language)}</strong>
              </div>
              <div>
                <span className="text-[10.5px] text-[#5F7164] block">{isAr ? 'فترة السداد' : 'Payment Term'}</span>
                <strong className="font-mono text-[#142018]">{account.paymentTermDays} {isAr ? 'يوم' : 'days'}</strong>
              </div>
            </div>
          </div>

          {/* Aging Snapshot */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs tabular-nums">
            <div className="rounded-xl border border-[#DCE5DC] p-2.5">
              <span className="text-[10.5px] text-[#5F7164] block">{isAr ? '0 - 30 يوماً' : '0 - 30 Days'}</span>
              <strong className="font-mono text-[#0B5D32]">{formatCurrency(account.aging.bucket0_30, currency, language)}</strong>
            </div>
            <div className="rounded-xl border border-[#DCE5DC] p-2.5">
              <span className="text-[10.5px] text-[#5F7164] block">{isAr ? '31 - 60 يوماً' : '31 - 60 Days'}</span>
              <strong className="font-mono text-amber-700">{formatCurrency(account.aging.bucket31_60, currency, language)}</strong>
            </div>
            <div className="rounded-xl border border-[#DCE5DC] p-2.5">
              <span className="text-[10.5px] text-[#5F7164] block">{isAr ? '61 - 90 يوماً' : '61 - 90 Days'}</span>
              <strong className="font-mono text-orange-700">{formatCurrency(account.aging.bucket61_90, currency, language)}</strong>
            </div>
            <div className="rounded-xl border border-[#DCE5DC] p-2.5">
              <span className="text-[10.5px] text-[#5F7164] block">{isAr ? '+90 يوماً (حرج)' : '90+ Days'}</span>
              <strong className="font-mono text-red-700">{formatCurrency(account.aging.bucket90Plus, currency, language)}</strong>
            </div>
          </div>

          {/* Chronological Ledger Table */}
          <div className="border border-[#DCE5DC] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead className="bg-[#FAFBF6] border-b border-[#DCE5DC] text-[#5F7164] font-black">
                  <tr>
                    <th className="py-2.5 px-3 text-start">{isAr ? 'التاريخ' : 'Date'}</th>
                    <th className="py-2.5 px-3 text-start">{isAr ? 'المرجع' : 'Reference'}</th>
                    <th className="py-2.5 px-3 text-start">{isAr ? 'البيان المحاسبي' : 'Description'}</th>
                    <th className="py-2.5 px-3 text-end">{isAr ? 'مدين (+)' : 'Debit (+)'}</th>
                    <th className="py-2.5 px-3 text-end">{isAr ? 'دائن (-)' : 'Credit (-)'}</th>
                    <th className="py-2.5 px-3 text-end">{isAr ? 'الرصيد التراكمي' : 'Balance'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEFEA] tabular-nums">
                  {ledgerEntries.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[#5F7164]">
                        {isAr ? 'لا توجد قيود محاسبية مسجلة لهذا الحساب حتى الآن.' : 'No ledger entries recorded yet.'}
                      </td>
                    </tr>
                  ) : (
                    ledgerEntries.map((entry) => (
                      <tr key={entry.id} className={entry.isReversed ? 'opacity-60 bg-gray-50' : ''}>
                        <td className="py-2.5 px-3 font-mono whitespace-nowrap">{entry.entryDate}</td>
                        <td className="py-2.5 px-3 font-mono text-[11px]">{entry.referenceId}</td>
                        <td className="py-2.5 px-3 text-[#142018]">{entry.descriptionAr}</td>
                        <td className="py-2.5 px-3 text-end font-mono text-[#142018]">
                          {entry.debitIQD > 0 ? formatCurrency(entry.debitIQD, currency, language) : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono text-[#0B5D32] font-bold">
                          {entry.creditIQD > 0 ? formatCurrency(entry.creditIQD, currency, language) : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono font-black text-[#142018]">
                          {formatCurrency(entry.runningBalanceIQD, currency, language)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
