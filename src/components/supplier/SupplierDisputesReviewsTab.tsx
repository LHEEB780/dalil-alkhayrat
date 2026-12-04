import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  Send,
  ShieldCheck,
  Star
} from 'lucide-react';
import { Currency, Language } from '../../types/index.ts';
import { formatCurrency } from '../../utils/format.ts';

interface SupplierDisputeRecord {
  id: string;
  subOrderId: string;
  openedBy: 'store' | 'supplier' | 'admin';
  reasonCode: string;
  description: string;
  claimedAmountIQD?: number;
  status: 'open' | 'under_review' | 'resolved' | 'rejected';
  createdAt: string;
  resolvedAt?: string;
  resolution?: {
    type: string;
    amountIQD?: number;
    note?: string;
  };
  notes: Array<{ id: string; at: string; author: string; text: string }>;
  subOrder?: {
    id: string;
    storeName: string;
    subtotalIQD: number;
    paymentMethod: string;
  } | null;
}

interface SupplierReviewRecord {
  id: string;
  storeName: string;
  rating: number;
  serviceRating: number;
  qualityRating: number;
  comment: string;
  isVerifiedOrder: boolean;
  createdAt: string;
  supplierReply?: string;
  supplierRepliedAt?: string;
  supplierRepliedBy?: string;
}

interface SupplierDisputesReviewsTabProps {
  supplierId: string;
  actorName?: string;
  language: Language;
  currency: Currency;
}

export const SupplierDisputesReviewsTab: React.FC<SupplierDisputesReviewsTabProps> = ({
  supplierId,
  actorName,
  language,
  currency
}) => {
  const isAr = language === 'ar';

  const [disputes, setDisputes] = useState<SupplierDisputeRecord[]>([]);
  const [reviews, setReviews] = useState<SupplierReviewRecord[]>([]);
  const [averageRating, setAverageRating] = useState<number>(5.0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'closed'>('all');

  const [disputeReplyText, setDisputeReplyText] = useState<Record<string, string>>({});
  const [reviewReplyText, setReviewReplyText] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/suppliers/${encodeURIComponent(supplierId)}/disputes-reviews`);
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || (isAr ? 'تعذر تحميل النزاعات والتقييمات' : 'Failed to load data'));
      }
      setDisputes(json.data.disputes || []);
      setReviews(json.data.reviews || []);
      setAverageRating(json.data.reviewSummary?.averageRating ?? 5.0);
    } catch (err: any) {
      setErrorMsg(err?.message || (isAr ? 'خطأ في الاتصال' : 'Network error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [supplierId]);

  const handleRespondDispute = async (disputeId: string) => {
    const message = (disputeReplyText[disputeId] || '').trim();
    if (message.length < 5) {
      setErrorMsg(isAr ? 'يرجى كتابة رد واضح لا يقل عن 5 أحرف' : 'Reply must be at least 5 characters');
      return;
    }
    setSubmittingId(disputeId);
    setErrorMsg(null);
    setFeedbackMsg(null);
    try {
      const res = await fetch(
        `/api/suppliers/${encodeURIComponent(supplierId)}/disputes/${encodeURIComponent(disputeId)}/respond`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message, actorName })
        }
      );
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || (isAr ? 'تعذر إرسال الرد' : 'Failed to respond'));
      }
      setDisputeReplyText((prev) => ({ ...prev, [disputeId]: '' }));
      setFeedbackMsg(json.message || (isAr ? 'تم إرسال الرد بنجاح' : 'Response submitted'));
      await loadData();
    } catch (err: any) {
      setErrorMsg(err?.message || (isAr ? 'فشل إرسال الرد' : 'Submit failed'));
    } finally {
      setSubmittingId(null);
    }
  };

  const handleReplyReview = async (reviewId: string) => {
    const replyText = (reviewReplyText[reviewId] || '').trim();
    if (replyText.length < 3) {
      setErrorMsg(isAr ? 'يرجى كتابة رد لا يقل عن 3 أحرف' : 'Reply must be at least 3 characters');
      return;
    }
    setSubmittingId(reviewId);
    setErrorMsg(null);
    setFeedbackMsg(null);
    try {
      const res = await fetch(
        `/api/suppliers/${encodeURIComponent(supplierId)}/reviews/${encodeURIComponent(reviewId)}/reply`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ replyText, actorName })
        }
      );
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || (isAr ? 'تعذر نشر الرد' : 'Failed to publish reply'));
      }
      setReviewReplyText((prev) => ({ ...prev, [reviewId]: '' }));
      setFeedbackMsg(json.message || (isAr ? 'تم نشر الرد الرسمي' : 'Reply published'));
      await loadData();
    } catch (err: any) {
      setErrorMsg(err?.message || (isAr ? 'فشل نشر الرد' : 'Publish failed'));
    } finally {
      setSubmittingId(null);
    }
  };

  const activeDisputesCount = disputes.filter((d) => d.status === 'open' || d.status === 'under_review').length;
  const resolvedDisputesCount = disputes.filter((d) => d.status === 'resolved' || d.status === 'rejected').length;

  const filteredDisputes = disputes.filter((d) => {
    if (statusFilter === 'active') return d.status === 'open' || d.status === 'under_review';
    if (statusFilter === 'closed') return d.status === 'resolved' || d.status === 'rejected';
    return true;
  });

  const getDisputeStatusLabel = (st: string) => {
    if (st === 'open') return isAr ? 'مفتوح - بانتظار الرد' : 'Open';
    if (st === 'under_review') return isAr ? 'قيد المراجعة المشتركة' : 'Under Review';
    if (st === 'resolved') return isAr ? 'تمت التسوية' : 'Resolved';
    return isAr ? 'مرفوض' : 'Rejected';
  };

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4">
          <div className="text-xs font-bold text-[#5F7164]">{isAr ? 'نزاعات نشطة' : 'Active Disputes'}</div>
          <div className={`text-xl font-black font-mono tabular-nums mt-1 ${activeDisputesCount > 0 ? 'text-amber-700' : 'text-[#0B5D32]'}`}>
            {activeDisputesCount}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4">
          <div className="text-xs font-bold text-[#5F7164]">{isAr ? 'نزاعات مُسوّاة' : 'Resolved Cases'}</div>
          <div className="text-xl font-black font-mono tabular-nums text-[#142018] mt-1">{resolvedDisputesCount}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4">
          <div className="text-xs font-bold text-[#5F7164]">{isAr ? 'التقييم الموثّق' : 'Verified Rating'}</div>
          <div className="text-xl font-black font-mono tabular-nums text-[#0B5D32] mt-1 flex items-center gap-1.5">
            <span>{averageRating.toFixed(1)}</span>
            <Star className="w-4 h-4 text-[#FFE600] fill-[#FFE600]" />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4">
          <div className="text-xs font-bold text-[#5F7164]">{isAr ? 'تقييمات الشركاء' : 'Partner Reviews'}</div>
          <div className="text-xl font-black font-mono tabular-nums text-[#142018] mt-1">{reviews.length}</div>
        </div>
      </div>

      {feedbackMsg && (
        <div className="p-3 rounded-xl bg-[#EFF7F1] border border-[#CBE0D0] text-[#0B5D32] text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Disputes Resolution Column (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-[#EAEFEA] pb-3">
            <div>
              <h2 className="text-sm sm:text-base font-black text-[#142018]">
                {isAr ? 'مركز النزاعات وملاحظات الاستلام' : 'Disputes & Delivery Claims'}
              </h2>
              <p className="text-xs text-[#5F7164] mt-0.5">
                {isAr ? 'قدّم الرد الرسمي والتوضيحات للنزاعات المسجلة على طلبياتك' : 'Submit official corporate responses on order claims'}
              </p>
            </div>

            <div className="flex items-center gap-1 bg-[#F4F4EA] border border-[#DCE5DC] p-1 rounded-xl text-xs">
              {[
                { id: 'all' as const, ar: 'الكل', en: 'All' },
                { id: 'active' as const, ar: 'نشطة', en: 'Active' },
                { id: 'closed' as const, ar: 'مغلقة', en: 'Closed' }
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`min-h-[30px] px-2.5 py-1 rounded-lg font-black cursor-pointer transition whitespace-nowrap ${
                    statusFilter === f.id ? 'bg-[#0B5D32] text-white' : 'text-[#3D5244]'
                  }`}
                >
                  {isAr ? f.ar : f.en}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="py-8 text-center text-xs text-[#5F7164]">
              {isAr ? 'جارٍ تحميل الملفات...' : 'Loading disputes...'}
            </div>
          ) : filteredDisputes.length === 0 ? (
            <div className="py-8 text-center space-y-2 bg-[#FAFBF6] rounded-xl border border-dashed border-[#DCE5DC]">
              <ShieldCheck className="w-8 h-8 text-[#0B5D32] mx-auto" />
              <div className="text-xs font-black text-[#142018]">
                {isAr ? 'لا توجد نزاعات مطابقة في هذا التصنيف' : 'No disputes in this category'}
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredDisputes.map((d) => {
                const isClosed = d.status === 'resolved' || d.status === 'rejected';
                return (
                  <div key={d.id} className="rounded-xl border border-[#DCE5DC] bg-[#FAFBF6] p-4 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-black text-[#142018]">{d.id}</span>
                        <span className="text-[#9CA3AF]" aria-hidden="true">·</span>
                        <span className="font-bold text-[#0B5D32]">{d.subOrder?.storeName || d.subOrderId}</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md font-bold text-[10.5px] ${
                          d.status === 'resolved'
                            ? 'bg-[#EFF7F1] text-[#0B5D32]'
                            : d.status === 'rejected'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {getDisputeStatusLabel(d.status)}
                      </span>
                    </div>

                    <p className="text-[#142018] leading-relaxed">{d.description}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#5F7164] tabular-nums">
                      <span>{isAr ? 'الطلب:' : 'Order:'} <strong className="font-mono text-[#142018]">{d.subOrderId}</strong></span>
                      {d.claimedAmountIQD !== undefined && (
                        <span>
                          {isAr ? 'المبلغ المطالب به:' : 'Claimed:'}{' '}
                          <strong className="font-mono text-amber-800">{formatCurrency(d.claimedAmountIQD, currency, language)}</strong>
                        </span>
                      )}
                    </div>

                    {d.resolution && (
                      <div className="rounded-lg bg-[#EFF7F1] border border-[#CBE0D0] p-2.5 text-[11px] text-[#0B5D32]">
                        <strong>{isAr ? 'قرار التسوية: ' : 'Resolution: '}</strong>
                        <span>{d.resolution.note || d.resolution.type}</span>
                      </div>
                    )}

                    {d.notes && d.notes.length > 0 && (
                      <div className="space-y-1.5 pt-2 border-t border-[#DCE5DC]">
                        {d.notes.map((n) => (
                          <div key={n.id} className="bg-white rounded-lg border border-[#EAEFEA] p-2.5 text-[11px]">
                            <div className="flex items-center justify-between gap-2 text-[#5F7164]">
                              <strong className="text-[#142018]">{n.author}</strong>
                              <span className="font-mono">{new Date(n.at).toLocaleDateString(isAr ? 'ar-IQ' : 'en-US')}</span>
                            </div>
                            <p className="text-[#3D5244] mt-1">{n.text}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {!isClosed && (
                      <div className="pt-2 border-t border-[#DCE5DC] flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={disputeReplyText[d.id] || ''}
                          onChange={(e) => setDisputeReplyText((prev) => ({ ...prev, [d.id]: e.target.value }))}
                          placeholder={isAr ? 'أضف رد الشركة الرسمي أو مقترح الاستبدال...' : 'Add official corporate response...'}
                          className="flex-1 min-h-[38px] bg-white border border-[#DCE5DC] rounded-xl px-3 font-medium"
                        />
                        <button
                          type="button"
                          disabled={submittingId === d.id}
                          onClick={() => handleRespondDispute(d.id)}
                          className="min-h-[38px] px-4 py-2 rounded-xl bg-[#0B5D32] hover:bg-[#084726] disabled:opacity-60 text-white font-black flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{isAr ? 'إرسال الرد' : 'Send Response'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Partner Reviews & Official Reply Column (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-4">
          <div className="border-b border-[#EAEFEA] pb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-black text-[#142018]">
                {isAr ? 'تقييمات المتاجر وردود الشركة' : 'Partner Reviews & Replies'}
              </h2>
              <p className="text-xs text-[#5F7164] mt-0.5">
                {isAr ? 'ردّ رسمياً على آراء تجار التجزئة لتعزيز الثقة' : 'Reply officially to verified buyer reviews'}
              </p>
            </div>
            <MessageSquare className="w-5 h-5 text-[#0B5D32] shrink-0" />
          </div>

          {reviews.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#5F7164] bg-[#FAFBF6] rounded-xl border border-dashed border-[#DCE5DC]">
              {isAr ? 'لا توجد تقييمات متاجر مسجلة حتى الآن.' : 'No partner reviews recorded yet.'}
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div key={rev.id} className="rounded-xl border border-[#DCE5DC] bg-[#FAFBF6] p-3.5 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-[#142018] truncate">{rev.storeName}</strong>
                    <span className="inline-flex items-center gap-1 font-mono font-black text-[#0B5D32] shrink-0">
                      <Star className="w-3.5 h-3.5 text-[#FFE600] fill-[#FFE600]" />
                      {rev.rating.toFixed(1)}
                    </span>
                  </div>

                  <p className="text-[#3D5244] leading-relaxed">{rev.comment}</p>

                  <div className="flex items-center gap-3 text-[10.5px] text-[#5F7164] tabular-nums">
                    <span>{isAr ? `الخدمة: ${rev.serviceRating}/5` : `Service: ${rev.serviceRating}/5`}</span>
                    <span aria-hidden="true">·</span>
                    <span>{isAr ? `التغليف: ${rev.qualityRating}/5` : `Quality: ${rev.qualityRating}/5`}</span>
                  </div>

                  {rev.supplierReply ? (
                    <div className="rounded-lg bg-[#EFF7F1] border border-[#CBE0D0] p-2.5 text-[11px] space-y-1">
                      <div className="font-black text-[#0B5D32] flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{isAr ? 'الرد الرسمي للشركة:' : 'Official Corporate Reply:'}</span>
                      </div>
                      <p className="text-[#142018]">{rev.supplierReply}</p>
                    </div>
                  ) : (
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={reviewReplyText[rev.id] || ''}
                        onChange={(e) => setReviewReplyText((prev) => ({ ...prev, [rev.id]: e.target.value }))}
                        placeholder={isAr ? 'اكتب رداً رسمياً على التقييم...' : 'Write an official reply...'}
                        className="flex-1 min-h-[36px] bg-white border border-[#DCE5DC] rounded-xl px-3 text-[11px]"
                      />
                      <button
                        type="button"
                        disabled={submittingId === rev.id}
                        onClick={() => handleReplyReview(rev.id)}
                        data-testid={`review-reply-btn-${rev.id}`}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#0B5D32] hover:bg-[#084726] disabled:opacity-60 text-white font-black text-[11px] cursor-pointer whitespace-nowrap"
                      >
                        {isAr ? 'نشر الرد' : 'Post Reply'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
