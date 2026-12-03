import React, { useState, useEffect, useCallback, useMemo, Suspense } from 'react';
import {
  Truck,
  Building2,
  Package,
  Wallet,
  UserCircle2,
  LogIn,
  LogOut,
  RefreshCw,
  MapPin,
  Phone,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Globe,
  ShieldCheck,
  KeyRound,
  ArrowRight,
  ArrowLeft,
  Snowflake,
  Boxes,
  ChevronDown,
  ChevronUp,
  Compass,
  List,
  Map as MapIcon,
  LocateFixed,
  X
} from 'lucide-react';
import {
  Language,
  Currency,
  DeliveryJobFailureReasonCode,
  DeliveryJobStatus
} from '../types/index.ts';
import { translations } from '../utils/translations.ts';
import { formatCurrency } from '../utils/format.ts';
import { GeoFence, pointInFence } from '../../shared/geofence.ts';
import { VEHICLE_CLASS_LABELS } from '../../shared/deliveryRules.ts';
import type { PortalFenceItem, PortalJobFenceInfo } from '../components/delivery/PortalFencesMap.tsx';

const LazyPortalFencesMap = React.lazy(() => import('../components/delivery/PortalFencesMap.tsx'));

interface DeliveryPartnerPortalViewProps {
  language: Language;
  currency: Currency;
  onLanguageChange: (lang: Language) => void;
  onLogout: () => void;
}

type PortalTab = 'available' | 'mine' | 'earnings' | 'account';

interface PortalJob {
  id: string;
  subOrderId: string;
  parentOrderId: string;
  supplierId: string;
  storeId: string;
  governorateId: string;
  governorateNameAr: string;
  governorateNameEn: string;
  deliveryZoneId?: string;
  zoneNameAr?: string;
  zoneNameEn?: string;
  status: DeliveryJobStatus;
  pickup: {
    name: string;
    address: string;
    city: string;
    phone?: string;
    lat?: number | null;
    lng?: number | null;
  };
  dropoff: {
    name: string;
    address: string;
    city: string;
    phone?: string;
    lat?: number | null;
    lng?: number | null;
  };
  requiredTemperature: 'ambient' | 'chilled' | 'frozen';
  unitsCount?: number;
  totalUnits?: number;
  estimatedWeightKg: number;
  orderSubtotalIQD: number;
  estimatedPayoutIQD: number;
  paymentMethod: 'credit' | 'cod';
  attempts: number;
  assignedPartnerId?: string;
  assignedDriverId?: string;
  assignedVehicleId?: string;
  assignedPartnerName?: string | null;
  assignedDriverName?: string | null;
  assignedVehiclePlate?: string | null;
  subOrderStatus?: string | null;
  itemsSummary?: Array<{
    productNameAr: string;
    productNameEn?: string;
    quantity: number;
    unitPriceIQD: number;
  }>;
  failure?: {
    reasonCode: DeliveryJobFailureReasonCode;
    note: string;
    failedAt: string;
    failedBy: string;
  };
  history: Array<{
    status: string;
    at: string;
    actorType: string;
    actorName: string;
    note?: string;
  }>;
  createdAt: string;
  deliveredAt?: string;
  minutesOpen?: number;
  isStaleOpen?: boolean;
  canAccept?: boolean;
  eligibleDriverIds?: string[];
  eligibleVehicleIds?: string[];
  ineligibilityReasons?: string[];
  warnings?: string[];
  warningsAr?: string[];
  warningsEn?: string[];
  fenceInfo?: PortalJobFenceInfo;
  rank?: number;
}

interface PortalMeData {
  mode: 'partner' | 'platform_driver';
  partner: any | null;
  driver: any | null;
  drivers: any[];
  vehicles: any[];
  codAllowedForPartners: boolean;
  maxActiveJobsPerDriver: number;
}

interface PortalEarningsData {
  totalDeliveredCount: number;
  totalEstimatedPayoutIQD: number;
  todayPayoutIQD: number;
  cashOnHandIQD: number;
  commissionPercent: number;
  codAllowedForPartners: boolean;
  recentJobs: Array<{
    id: string;
    subOrderId: string;
    pickupName: string;
    dropoffName: string;
    dropoffCity: string;
    estimatedPayoutIQD: number;
    paymentMethod: 'credit' | 'cod';
    orderSubtotalIQD: number;
    deliveredAt?: string;
  }>;
}

const FAILURE_REASONS: Array<{
  code: DeliveryJobFailureReasonCode;
  ar: string;
  en: string;
}> = [
  { code: 'store_closed', ar: 'المتجر مغلق حالياً', en: 'Store closed' },
  { code: 'customer_refused', ar: 'رفض التاجر استلام الطلبية', en: 'Store refused delivery' },
  { code: 'address_not_found', ar: 'تعذر العثور على العنوان', en: 'Address not found' },
  { code: 'vehicle_issue', ar: 'عطل طارئ في المركبة', en: 'Vehicle breakdown' },
  { code: 'other', ar: 'سبب آخر', en: 'Other reason' }
];

const JOB_STATUS_LABELS: Record<DeliveryJobStatus, { ar: string; en: string; color: string }> = {
  open: { ar: 'متاحة للقبول', en: 'Open', color: 'bg-sky-50 text-sky-800 border-sky-200' },
  assigned: { ar: 'مسندة من الإدارة', en: 'Assigned', color: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  accepted: { ar: 'مقبولة - توجه للمستودع', en: 'Accepted', color: 'bg-blue-50 text-blue-800 border-blue-200' },
  at_pickup: { ar: 'في مستودع المورد', en: 'At Warehouse', color: 'bg-amber-50 text-amber-800 border-amber-200' },
  picked_up: { ar: 'تم استلام الشحنة', en: 'Picked Up', color: 'bg-purple-50 text-purple-800 border-purple-200' },
  in_transit: { ar: 'قيد التوصيل للمتجر', en: 'In Transit', color: 'bg-[#EFF7F1] text-[#0B5D32] border-[#B7DFC4]' },
  at_dropoff: { ar: 'عند موقع المتجر', en: 'At Store', color: 'bg-teal-50 text-teal-800 border-teal-200' },
  delivered: { ar: 'مكتملة التسليم', en: 'Delivered', color: 'bg-[#EBF4EE] text-[#0B5D32] border-[#B7DFC4]' },
  failed: { ar: 'تعذر التوصيل', en: 'Failed', color: 'bg-red-50 text-red-700 border-red-200' },
  cancelled: { ar: 'ملغاة', en: 'Cancelled', color: 'bg-[#F4F4EA] text-[#5F7164] border-[#DCE5DC]' }
};

const ACTIVE_JOB_STATUSES: DeliveryJobStatus[] = [
  'assigned',
  'accepted',
  'at_pickup',
  'picked_up',
  'in_transit',
  'at_dropoff'
];

export const DeliveryPartnerPortalView: React.FC<DeliveryPartnerPortalViewProps> = ({
  language,
  currency,
  onLanguageChange,
  onLogout
}) => {
  const isAr = language === 'ar';
  const t = translations[language];
  const BackArrow = isAr ? ArrowRight : ArrowLeft;

  // Authentication strictly held in React memory (never persisted to localStorage)
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState('+964 780 100 2001');
  const [codeInput, setCodeInput] = useState('DP-100101');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Portal state
  const [activeTab, setActiveTab] = useState<PortalTab>('available');
  const [meData, setMeData] = useState<PortalMeData | null>(null);
  const [availableJobs, setAvailableJobs] = useState<PortalJob[]>([]);
  const [myJobs, setMyJobs] = useState<PortalJob[]>([]);
  const [earnings, setEarnings] = useState<PortalEarningsData | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Driver / vehicle selection per job
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [selectedAcceptDriverByJob, setSelectedAcceptDriverByJob] = useState<Record<string, string>>({});
  const [selectedAcceptVehicleByJob, setSelectedAcceptVehicleByJob] = useState<Record<string, string>>({});
  const [pinInputs, setPinInputs] = useState<Record<string, string>>({});
  const [expandedJobIds, setExpandedJobIds] = useState<Record<string, boolean>>({});
  const [mineFilter, setMineFilter] = useState<'active' | 'history'>('active');

  // Failure modal state
  const [failingJob, setFailingJob] = useState<PortalJob | null>(null);
  const [failReasonCode, setFailReasonCode] = useState<DeliveryJobFailureReasonCode>('store_closed');
  const [failNote, setFailNote] = useState('');

  // Phase G3b Geofencing & Lazy Map State
  const [myFences, setMyFences] = useState<PortalFenceItem[]>([]);
  const [availableViewMode, setAvailableViewMode] = useState<'list' | 'map'>('list');
  const [highlightedJobId, setHighlightedJobId] = useState<string | null>(null);
  const [mapModalConfig, setMapModalConfig] = useState<
    | { mode: 'single_job'; job: PortalJob }
    | { mode: 'fences_overview'; fenceId: string }
    | null
  >(null);

  // Optional local-only browser geolocation (NEVER sent to server or persisted)
  const [geoPromptDismissed, setGeoPromptDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('dalil_portal_geo_prompt_seen') === '1';
    } catch {
      return false;
    }
  });
  const [driverCoords, setDriverCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoBusy, setGeoBusy] = useState(false);
  const [geoErrorMsg, setGeoErrorMsg] = useState<string | null>(null);

  const localMatchingFences = useMemo(() => {
    if (!driverCoords || myFences.length === 0) return [];
    return myFences.filter((f) =>
      pointInFence(driverCoords, { ...f, status: 'active' } as GeoFence)
    );
  }, [driverCoords, myFences]);

  const dismissGeoPrompt = useCallback(() => {
    setGeoPromptDismissed(true);
    try {
      sessionStorage.setItem('dalil_portal_geo_prompt_seen', '1');
    } catch {
      // Ignore storage failures
    }
  }, []);

  const requestBrowserGeolocation = useCallback(() => {
    dismissGeoPrompt();
    setGeoErrorMsg(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoErrorMsg(
        isAr
          ? 'المتصفح لا يدعم تحديد الموقع — تستمر المهام والشارات بشكل طبيعي.'
          : 'Geolocation is unsupported — jobs and badges continue normally.'
      );
      return;
    }
    setGeoBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoBusy(false);
        setDriverCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6))
        });
      },
      () => {
        setGeoBusy(false);
        setGeoErrorMsg(
          isAr
            ? 'تعذر الحصول على الموقع أو تم رفض الإذن — تستمر القوائم والشارات بشكل طبيعي.'
            : 'Location permission denied or unavailable — lists and badges work normally.'
        );
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  }, [dismissGeoPrompt, isAr]);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  }, []);

  const portalFetch = useCallback(
    async (path: string, init?: RequestInit) => {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(init?.headers as Record<string, string> | undefined)
      };
      if (sessionToken) {
        headers['x-delivery-session'] = sessionToken;
      }
      const res = await fetch(`/api/delivery/portal${path}`, {
        ...init,
        headers
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || (isAr ? 'تعذر تنفيذ الطلب' : 'Request failed'));
      }
      return json;
    },
    [sessionToken, isAr]
  );

  const loadAllPortalData = useCallback(async () => {
    if (!sessionToken) return;
    setLoadingData(true);
    try {
      const availQuery = selectedDriverId
        ? `/jobs/available?driverId=${encodeURIComponent(selectedDriverId)}`
        : '/jobs/available';
      const [meRes, fencesRes, availRes, mineRes, earnRes] = await Promise.all([
        portalFetch('/me'),
        portalFetch('/me/fences').catch(() => ({ data: [] })),
        portalFetch(availQuery),
        portalFetch('/jobs/mine'),
        portalFetch('/earnings')
      ]);
      setMeData(meRes.data);
      setMyFences(Array.isArray(fencesRes?.data) ? fencesRes.data : []);
      setAvailableJobs(availRes.data || []);
      setMyJobs(mineRes.data || []);
      setEarnings(earnRes.data || null);

      const drvList = meRes.data?.drivers || [];
      if (drvList.length > 0) {
        setSelectedDriverId((prev) =>
          prev && drvList.some((d: any) => d.id === prev) ? prev : drvList[0].id
        );
      }
    } catch (err: any) {
      showToast('error', err?.message || (isAr ? 'تعذر تحديث بيانات البوابة' : 'Failed to refresh'));
    } finally {
      setLoadingData(false);
    }
  }, [sessionToken, selectedDriverId, portalFetch, showToast, isAr]);

  useEffect(() => {
    if (sessionToken) {
      loadAllPortalData();
    }
  }, [sessionToken, loadAllPortalData]);

  const submitLogin = async (phone: string, registrationCode: string) => {
    setLoginLoading(true);
    setLoginError(null);
    try {
      const res = await fetch('/api/delivery/portal/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, registrationCode })
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success || !json?.data?.sessionToken) {
        setLoginError(
          json?.message || (isAr ? 'بيانات الدخول غير صحيحة أو الحساب غير مفعل' : 'Invalid login credentials')
        );
        return;
      }
      setSessionToken(json.data.sessionToken);
      setMeData(json.data);
      const drvList = json.data?.drivers || [];
      if (drvList.length > 0) {
        setSelectedDriverId(drvList[0].id);
      }
      setActiveTab('available');
    } catch {
      setLoginError(isAr ? 'تعذر الاتصال بالخادم' : 'Unable to reach server');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLoginForm = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitLogin(phoneInput, codeInput);
  };

  const handleToggleAvailability = async () => {
    const drv = meData?.drivers.find((d) => d.id === selectedDriverId) || meData?.drivers[0];
    if (!drv) return;
    const nextAvail = drv.availability === 'offline' ? 'online' : 'offline';
    setActionBusyId('availability');
    try {
      const res = await portalFetch('/availability', {
        method: 'POST',
        body: JSON.stringify({ driverId: drv.id, availability: nextAvail })
      });
      showToast('success', res.message);
      await loadAllPortalData();
    } catch (err: any) {
      showToast('error', err?.message || 'Error');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleAcceptJob = async (job: PortalJob) => {
    setActionBusyId(job.id);
    try {
      const chosenDriverId =
        selectedAcceptDriverByJob[job.id] ||
        (job.eligibleDriverIds && job.eligibleDriverIds[0]) ||
        selectedDriverId ||
        meData?.drivers[0]?.id;
      const chosenDriver = meData?.drivers.find((d) => d.id === chosenDriverId);
      const chosenVehicleId =
        selectedAcceptVehicleByJob[job.id] ||
        chosenDriver?.assignedVehicleId ||
        (job.eligibleVehicleIds && job.eligibleVehicleIds[0]);

      const res = await portalFetch(`/jobs/${job.id}/accept`, {
        method: 'POST',
        body: JSON.stringify({
          driverId: chosenDriverId,
          vehicleId: chosenVehicleId
        })
      });
      showToast('success', res.message || (isAr ? 'تم قبول المهمة' : 'Job accepted'));
      await loadAllPortalData();
      setActiveTab('mine');
      setMineFilter('active');
    } catch (err: any) {
      showToast('error', err?.message || (isAr ? 'تعذر قبول المهمة' : 'Failed to accept job'));
    } finally {
      setActionBusyId(null);
    }
  };

  const handleJobStep = async (
    job: PortalJob,
    step: 'arrived-pickup' | 'pickup' | 'start' | 'arrived-dropoff' | 'deliver',
    payload?: Record<string, string>
  ) => {
    setActionBusyId(job.id);
    try {
      const res = await portalFetch(`/jobs/${job.id}/${step}`, {
        method: 'POST',
        body: JSON.stringify(payload || {})
      });
      showToast('success', res.message);
      if (step === 'pickup' || step === 'deliver') {
        setPinInputs((prev) => ({ ...prev, [job.id]: '' }));
      }
      await loadAllPortalData();
    } catch (err: any) {
      showToast('error', err?.message || 'Error');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleConfirmFail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!failingJob) return;
    if (failNote.trim().length < 3) {
      showToast(
        'error',
        isAr ? 'يرجى كتابة ملاحظة توضيحية (3 أحرف على الأقل)' : 'Please enter a short note (min 3 chars)'
      );
      return;
    }
    setActionBusyId(failingJob.id);
    try {
      const res = await portalFetch(`/jobs/${failingJob.id}/fail`, {
        method: 'POST',
        body: JSON.stringify({ reasonCode: failReasonCode, note: failNote.trim() })
      });
      showToast('success', res.message);
      setFailingJob(null);
      setFailNote('');
      await loadAllPortalData();
    } catch (err: any) {
      showToast('error', err?.message || 'Error');
    } finally {
      setActionBusyId(null);
    }
  };

  const buildMapsUrl = (job: PortalJob) => {
    const origin =
      job.pickup.lat && job.pickup.lng
        ? `${job.pickup.lat},${job.pickup.lng}`
        : `${job.pickup.address}, ${job.pickup.city}, Iraq`;
    const dest =
      job.dropoff.lat && job.dropoff.lng
        ? `${job.dropoff.lat},${job.dropoff.lng}`
        : `${job.dropoff.address}, ${job.dropoff.city}, Iraq`;
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(dest)}`;
  };

  const tempLabel = (temp: 'ambient' | 'chilled' | 'frozen') => {
    if (temp === 'chilled') return isAr ? 'مبرد' : 'Chilled';
    if (temp === 'frozen') return isAr ? 'مجمد' : 'Frozen';
    return isAr ? 'جاف / اعتيادي' : 'Ambient';
  };

  const formatAccountStatus = (status?: string) => {
    if (!status) return '';
    if (!isAr) return status;
    const map: Record<string, string> = {
      active: 'نشط ومعتمد',
      pending: 'قيد المراجعة',
      suspended: 'موقوف',
      rejected: 'مرفوض',
      archived: 'مؤرشف'
    };
    return map[status] || status;
  };

  const formatVehicleClass = (vc?: string) => {
    if (!vc) return '';
    const meta = (VEHICLE_CLASS_LABELS as Record<string, { ar: string; en: string }>)[vc];
    if (meta) return isAr ? meta.ar : meta.en;
    return vc;
  };

  const renderFenceBadge = (job: PortalJob) => {
    const info = job.fenceInfo;
    if (!info || info.hasActiveFences === false) return null;

    if (info.status === 'inside') {
      const names =
        (isAr ? info.myFenceNamesAr : info.myFenceNamesEn)?.join('، ') ||
        info.myFenceNames.join('، ');
      return (
        <div
          data-testid={`portal-job-fence-badge-${job.id}`}
          className="w-full text-[11px] font-black px-2.5 py-1.5 rounded-xl bg-[#EFF7F1] text-[#0B5D32] border border-[#B7DFC4] flex items-center gap-1.5 leading-snug"
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>
            {t.partnerPortalInsideZonePrefix} {names}
          </span>
        </div>
      );
    }

    if (info.status === 'location_missing') {
      return (
        <div
          data-testid={`portal-job-fence-badge-${job.id}`}
          className="w-full text-[11px] font-black px-2.5 py-1.5 rounded-xl bg-[#F4F4EA] text-[#5F7164] border border-[#DCE5DC] flex items-center gap-1.5 leading-snug"
        >
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span>{t.partnerPortalLocationMissingBadge}</span>
        </div>
      );
    }

    const firstWarn =
      (isAr ? info.warningsAr?.[0] : info.warningsEn?.[0]) ||
      info.warnings?.[0] ||
      t.partnerPortalOutsideZoneDefault;

    return (
      <div
        data-testid={`portal-job-fence-badge-${job.id}`}
        className="w-full text-[11px] font-black px-2.5 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1.5 leading-snug"
      >
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        <span>
          {t.partnerPortalOutsideZonePrefix} {firstWarn}
        </span>
      </div>
    );
  };

  const handleViewJobFromMap = useCallback((jobId: string) => {
    setAvailableViewMode('list');
    setHighlightedJobId(jobId);
    setTimeout(() => {
      const el = document.getElementById(`portal-job-card-${jobId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 80);
    setTimeout(() => {
      setHighlightedJobId((prev) => (prev === jobId ? null : prev));
    }, 4000);
  }, []);

  // ================= LOGIN VIEW =================
  if (!sessionToken || !meData) {
    return (
      <div className="min-h-screen bg-[#F4F4EA] text-[#142018] font-brand flex flex-col justify-between p-4 sm:p-6">
        <div className="max-w-lg w-full mx-auto space-y-4 pt-2">
          {/* Top controls */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 text-xs font-black text-[#142018] bg-white border border-[#DCE5DC] hover:border-[#0B5D32] px-3.5 py-2 rounded-full cursor-pointer min-h-[40px] shadow-2xs"
            >
              <BackArrow className="w-4 h-4 text-[#0B5D32]" />
              <span>{t.partnerRegBackBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => onLanguageChange(isAr ? 'en' : 'ar')}
              className="inline-flex items-center gap-1.5 text-xs font-black text-[#142018] bg-white border border-[#DCE5DC] hover:border-[#0B5D32] px-3.5 py-2 rounded-full cursor-pointer min-h-[40px] shadow-2xs"
            >
              <Globe className="w-4 h-4 text-[#0B5D32]" />
              <span>{isAr ? 'English' : 'عربي'}</span>
            </button>
          </div>

          {/* Store-style Deep Green Portal Identity Banner */}
          <div className="rounded-2xl bg-[#0B5D32] text-white p-4 shadow-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <Truck className="w-6 h-6 text-[#FFE600]" />
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-black text-white leading-tight">
                  {t.partnerPortalTitle}
                </h1>
                <p className="text-xs text-[#A7F3D0] mt-0.5 leading-relaxed">
                  {t.partnerPortalSubtitle}
                </p>
              </div>
            </div>
          </div>

          {/* Login Card */}
          <div className="bg-white rounded-2xl border border-[#DCE5DC] p-5 sm:p-6 shadow-xs space-y-5">
            {loginError && (
              <div
                data-testid="partner-portal-login-error"
                className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-start gap-2"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLoginForm} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#4B6352] mb-1.5">
                  {isAr ? 'رقم الهاتف المسجل' : 'Registered Phone Number'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="+964 780 100 2001"
                    data-testid="partner-portal-phone-input"
                    className="w-full bg-[#F4F4EA] border border-[#DCE5DC] rounded-xl px-3.5 py-3 pr-9 text-sm font-mono text-[#142018] focus:bg-white focus:border-[#0B5D32] focus:outline-hidden"
                  />
                  <Phone className="w-4 h-4 text-[#5F7164] absolute right-3 top-3.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4B6352] mb-1.5">
                  {isAr
                    ? 'رمز تسجيل الشريك أو رخصة سائق المنصة'
                    : 'Partner Registration Code / Driver License'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="DP-100101"
                    data-testid="partner-portal-code-input"
                    className="w-full bg-[#F4F4EA] border border-[#DCE5DC] rounded-xl px-3.5 py-3 pr-9 text-sm font-mono uppercase text-[#142018] focus:bg-white focus:border-[#0B5D32] focus:outline-hidden"
                  />
                  <KeyRound className="w-4 h-4 text-[#5F7164] absolute right-3 top-3.5" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                data-testid="partner-portal-login-submit"
                className="w-full min-h-[46px] rounded-xl bg-[#0B5D32] hover:bg-[#084726] text-white font-black text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60 shadow-xs"
              >
                <LogIn className="w-4 h-4 text-[#FFE600]" />
                <span>
                  {loginLoading
                    ? isAr
                      ? 'جارٍ تسجيل الدخول...'
                      : 'Signing in...'
                    : isAr
                    ? 'دخول لبوابة التوصيل'
                    : 'Sign In to Portal'}
                </span>
              </button>
            </form>

            {/* Quick demo helper accounts (Grouped Store-drawer list motif) */}
            <div className="pt-4 border-t border-[#EFF3EE] space-y-2.5">
              <div className="text-[11px] font-black text-[#5F7164]">
                {isAr ? 'حسابات تجريبية جاهزة للدخول الفوري:' : 'Quick Demo Accounts:'}
              </div>
              <div className="bg-white border border-[#DCE5DC] rounded-2xl divide-y divide-[#EFF3EE] overflow-hidden">
                {[
                  {
                    nameAr: 'شركة الفرات اللوجستية',
                    nameEn: 'Al-Furat Logistics Co.',
                    roleBadgeAr: 'شركة نقل • النجف الأشرف',
                    roleBadgeEn: 'Fleet Company • Najaf',
                    badgeCls: 'bg-[#0B5D32] text-[#FFE600]',
                    iconBgCls: 'bg-[#0B5D32] text-[#FFE600]',
                    rowCls: 'bg-[#EFF7F1] hover:bg-[#EBF4EE]',
                    icon: Building2,
                    phone: '+964 780 100 2001',
                    code: 'DP-100101',
                    testId: 'demo-partner-furat'
                  },
                  {
                    nameAr: 'حيدر عبد الله الخفاجي',
                    nameEn: 'Haider Al-Khafaji',
                    roleBadgeAr: 'ناقل فردي • كربلاء المقدسة',
                    roleBadgeEn: 'Individual Partner • Karbala',
                    badgeCls: 'bg-[#EBF4EE] text-[#0B5D32] border border-[#B7DFC4]',
                    iconBgCls: 'bg-[#EBF4EE] border border-[#DCE5DC] text-[#0B5D32]',
                    rowCls: 'bg-white hover:bg-[#F4F4EA]',
                    icon: UserCircle2,
                    phone: '+964 781 200 3002',
                    code: 'DP-100102',
                    testId: 'demo-partner-haider'
                  },
                  {
                    nameAr: 'عباس فاضل الموسوي',
                    nameEn: 'Abbas Al-Mousawi',
                    roleBadgeAr: 'سائق أسطول المنصة (مبرد) • النجف',
                    roleBadgeEn: 'Platform Fleet (Refrigerated) • Najaf',
                    badgeCls: 'bg-amber-50 text-amber-900 border border-amber-200',
                    iconBgCls: 'bg-amber-50 border border-amber-200 text-amber-800',
                    rowCls: 'bg-white hover:bg-[#F4F4EA]',
                    icon: Snowflake,
                    phone: '+964 780 911 0001',
                    code: 'PLT-NJF-1101',
                    testId: 'demo-platform-driver'
                  }
                ].map((demo) => {
                  const DemoIcon = demo.icon;
                  return (
                    <button
                      key={demo.code}
                      type="button"
                      data-testid={demo.testId}
                      onClick={() => {
                        setPhoneInput(demo.phone);
                        setCodeInput(demo.code);
                        submitLogin(demo.phone, demo.code);
                      }}
                      className={`w-full text-start px-3.5 py-3 transition flex items-center justify-between gap-2.5 cursor-pointer ${demo.rowCls}`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${demo.iconBgCls}`}
                        >
                          <DemoIcon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="text-xs font-black text-[#142018] leading-snug">
                            {isAr ? demo.nameAr : demo.nameEn}
                          </div>
                          <div>
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black ${demo.badgeCls}`}
                            >
                              {isAr ? demo.roleBadgeAr : demo.roleBadgeEn}
                            </span>
                          </div>
                          <div
                            dir="ltr"
                            className="flex items-center justify-end gap-1.5 flex-wrap text-[11px] font-mono text-[#5F7164]"
                          >
                            <span className="whitespace-nowrap">{demo.phone}</span>
                            <span>•</span>
                            <span className="whitespace-nowrap font-black text-[#0B5D32] bg-white border border-[#DCE5DC] px-1.5 py-0.5 rounded-md">
                              {demo.code}
                            </span>
                          </div>
                        </div>
                      </div>
                      <LogIn className="w-4 h-4 text-[#0B5D32] shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <footer className="text-center text-[11px] font-bold text-[#5F7164] pt-4">
          {isAr ? 'شبكة توصيل دليل الخيرات العراق' : 'Dalil Al-Khairat Iraq Delivery Network'}
        </footer>
      </div>
    );
  }

  const currentDriver =
    meData.drivers.find((d) => d.id === selectedDriverId) || meData.drivers[0] || meData.driver;
  const isOnline = currentDriver?.availability !== 'offline';
  const activeJobs = myJobs.filter((j) => ACTIVE_JOB_STATUSES.includes(j.status));
  const historyJobs = myJobs.filter((j) => !ACTIVE_JOB_STATUSES.includes(j.status));
  const displayedMineJobs = mineFilter === 'active' ? activeJobs : historyJobs;

  const accountTitle =
    meData.mode === 'partner'
      ? meData.partner?.name
      : meData.driver?.name || (isAr ? 'سائق المنصة' : 'Platform Driver');

  return (
    <div
      className="min-h-screen bg-[#F4F4EA] text-[#142018] font-brand flex flex-col pb-20 md:pb-8"
      data-testid="delivery-partner-portal"
    >
      {/* Top Compact Sticky Header (Store Canvas Motif) */}
      <header className="sticky top-0 z-30 bg-[#F4F4EA]/95 backdrop-blur-xs border-b border-[#DCE5DC]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#0B5D32] text-[#FFE600] flex items-center justify-center shrink-0">
              {meData.mode === 'platform_driver' ? (
                <Snowflake className="w-5 h-5" />
              ) : meData.partner?.type === 'company' ? (
                <Building2 className="w-5 h-5" />
              ) : (
                <Truck className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs sm:text-sm font-black text-[#142018] leading-snug">
                {accountTitle}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-[#5F7164] flex-wrap mt-0.5">
                <span
                  className={`font-black px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap ${
                    meData.mode === 'platform_driver'
                      ? 'bg-amber-50 text-amber-900 border border-amber-200'
                      : 'bg-[#EFF7F1] text-[#0B5D32] border border-[#B7DFC4]'
                  }`}
                >
                  {meData.mode === 'platform_driver'
                    ? isAr
                      ? 'سائق أسطول المنصة'
                      : 'Platform Driver'
                    : meData.partner?.type === 'company'
                    ? isAr
                      ? 'شركة توصيل'
                      : 'Fleet Company'
                    : isAr
                    ? 'ناقل فردي'
                    : 'Individual Partner'}
                </span>
                <span
                  dir="ltr"
                  className="font-mono font-black text-[#142018] bg-white border border-[#DCE5DC] px-1.5 py-0.5 rounded-md text-[10px] whitespace-nowrap"
                >
                  {meData.mode === 'partner'
                    ? meData.partner?.registrationCode
                    : meData.driver?.licenseNo}
                </span>
                {meData.partner?.city && (
                  <span className="text-[#5F7164] font-bold text-[11px] whitespace-nowrap">
                    • {meData.partner.city}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0">
            {/* Driver availability toggle */}
            {currentDriver && (
              <button
                type="button"
                disabled={actionBusyId === 'availability'}
                onClick={handleToggleAvailability}
                data-testid="partner-availability-toggle"
                className={`px-3 py-1.5 rounded-full text-[11px] font-black border flex items-center gap-1.5 cursor-pointer transition min-h-[34px] sm:min-h-[36px] whitespace-nowrap ${
                  isOnline
                    ? 'bg-[#0B5D32] text-white border-[#0B5D32]'
                    : 'bg-white text-[#5F7164] border-[#DCE5DC]'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${isOnline ? 'bg-[#FFE600]' : 'bg-[#78897C]'}`}
                />
                <span>
                  {isOnline ? t.partnerPortalOnline : t.partnerPortalOffline}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={loadAllPortalData}
              disabled={loadingData}
              title={isAr ? 'تحديث' : 'Refresh'}
              className="p-2 rounded-full border border-[#DCE5DC] bg-white hover:border-[#0B5D32] text-[#142018] cursor-pointer min-h-[34px] min-w-[34px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center"
            >
              <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin text-[#0B5D32]' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => onLanguageChange(isAr ? 'en' : 'ar')}
              className="px-3 py-1.5 rounded-full border border-[#DCE5DC] bg-white hover:border-[#0B5D32] text-[11px] font-black text-[#142018] cursor-pointer min-h-[34px] sm:min-h-[36px]"
            >
              {isAr ? 'EN' : 'عربي'}
            </button>

            <button
              type="button"
              onClick={() => {
                setSessionToken(null);
                setMeData(null);
                setMyFences([]);
                setDriverCoords(null);
                setAvailableViewMode('list');
                setMapModalConfig(null);
                onLogout();
              }}
              data-testid="partner-portal-logout-btn"
              title={t.partnerPortalLogoutBtn}
              className="p-2 rounded-full border border-red-200 bg-white hover:bg-red-50 text-red-700 cursor-pointer min-h-[34px] min-w-[34px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Desktop Segmented Tab Bar (Store Drawer Motif) */}
        <div className="hidden md:block border-t border-[#DCE5DC] bg-[#F4F4EA]">
          <div className="max-w-6xl mx-auto px-6 flex items-center justify-between py-2 gap-4">
            <nav className="bg-white border border-[#DCE5DC] rounded-2xl p-1 flex items-center gap-1 shadow-2xs">
              {[
                {
                  id: 'available' as PortalTab,
                  label: t.partnerPortalTabAvailable,
                  count: availableJobs.length,
                  icon: Package
                },
                {
                  id: 'mine' as PortalTab,
                  label: t.partnerPortalTabMine,
                  count: activeJobs.length,
                  icon: Truck
                },
                {
                  id: 'earnings' as PortalTab,
                  label: t.partnerPortalTabEarnings,
                  icon: Wallet
                },
                {
                  id: 'account' as PortalTab,
                  label: t.partnerPortalTabAccount,
                  icon: UserCircle2
                }
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#0B5D32] text-white shadow-2xs'
                        : 'text-[#4B6352] hover:bg-[#EFF7F1] hover:text-[#142018]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-[#FFE600]' : ''}`} />
                    <span>{tab.label}</span>
                    {typeof tab.count === 'number' && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-black tabular-nums ${
                          active
                            ? 'bg-white/20 text-[#FFE600]'
                            : 'bg-[#EFF7F1] text-[#0B5D32] border border-[#B7DFC4]'
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {meData.drivers.length > 1 && (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#5F7164] font-bold">
                  {isAr ? 'السائق النشط:' : 'Active Driver:'}
                </span>
                <select
                  value={selectedDriverId}
                  onChange={(e) => setSelectedDriverId(e.target.value)}
                  className="bg-white border border-[#DCE5DC] rounded-xl px-2.5 py-1.5 text-xs font-bold text-[#142018] focus:border-[#0B5D32] focus:outline-hidden"
                >
                  {meData.drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.availability === 'offline' ? (isAr ? 'متوقف' : 'Off') : isAr ? 'متاح' : 'On'})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 space-y-4">
        {toast && (
          <div
            data-testid="partner-portal-toast"
            className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-between gap-2 ${
              toast.type === 'success'
                ? 'bg-[#EFF7F1] border-[#B7DFC4] text-[#0B5D32]'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-current opacity-70 hover:opacity-100 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Driver Switcher on mobile if company partner has > 1 driver */}
        {meData.drivers.length > 1 && (
          <div className="md:hidden bg-white rounded-2xl border border-[#DCE5DC] p-3 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#5F7164]">
              {isAr ? 'تحديد السائق:' : 'Driver:'}
            </span>
            <select
              value={selectedDriverId}
              onChange={(e) => setSelectedDriverId(e.target.value)}
              className="flex-1 bg-[#F4F4EA] border border-[#DCE5DC] rounded-xl px-2.5 py-2 text-xs font-bold text-[#142018]"
            >
              {meData.drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Optional One-Time Local Geolocation Consent Banner */}
        {!geoPromptDismissed && !driverCoords && (
          <div
            data-testid="portal-geo-consent-banner"
            className="bg-white rounded-2xl border border-[#DCE5DC] p-3.5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#EBF4EE] border border-[#B7DFC4] text-[#0B5D32] flex items-center justify-center shrink-0 mt-0.5">
                <LocateFixed className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-black text-[#142018]">
                  {t.partnerPortalGeoConsentTitle}
                </div>
                <p className="text-[11px] text-[#5F7164] mt-0.5 leading-relaxed">
                  {t.partnerPortalGeoConsentDesc}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="portal-geo-later-btn"
                onClick={dismissGeoPrompt}
                className="px-3.5 py-2 rounded-xl border border-[#DCE5DC] bg-white hover:bg-[#F4F4EA] text-xs font-bold text-[#5F7164] cursor-pointer"
              >
                {t.partnerPortalGeoLaterBtn}
              </button>
              <button
                type="button"
                data-testid="portal-geo-allow-btn"
                disabled={geoBusy}
                onClick={requestBrowserGeolocation}
                className="px-4 py-2 rounded-xl bg-[#0B5D32] hover:bg-[#084726] text-white text-xs font-black cursor-pointer disabled:opacity-60"
              >
                {t.partnerPortalGeoAllowBtn}
              </button>
            </div>
          </div>
        )}

        {/* Local-Only Geolocation Status Bar (never sent to server) */}
        {driverCoords && myFences.length > 0 && (
          <div
            data-testid="portal-local-geo-status"
            className={`rounded-2xl border px-3.5 py-2.5 text-xs font-bold flex items-center justify-between gap-2 flex-wrap ${
              localMatchingFences.length > 0
                ? 'bg-[#EFF7F1] border-[#B7DFC4] text-[#0B5D32]'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <LocateFixed className="w-4 h-4 shrink-0" />
              <span>
                {localMatchingFences.length > 0
                  ? `${t.partnerPortalInsideZonePrefix} ${localMatchingFences
                      .map((f) => (isAr ? f.nameAr : f.nameEn))
                      .join('، ')}`
                  : t.partnerPortalOutsideZoneDefault}
              </span>
              <span className="text-[10px] opacity-75">
                ({isAr ? 'محلي على جهازك' : 'Local device only'})
              </span>
            </div>
            <button
              type="button"
              onClick={requestBrowserGeolocation}
              disabled={geoBusy}
              className="text-[11px] font-black underline cursor-pointer"
            >
              {isAr ? 'تحديث موقعي' : 'Refresh'}
            </button>
          </div>
        )}

        {geoErrorMsg && !driverCoords && (
          <div
            data-testid="portal-local-geo-fallback"
            className="rounded-2xl border border-[#DCE5DC] bg-white px-3.5 py-2.5 text-[11px] font-bold text-[#5F7164] flex items-center justify-between gap-2"
          >
            <span>{geoErrorMsg}</span>
            <button
              type="button"
              onClick={() => setGeoErrorMsg(null)}
              className="text-[#5F7164] hover:text-[#142018] cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* ================= TAB 1: AVAILABLE JOBS ================= */}
        {activeTab === 'available' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h2 className="text-sm sm:text-base font-black text-[#142018]">
                  {t.partnerPortalTabAvailable} ({availableJobs.length})
                </h2>
                <span className="text-[11px] text-[#5F7164] font-bold">
                  {isAr ? 'مفلترة حسب مناطق التغطية' : 'Filtered by coverage zones'}
                </span>
              </div>

              {/* List / Lazy Map Segmented Toggle */}
              <div className="flex items-center gap-1 bg-white border border-[#DCE5DC] rounded-2xl p-1 text-xs font-black">
                <button
                  type="button"
                  data-testid="portal-available-view-list"
                  onClick={() => setAvailableViewMode('list')}
                  className={`px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 cursor-pointer transition ${
                    availableViewMode === 'list'
                      ? 'bg-[#0B5D32] text-white'
                      : 'text-[#4B6352] hover:text-[#142018]'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span>{t.partnerPortalListViewBtn}</span>
                </button>
                <button
                  type="button"
                  data-testid="portal-available-view-map"
                  onClick={() => setAvailableViewMode('map')}
                  className={`px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 cursor-pointer transition ${
                    availableViewMode === 'map'
                      ? 'bg-[#0B5D32] text-white'
                      : 'text-[#4B6352] hover:text-[#142018]'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  <span>{t.partnerPortalShowMapBtn}</span>
                </button>
              </div>
            </div>

            {availableViewMode === 'map' ? (
              <Suspense
                fallback={
                  <div className="w-full h-72 bg-white rounded-2xl border border-[#DCE5DC] flex items-center justify-center text-xs font-bold text-[#5F7164] gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-[#0B5D32]" />
                    <span>{isAr ? 'جاري تحميل الخريطة...' : 'Loading map...'}</span>
                  </div>
                }
              >
                <LazyPortalFencesMap
                  mode="available_jobs"
                  language={language}
                  currency={currency}
                  fences={myFences}
                  jobs={availableJobs}
                  driverCoords={driverCoords}
                  onRequestMyLocation={requestBrowserGeolocation}
                  onViewJobInList={handleViewJobFromMap}
                  buildExternalMapsUrl={buildMapsUrl as any}
                />
              </Suspense>
            ) : availableJobs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#DCE5DC] p-8 text-center space-y-2">
                <Package className="w-10 h-10 text-[#B7DFC4] mx-auto" />
                <p className="text-sm font-black text-[#142018]">
                  {t.partnerPortalNoJobsInRegion}
                </p>
                <p className="text-xs text-[#5F7164]">
                  {isAr
                    ? 'تأكد من تفعيل حالة التوفر وستظهر هنا الطلبات المتاحة في نطاق سياجاتك الجغرافية فور اعتمادها.'
                    : 'Keep your availability online to receive newly approved jobs within your geofence coverage.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                {availableJobs.map((job) => {
                  const chosenDrvId =
                    selectedAcceptDriverByJob[job.id] ||
                    (job.eligibleDriverIds && job.eligibleDriverIds[0]) ||
                    selectedDriverId;
                  const chosenVehId =
                    selectedAcceptVehicleByJob[job.id] ||
                    meData.drivers.find((d) => d.id === chosenDrvId)?.assignedVehicleId ||
                    (job.eligibleVehicleIds && job.eligibleVehicleIds[0]) ||
                    '';
                  const isHighlighted = highlightedJobId === job.id;

                  return (
                    <div
                      key={job.id}
                      id={`portal-job-card-${job.id}`}
                      data-testid={`portal-available-job-${job.id}`}
                      className={`bg-white rounded-2xl border p-4 shadow-2xs space-y-3 flex flex-col justify-between transition ${
                        isHighlighted
                          ? 'border-[#0B5D32] ring-2 ring-[#0B5D32]/25'
                          : 'border-[#DCE5DC]'
                      }`}
                    >
                      <div className="space-y-3">
                        {/* Clean Card Header */}
                        <div className="space-y-2 pb-2.5 border-b border-[#EFF3EE]">
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="min-w-0 space-y-1.5">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs sm:text-sm font-black text-[#142018]">
                                  {isAr
                                    ? job.zoneNameAr || job.governorateNameAr
                                    : job.zoneNameEn || job.governorateNameEn}
                                </span>
                                <span
                                  dir="ltr"
                                  className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#F4F4EA] text-[#5F7164] border border-[#DCE5DC] whitespace-nowrap"
                                >
                                  {job.id}
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                                <span className="text-[#5F7164] font-bold">
                                  {isAr ? 'الطلب:' : 'Order:'}
                                </span>
                                <span dir="ltr" className="font-mono font-bold text-[#142018] whitespace-nowrap">
                                  {job.subOrderId}
                                </span>
                                {job.paymentMethod === 'cod' ? (
                                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">
                                    {isAr ? 'تحصيل كاش COD' : 'COD'}
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">
                                    {isAr ? 'طلب آجل (بدون تحصيل)' : 'Credit (No Cash)'}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="shrink-0 bg-[#EFF7F1] border border-[#B7DFC4] rounded-xl px-2.5 py-1.5 text-end">
                              <div className="text-[10px] text-[#4B6352] font-bold whitespace-nowrap">
                                {isAr ? 'عائد التوصيل' : 'Est. Payout'}
                              </div>
                              <div className="text-xs sm:text-sm font-black text-[#0B5D32] tabular-nums whitespace-nowrap">
                                {formatCurrency(job.estimatedPayoutIQD, currency, language)}
                              </div>
                            </div>
                          </div>

                          {renderFenceBadge(job)}
                        </div>

                        {/* Route summary */}
                        <div className="bg-[#F4F4EA] rounded-xl border border-[#DCE5DC] p-3 space-y-2 text-xs">
                          <div className="flex items-start gap-2">
                            <MapPin className="w-3.5 h-3.5 text-blue-700 shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <span className="text-[#5F7164] font-bold">
                                {isAr ? 'من المستودع: ' : 'Pickup: '}
                              </span>
                              <span className="font-black text-[#142018]">{job.pickup.name}</span>
                              <div className="text-[11px] text-[#5F7164] mt-0.5">
                                {job.pickup.city} — {job.pickup.address}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-start gap-2 pt-2 border-t border-dashed border-[#DCE5DC]">
                            <MapPin className="w-3.5 h-3.5 text-[#0B5D32] shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <span className="text-[#5F7164] font-bold">
                                {isAr ? 'إلى المتجر: ' : 'Dropoff: '}
                              </span>
                              <span className="font-black text-[#142018]">{job.dropoff.name}</span>
                              <div className="text-[11px] text-[#5F7164] mt-0.5">
                                {job.dropoff.city} — {job.dropoff.address}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Specs strip */}
                        <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                          <div className="bg-[#F4F4EA] rounded-xl p-2 border border-[#DCE5DC]">
                            <div className="text-[#5F7164] flex items-center justify-center gap-1">
                              <Boxes className="w-3 h-3 shrink-0" />
                              <span>{isAr ? 'الوحدات' : 'Units'}</span>
                            </div>
                            <div className="font-black text-[#142018] mt-0.5 tabular-nums whitespace-nowrap">
                              {job.unitsCount ?? job.totalUnits ?? 0} {isAr ? 'وحدة' : 'u'}
                            </div>
                          </div>
                          <div className="bg-[#F4F4EA] rounded-xl p-2 border border-[#DCE5DC]">
                            <div className="text-[#5F7164] flex items-center justify-center gap-1">
                              <Snowflake className="w-3 h-3 shrink-0" />
                              <span>{isAr ? 'الحفظ' : 'Temp'}</span>
                            </div>
                            <div className="font-black text-[#142018] mt-0.5">
                              {tempLabel(job.requiredTemperature)}
                            </div>
                          </div>
                          <div className="bg-[#F4F4EA] rounded-xl p-2 border border-[#DCE5DC]">
                            <div className="text-[#5F7164]">{isAr ? 'قيمة الطلب' : 'Order Total'}</div>
                            <div className="font-black text-[#142018] mt-0.5 tabular-nums whitespace-nowrap">
                              {formatCurrency(job.orderSubtotalIQD, currency, language)}
                            </div>
                          </div>
                        </div>

                        {/* Select driver / vehicle if company partner */}
                        {meData.mode === 'partner' && meData.drivers.length > 1 && job.canAccept && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                            <select
                              value={chosenDrvId}
                              onChange={(e) =>
                                setSelectedAcceptDriverByJob((prev) => ({
                                  ...prev,
                                  [job.id]: e.target.value
                                }))
                              }
                              className="bg-[#F4F4EA] border border-[#DCE5DC] rounded-xl px-2.5 py-2 font-bold text-[#142018]"
                            >
                              {meData.drivers.map((d) => (
                                <option key={d.id} value={d.id}>
                                  {d.name}
                                </option>
                              ))}
                            </select>
                            <select
                              value={chosenVehId}
                              onChange={(e) =>
                                setSelectedAcceptVehicleByJob((prev) => ({
                                  ...prev,
                                  [job.id]: e.target.value
                                }))
                              }
                              className="bg-[#F4F4EA] border border-[#DCE5DC] rounded-xl px-2.5 py-2 font-bold text-[#142018]"
                            >
                              {meData.vehicles.map((v) => (
                                <option key={v.id} value={v.id}>
                                  {v.plateNumber} ({v.capacityUnits} {isAr ? 'وحدة' : 'u'})
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {((isAr ? job.warningsAr : job.warningsEn) || job.warnings || []).length > 0 && (
                          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold space-y-0.5">
                            <div className="flex items-center gap-1 font-black">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                              <span>{isAr ? 'تنبيه سياج جغرافي:' : 'Geofence Warning:'}</span>
                            </div>
                            {((isAr ? job.warningsAr : job.warningsEn) || job.warnings || []).map((w, i) => (
                              <div key={i}>• {w}</div>
                            ))}
                          </div>
                        )}

                        {!job.canAccept && job.ineligibilityReasons && job.ineligibilityReasons.length > 0 && (
                          <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] font-bold space-y-0.5">
                            {job.ineligibilityReasons.map((r, i) => (
                              <div key={i}>• {r}</div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-[#EFF3EE]">
                        <a
                          href={buildMapsUrl(job)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[44px] px-3 rounded-xl border border-[#DCE5DC] bg-[#F4F4EA] hover:bg-[#EFF7F1] hover:border-[#0B5D32] text-xs font-bold text-[#142018] flex items-center justify-center gap-1.5"
                        >
                          <Navigation className="w-4 h-4 text-[#0B5D32]" />
                          <span>{isAr ? 'الخريطة' : 'Map'}</span>
                        </a>
                        <button
                          type="button"
                          disabled={!job.canAccept || actionBusyId === job.id}
                          onClick={() => handleAcceptJob(job)}
                          data-testid={`portal-accept-job-${job.id}`}
                          className="flex-1 min-h-[44px] rounded-xl bg-[#0B5D32] hover:bg-[#084726] disabled:bg-[#DCE5DC] disabled:text-[#5F7164] text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>
                            {actionBusyId === job.id
                              ? isAr
                                ? 'جارٍ القبول...'
                                : 'Accepting...'
                              : t.partnerPortalAcceptBtn}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 2: MY JOBS ================= */}
        {activeTab === 'mine' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-black text-[#142018]">
                {t.partnerPortalTabMine}
              </h2>
              <div className="flex bg-white border border-[#DCE5DC] rounded-2xl p-1 text-xs font-black">
                <button
                  type="button"
                  onClick={() => setMineFilter('active')}
                  className={`px-3 py-1.5 rounded-xl cursor-pointer transition ${
                    mineFilter === 'active' ? 'bg-[#0B5D32] text-white' : 'text-[#4B6352]'
                  }`}
                >
                  {isAr ? `النشطة (${activeJobs.length})` : `Active (${activeJobs.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setMineFilter('history')}
                  className={`px-3 py-1.5 rounded-xl cursor-pointer transition ${
                    mineFilter === 'history' ? 'bg-[#0B5D32] text-white' : 'text-[#4B6352]'
                  }`}
                >
                  {isAr ? `السجل (${historyJobs.length})` : `History (${historyJobs.length})`}
                </button>
              </div>
            </div>

            {displayedMineJobs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#DCE5DC] p-8 text-center space-y-2">
                <Truck className="w-10 h-10 text-[#B7DFC4] mx-auto" />
                <p className="text-sm font-black text-[#142018]">
                  {mineFilter === 'active'
                    ? isAr
                      ? 'لا توجد مهام نشطة حالياً'
                      : 'No active jobs currently assigned'
                    : isAr
                    ? 'لا توجد مهام مكتملة أو فاشلة في السجل'
                    : 'No completed or failed jobs in history'}
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {displayedMineJobs.map((job) => {
                  const statusMeta = JOB_STATUS_LABELS[job.status] || JOB_STATUS_LABELS.accepted;
                  const pinValue = pinInputs[job.id] || '';
                  const isActive = ACTIVE_JOB_STATUSES.includes(job.status);
                  const isExpanded = !!expandedJobIds[job.id];

                  return (
                    <div
                      key={job.id}
                      data-testid={`portal-my-job-${job.id}`}
                      className="bg-white rounded-2xl border border-[#DCE5DC] p-4 shadow-2xs space-y-3.5"
                    >
                      {/* Clean Card Header Row */}
                      <div className="space-y-2.5 pb-2.5 border-b border-[#EFF3EE]">
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="min-w-0 space-y-1.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`text-[11px] font-black px-2.5 py-0.5 rounded-full border whitespace-nowrap ${statusMeta.color}`}
                              >
                                {isAr ? statusMeta.ar : statusMeta.en}
                              </span>
                              <span
                                dir="ltr"
                                className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#F4F4EA] text-[#5F7164] border border-[#DCE5DC] whitespace-nowrap"
                              >
                                {job.id}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                              <span className="text-[#5F7164] font-bold">
                                {isAr ? 'رقم الطلب:' : 'Order:'}
                              </span>
                              <span dir="ltr" className="font-mono font-bold text-[#142018] whitespace-nowrap">
                                {job.subOrderId}
                              </span>
                              {job.paymentMethod === 'cod' && (
                                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">
                                  {isAr
                                    ? `تحصيل كاش: ${formatCurrency(job.orderSubtotalIQD, currency, language)}`
                                    : `Collect COD: ${formatCurrency(job.orderSubtotalIQD, currency, language)}`}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="shrink-0 bg-[#EFF7F1] border border-[#B7DFC4] rounded-xl px-2.5 py-1.5 text-end">
                            <div className="text-[10px] text-[#4B6352] font-bold whitespace-nowrap">
                              {isAr ? 'العائد' : 'Payout'}
                            </div>
                            <div className="text-xs sm:text-sm font-black text-[#0B5D32] tabular-nums whitespace-nowrap">
                              {formatCurrency(job.estimatedPayoutIQD, currency, language)}
                            </div>
                          </div>
                        </div>

                        {renderFenceBadge(job)}

                        {(job.assignedDriverName || job.assignedVehiclePlate) && (
                          <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                            {job.assignedDriverName && (
                              <span className="inline-flex items-center gap-1 bg-[#F4F4EA] border border-[#DCE5DC] rounded-lg px-2 py-1 font-bold text-[#142018]">
                                <UserCircle2 className="w-3.5 h-3.5 text-[#0B5D32] shrink-0" />
                                <span>{job.assignedDriverName}</span>
                              </span>
                            )}
                            {job.assignedVehiclePlate && (
                              <span
                                dir="ltr"
                                className="inline-flex items-center gap-1 bg-[#F4F4EA] border border-[#DCE5DC] rounded-lg px-2 py-1 font-mono font-bold text-[#142018] whitespace-nowrap"
                              >
                                <Truck className="w-3.5 h-3.5 text-[#0B5D32] shrink-0" />
                                <span>{job.assignedVehiclePlate}</span>
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Route Details + Direct Call / Maps */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                        <div className="bg-[#F4F4EA] rounded-xl border border-[#DCE5DC] p-3 flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[10px] font-black text-blue-700 uppercase">
                              {isAr ? '1. نقطة الاستلام (المورد)' : '1. Pickup Warehouse'}
                            </div>
                            <div className="font-black text-[#142018] mt-0.5">{job.pickup.name}</div>
                            <div className="text-[11px] text-[#5F7164]">
                              {job.pickup.city} — {job.pickup.address}
                            </div>
                          </div>
                          {job.pickup.phone && (
                            <a
                              href={`tel:${job.pickup.phone}`}
                              className="p-2 rounded-xl bg-white border border-[#DCE5DC] text-[#0B5D32] hover:bg-[#EFF7F1] shrink-0"
                              title={job.pickup.phone}
                            >
                              <Phone className="w-4 h-4" />
                            </a>
                          )}
                        </div>

                        <div className="bg-[#F4F4EA] rounded-xl border border-[#DCE5DC] p-3 flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[10px] font-black text-[#0B5D32] uppercase">
                              {isAr ? '2. نقطة التسليم (المتجر)' : '2. Dropoff Store'}
                            </div>
                            <div className="font-black text-[#142018] mt-0.5">{job.dropoff.name}</div>
                            <div className="text-[11px] text-[#5F7164]">
                              {job.dropoff.city} — {job.dropoff.address}
                            </div>
                          </div>
                          {job.dropoff.phone && (
                            <a
                              href={`tel:${job.dropoff.phone}`}
                              className="p-2 rounded-xl bg-white border border-[#DCE5DC] text-[#0B5D32] hover:bg-[#EFF7F1] shrink-0"
                              title={job.dropoff.phone}
                            >
                              <Phone className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Failure Notice if failed */}
                      {job.status === 'failed' && job.failure && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 space-y-1">
                          <div className="font-black flex items-center gap-1.5">
                            <XCircle className="w-4 h-4 shrink-0" />
                            <span>
                              {isAr ? 'سبب تعذر التوصيل:' : 'Failure Reason:'}{' '}
                              {FAILURE_REASONS.find((r) => r.code === job.failure?.reasonCode)?.[
                                isAr ? 'ar' : 'en'
                              ] || job.failure.reasonCode}
                            </span>
                          </div>
                          <p className="text-[11px]">{job.failure.note}</p>
                        </div>
                      )}

                      {/* Active Execution Controls */}
                      {isActive && (
                        <div className="pt-2 border-t border-[#EFF3EE] space-y-2.5">
                          {(job.status === 'assigned' || job.status === 'accepted') && (
                            <button
                              type="button"
                              disabled={actionBusyId === job.id}
                              onClick={() => handleJobStep(job, 'arrived-pickup')}
                              data-testid={`portal-step-arrived-pickup-${job.id}`}
                              className="w-full min-h-[46px] rounded-xl bg-[#0B5D32] hover:bg-[#084726] text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition"
                            >
                              <MapPin className="w-4 h-4" />
                              <span>
                                {isAr ? 'وصلت لمستودع المورد' : 'Arrived at Supplier Warehouse'}
                              </span>
                            </button>
                          )}

                          {job.status === 'at_pickup' && (
                            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2.5">
                              <div className="text-xs font-black text-amber-900">
                                {isAr
                                  ? 'أدخل رمز الاستلام من أمين المستودع (4 أرقام)'
                                  : 'Enter 4-digit Warehouse Pickup PIN'}
                              </div>
                              <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  maxLength={4}
                                  value={pinValue}
                                  onChange={(e) =>
                                    setPinInputs((prev) => ({
                                      ...prev,
                                      [job.id]: e.target.value.replace(/\D/g, '').slice(0, 4)
                                    }))
                                  }
                                  placeholder="••••"
                                  data-testid={`portal-pickup-pin-input-${job.id}`}
                                  className="sm:w-40 min-h-[44px] bg-white border border-amber-300 rounded-xl px-4 text-center font-mono text-base font-black tracking-widest focus:border-[#0B5D32] focus:outline-hidden"
                                />
                                <button
                                  type="button"
                                  disabled={actionBusyId === job.id || pinValue.length < 4}
                                  onClick={() =>
                                    handleJobStep(job, 'pickup', { pickupPin: pinValue })
                                  }
                                  data-testid={`portal-step-pickup-${job.id}`}
                                  className="flex-1 min-h-[44px] rounded-xl bg-[#0B5D32] hover:bg-[#084726] disabled:bg-[#DCE5DC] disabled:text-[#5F7164] text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                  <span>{t.partnerPortalPickupBtn}</span>
                                </button>
                              </div>
                            </div>
                          )}

                          {job.status === 'picked_up' && (
                            <button
                              type="button"
                              disabled={actionBusyId === job.id}
                              onClick={() => handleJobStep(job, 'start')}
                              data-testid={`portal-step-start-${job.id}`}
                              className="w-full min-h-[46px] rounded-xl bg-[#0B5D32] hover:bg-[#084726] text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <Truck className="w-4 h-4" />
                              <span>
                                {isAr ? 'بدء رحلة التوصيل إلى المتجر' : 'Start Delivery Trip'}
                              </span>
                            </button>
                          )}

                          {job.status === 'in_transit' && (
                            <button
                              type="button"
                              disabled={actionBusyId === job.id}
                              onClick={() => handleJobStep(job, 'arrived-dropoff')}
                              data-testid={`portal-step-arrived-dropoff-${job.id}`}
                              className="w-full min-h-[46px] rounded-xl bg-[#0B5D32] hover:bg-[#084726] text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <MapPin className="w-4 h-4" />
                              <span>
                                {isAr ? 'وصلت لموقع المتجر' : 'Arrived at Store Location'}
                              </span>
                            </button>
                          )}

                          {job.status === 'at_dropoff' && (
                            <div className="bg-[#EFF7F1] border border-[#B7DFC4] rounded-xl p-3 space-y-2.5">
                              <div className="text-xs font-black text-[#0B5D32]">
                                {isAr
                                  ? 'أدخل رمز استلام التاجر (4 أرقام) لإتمام التسليم'
                                  : 'Enter 4-digit Store Delivery PIN to Complete'}
                              </div>
                              <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  maxLength={4}
                                  value={pinValue}
                                  onChange={(e) =>
                                    setPinInputs((prev) => ({
                                      ...prev,
                                      [job.id]: e.target.value.replace(/\D/g, '').slice(0, 4)
                                    }))
                                  }
                                  placeholder="••••"
                                  data-testid={`portal-delivery-pin-input-${job.id}`}
                                  className="sm:w-40 min-h-[44px] bg-white border border-[#B7DFC4] rounded-xl px-4 text-center font-mono text-base font-black tracking-widest focus:border-[#0B5D32] focus:outline-hidden"
                                />
                                <button
                                  type="button"
                                  disabled={actionBusyId === job.id || pinValue.length < 4}
                                  onClick={() =>
                                    handleJobStep(job, 'deliver', { deliveryPin: pinValue })
                                  }
                                  data-testid={`portal-step-deliver-${job.id}`}
                                  className="flex-1 min-h-[44px] rounded-xl bg-[#0B5D32] hover:bg-[#084726] disabled:bg-[#DCE5DC] disabled:text-[#5F7164] text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                                >
                                  <ShieldCheck className="w-4 h-4" />
                                  <span>{t.partnerPortalDeliverBtn}</span>
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Secondary actions row */}
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2 flex-wrap">
                              <a
                                href={buildMapsUrl(job)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-h-[40px] px-3 rounded-xl border border-[#DCE5DC] bg-[#F4F4EA] hover:bg-[#EFF7F1] text-xs font-bold text-[#142018] inline-flex items-center gap-1.5"
                              >
                                <Navigation className="w-3.5 h-3.5 text-[#0B5D32]" />
                                <span>{t.partnerPortalMapsBtn}</span>
                              </a>
                              <button
                                type="button"
                                data-testid={`portal-job-show-on-map-${job.id}`}
                                onClick={() => setMapModalConfig({ mode: 'single_job', job })}
                                className="min-h-[40px] px-3 rounded-xl border border-[#B7DFC4] bg-[#EFF7F1] hover:bg-[#EBF4EE] text-xs font-black text-[#0B5D32] inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <MapIcon className="w-3.5 h-3.5" />
                                <span>{t.partnerPortalShowOnMapBtn}</span>
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setFailingJob(job);
                                setFailReasonCode('store_closed');
                                setFailNote('');
                              }}
                              data-testid={`portal-fail-btn-${job.id}`}
                              className="min-h-[40px] px-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-black text-red-700 inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>{t.partnerPortalFailBtn}</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Expandable Items & Timeline */}
                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedJobIds((prev) => ({ ...prev, [job.id]: !prev[job.id] }))
                          }
                          className="text-xs font-bold text-[#5F7164] hover:text-[#142018] inline-flex items-center gap-1 cursor-pointer"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {isAr
                              ? `تفاصيل الأصناف (${job.itemsSummary?.length || 0}) وسجل الحالات`
                              : `Items (${job.itemsSummary?.length || 0}) & Timeline`}
                          </span>
                        </button>

                        {isExpanded && (
                          <div className="mt-2.5 pt-2.5 border-t border-dashed border-[#DCE5DC] grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                            <div className="space-y-1.5">
                              <div className="font-black text-[#142018]">
                                {isAr ? 'محتويات الشحنة:' : 'Shipment Contents:'}
                              </div>
                              {(job.itemsSummary || []).map((item, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center justify-between bg-[#F4F4EA] px-2.5 py-1.5 rounded-lg border border-[#DCE5DC]"
                                >
                                  <span className="font-bold text-[#142018]">
                                    {isAr ? item.productNameAr : item.productNameEn || item.productNameAr}
                                  </span>
                                  <span className="font-mono font-black text-[#0B5D32]">
                                    × {item.quantity}
                                  </span>
                                </div>
                              ))}
                            </div>

                            <div className="space-y-1.5">
                              <div className="font-black text-[#142018]">
                                {isAr ? 'التسلسل الزمني:' : 'Timeline:'}
                              </div>
                              {job.history.map((h, idx) => (
                                <div key={idx} className="text-[11px] text-[#5F7164] flex items-start gap-1.5">
                                  <Clock className="w-3 h-3 mt-0.5 shrink-0 text-[#0B5D32]" />
                                  <div>
                                    <span className="font-bold text-[#142018]">{h.actorName}:</span>{' '}
                                    <span>{h.note || h.status}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 3: EARNINGS ================= */}
        {activeTab === 'earnings' && (
          <div className="space-y-4">
            <h2 className="text-sm sm:text-base font-black text-[#142018]">
              {t.partnerPortalTabEarnings}
            </h2>

            {earnings && (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {/* Featured Dark Green Store-style Earnings Card */}
                  <div className="rounded-2xl bg-[#0B5D32] text-white p-3.5 shadow-xs">
                    <div className="text-[11px] font-bold text-[#A7F3D0]">
                      {isAr ? 'إجمالي الأرباح المقدرة' : 'Total Est. Earnings'}
                    </div>
                    <div className="text-base sm:text-lg font-black text-[#FFE600] mt-1 tabular-nums">
                      {formatCurrency(earnings.totalEstimatedPayoutIQD, currency, language)}
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#DCE5DC] p-3.5 shadow-2xs">
                    <div className="text-[11px] font-bold text-[#5F7164]">
                      {isAr ? 'أرباح اليوم' : "Today's Payout"}
                    </div>
                    <div className="text-base sm:text-lg font-black text-[#142018] mt-1 tabular-nums">
                      {formatCurrency(earnings.todayPayoutIQD, currency, language)}
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#DCE5DC] p-3.5 shadow-2xs">
                    <div className="text-[11px] font-bold text-[#5F7164]">
                      {isAr ? 'المهام المكتملة' : 'Delivered Jobs'}
                    </div>
                    <div className="text-base sm:text-lg font-black text-[#142018] mt-1 tabular-nums">
                      {earnings.totalDeliveredCount}
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#DCE5DC] p-3.5 shadow-2xs">
                    <div className="text-[11px] font-bold text-[#5F7164]">
                      {isAr ? 'عهدة الكاش (COD)' : 'COD Cash Custody'}
                    </div>
                    <div className="text-base sm:text-lg font-black text-amber-700 mt-1 tabular-nums">
                      {formatCurrency(earnings.cashOnHandIQD, currency, language)}
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h3 className="text-xs sm:text-sm font-black text-[#142018]">
                      {isAr ? 'المهام المسلمة مؤخراً' : 'Recently Completed Deliveries'}
                    </h3>
                    <span className="text-[11px] font-bold text-[#5F7164]">
                      {isAr
                        ? `عمولة المنصة: ${earnings.commissionPercent}% • COD للشركاء: ${
                            earnings.codAllowedForPartners ? 'مفعل' : 'غير مفعل'
                          }`
                        : `Platform Fee: ${earnings.commissionPercent}% • Partner COD: ${
                            earnings.codAllowedForPartners ? 'Enabled' : 'Disabled'
                          }`}
                    </span>
                  </div>

                  {earnings.recentJobs.length === 0 ? (
                    <div className="text-xs text-[#5F7164] py-4 text-center">
                      {isAr ? 'لا توجد مهام مكتملة بعد' : 'No completed deliveries yet'}
                    </div>
                  ) : (
                    <div className="divide-y divide-[#EFF3EE]">
                      {earnings.recentJobs.map((rj) => (
                        <div key={rj.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <div className="font-black text-[#142018]">
                              {rj.pickupName} ← {rj.dropoffName}
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-[#5F7164] mt-0.5">
                              <span>{rj.dropoffCity}</span>
                              <span>•</span>
                              <span dir="ltr" className="font-mono">{rj.subOrderId}</span>
                            </div>
                          </div>
                          <div className="text-end shrink-0">
                            <div className="font-black text-[#0B5D32] tabular-nums whitespace-nowrap">
                              {formatCurrency(rj.estimatedPayoutIQD, currency, language)}
                            </div>
                            <div className="text-[10px] text-[#5F7164]">
                              {rj.paymentMethod === 'cod' ? 'COD' : isAr ? 'آجل' : 'Credit'}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* ================= TAB 4: ACCOUNT ================= */}
        {activeTab === 'account' && (
          <div className="space-y-4">
            <h2 className="text-sm sm:text-base font-black text-[#142018]">
              {t.partnerPortalTabAccount}
            </h2>

            {meData.partner && (
              <div className="rounded-2xl bg-[#0B5D32] text-white p-4 space-y-2.5 text-xs shadow-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                      <Truck className="w-5 h-5 text-[#FFE600]" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-black text-sm text-white leading-snug">
                        {meData.partner.name}
                      </div>
                      <div className="text-[#A7F3D0] flex items-center gap-1.5 flex-wrap mt-0.5">
                        <span>{meData.partner.governorateNameAr} — {meData.partner.city}</span>
                        <span>•</span>
                        <span dir="ltr" className="font-mono text-[#FFE600] whitespace-nowrap">
                          {meData.partner.registrationCode}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[#A7F3D0] border border-white/20 font-black text-[11px] shrink-0 whitespace-nowrap">
                    {formatAccountStatus(meData.partner.accountStatus)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(meData.partner.serviceZoneNames || []).map((zn: any, i: number) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold text-white"
                    >
                      {isAr ? zn.nameAr : zn.nameEn}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Drivers Roster */}
            <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4 space-y-2.5">
              <h3 className="text-xs sm:text-sm font-black text-[#142018]">
                {isAr ? `السائقون المرتبطون (${meData.drivers.length})` : `Drivers (${meData.drivers.length})`}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {meData.drivers.map((d) => (
                  <div
                    key={d.id}
                    className="p-3 rounded-xl bg-[#F4F4EA] border border-[#DCE5DC] flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-black text-[#142018]">{d.name}</div>
                      <div
                        dir="ltr"
                        className="text-[11px] text-[#5F7164] font-mono flex items-center justify-end gap-1.5 flex-wrap mt-0.5"
                      >
                        <span className="whitespace-nowrap">{d.phone}</span>
                        <span>•</span>
                        <span className="whitespace-nowrap font-bold text-[#142018]">{d.licenseNo}</span>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black border shrink-0 whitespace-nowrap ${
                        d.availability === 'offline'
                          ? 'bg-white text-[#5F7164] border-[#DCE5DC]'
                          : 'bg-[#EFF7F1] text-[#0B5D32] border-[#B7DFC4]'
                      }`}
                    >
                      {d.availability === 'offline' ? t.partnerPortalOffline : t.partnerPortalOnline}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Vehicles Roster */}
            <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4 space-y-2.5">
              <h3 className="text-xs sm:text-sm font-black text-[#142018]">
                {isAr ? `المركبات (${(meData.vehicles || []).length})` : `Vehicles (${(meData.vehicles || []).length})`}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {(meData.vehicles || []).map((v) => (
                  <div
                    key={v.id}
                    className="p-3 rounded-xl bg-[#F4F4EA] border border-[#DCE5DC] space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span dir="ltr" className="font-mono font-black text-[#142018] whitespace-nowrap">
                        {v.plateNumber}
                      </span>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#EFF7F1] text-[#0B5D32] border border-[#B7DFC4] whitespace-nowrap">
                        {formatVehicleClass(v.vehicleClass)}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5F7164]">
                      {v.makeModel || v.brandModel || '—'} • {v.capacityUnits} {isAr ? 'وحدة' : 'units'} •{' '}
                      {(v.temperatureSupport || v.supportedTemperatures || [])
                        .map((tp: 'ambient' | 'chilled' | 'frozen') => tempLabel(tp))
                        .join('، ') || '—'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* My Work Zones (Geofences assigned to this partner / driver / vehicles) */}
            <div
              data-testid="portal-my-work-zones"
              className="bg-white rounded-2xl border border-[#DCE5DC] p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-black text-[#142018] flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#0B5D32]" />
                  <span>
                    {t.partnerPortalMyWorkZonesTitle} ({myFences.length})
                  </span>
                </h3>
                {myFences.length > 0 && (
                  <button
                    type="button"
                    data-testid="portal-zones-show-all-map"
                    onClick={() =>
                      setMapModalConfig({ mode: 'fences_overview', fenceId: myFences[0].id })
                    }
                    className="px-3 py-1.5 rounded-xl border border-[#B7DFC4] bg-[#EFF7F1] hover:bg-[#EBF4EE] text-[11px] font-black text-[#0B5D32] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <MapIcon className="w-3.5 h-3.5" />
                    <span>{t.partnerPortalShowOnMapBtn}</span>
                  </button>
                )}
              </div>

              {myFences.length === 0 ? (
                <div
                  data-testid="portal-no-work-zones"
                  className="p-5 rounded-xl bg-[#F4F4EA] border border-dashed border-[#DCE5DC] text-center space-y-1"
                >
                  <Compass className="w-7 h-7 text-[#B7DFC4] mx-auto" />
                  <div className="text-xs font-black text-[#142018]">
                    {t.partnerPortalNoWorkZones}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {myFences.map((fence) => {
                    const purposeLabel =
                      fence.purpose === 'supplier_exclusive'
                        ? isAr
                          ? 'توزيع حصري للمورد'
                          : 'Supplier Exclusive'
                        : fence.purpose === 'restricted'
                        ? isAr
                          ? 'منطقة مقيدة'
                          : 'Restricted'
                        : fence.purpose === 'governorate'
                        ? isAr
                          ? 'نطاق محافظة'
                          : 'Governorate'
                        : isAr
                        ? 'نطاق توصيل'
                        : 'Delivery Zone';
                    const enforcementLabel =
                      fence.enforcement === 'strict_block'
                        ? isAr
                          ? 'إلزامي صارم'
                          : 'Strict'
                        : isAr
                        ? 'تنبيه فقط'
                        : 'Warning Only';

                    return (
                      <div
                        key={fence.id}
                        data-testid={`portal-work-zone-${fence.id}`}
                        className="p-3 rounded-xl bg-[#F4F4EA] border border-[#DCE5DC] space-y-2 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-3 h-3 rounded-full shrink-0"
                              style={{ backgroundColor: fence.color || '#0B5D32' }}
                            />
                            <span className="font-black text-[#142018] truncate">
                              {isAr ? fence.nameAr : fence.nameEn}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-[#5F7164] shrink-0">
                            {fence.areaKm2} {isAr ? 'كم²' : 'km²'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
                          <span className="px-2 py-0.5 rounded-full bg-white border border-[#DCE5DC] font-bold text-[#142018]">
                            {purposeLabel}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full border font-black ${
                              fence.enforcement === 'strict_block'
                                ? 'bg-red-50 text-red-700 border-red-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {enforcementLabel}
                          </span>
                        </div>

                        <div className="pt-1 flex justify-end">
                          <button
                            type="button"
                            data-testid={`portal-zone-show-map-${fence.id}`}
                            onClick={() =>
                              setMapModalConfig({ mode: 'fences_overview', fenceId: fence.id })
                            }
                            className="px-3 py-1.5 rounded-xl border border-[#DCE5DC] bg-white hover:bg-[#EFF7F1] hover:border-[#0B5D32] text-[11px] font-black text-[#0B5D32] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <MapIcon className="w-3.5 h-3.5" />
                            <span>{t.partnerPortalShowOnMapBtn}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#DCE5DC] grid grid-cols-4 h-16 px-1">
        {[
          {
            id: 'available' as PortalTab,
            label: isAr ? 'المتاحة' : 'Open',
            count: availableJobs.length,
            icon: Package
          },
          {
            id: 'mine' as PortalTab,
            label: isAr ? 'مهامي' : 'Mine',
            count: activeJobs.length,
            icon: Truck
          },
          {
            id: 'earnings' as PortalTab,
            label: isAr ? 'المستحقات' : 'Pay',
            icon: Wallet
          },
          {
            id: 'account' as PortalTab,
            label: isAr ? 'حسابي' : 'Account',
            icon: UserCircle2
          }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 relative cursor-pointer ${
                active ? 'text-[#0B5D32]' : 'text-[#5F7164]'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span className="absolute -top-1.5 -end-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#0B5D32] text-[#FFE600] text-[9px] font-black flex items-center justify-center">
                    {tab.count}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-black">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Fail Delivery Modal */}
      {failingJob && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-[#F4F4EA] rounded-3xl border border-[#DCE5DC] max-w-md w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-black text-red-700 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                <span>{t.partnerPortalFailBtn}</span>
              </h3>
              <button
                type="button"
                onClick={() => setFailingJob(null)}
                className="w-8 h-8 rounded-full bg-white border border-[#DCE5DC] text-[#5F7164] hover:text-[#142018] flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmFail} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#142018] mb-1">
                  {isAr ? 'سبب تعذر التسليم:' : 'Failure Reason:'}
                </label>
                <select
                  value={failReasonCode}
                  onChange={(e) => setFailReasonCode(e.target.value as DeliveryJobFailureReasonCode)}
                  data-testid="portal-fail-reason-select"
                  className="w-full bg-white border border-[#DCE5DC] rounded-xl p-2.5 font-bold text-[#142018]"
                >
                  {FAILURE_REASONS.map((r) => (
                    <option key={r.code} value={r.code}>
                      {isAr ? r.ar : r.en}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#142018] mb-1">
                  {isAr ? 'ملاحظات السائق (إلزامية):' : 'Driver Note (required):'}
                </label>
                <textarea
                  rows={3}
                  required
                  value={failNote}
                  onChange={(e) => setFailNote(e.target.value)}
                  placeholder={
                    isAr
                      ? 'مثال: المحل مغلق ولم يتم الرد على الهاتف...'
                      : 'e.g. Store closed, no answer on phone...'
                  }
                  data-testid="portal-fail-note-input"
                  className="w-full bg-white border border-[#DCE5DC] rounded-xl p-2.5 text-[#142018] focus:border-[#0B5D32] focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFailingJob(null)}
                  className="px-4 py-2.5 rounded-xl bg-white border border-[#DCE5DC] font-bold text-[#4B6352] cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={actionBusyId === failingJob.id}
                  data-testid="portal-fail-submit-btn"
                  className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black cursor-pointer"
                >
                  {isAr ? 'تأكيد تسجيل الفشل' : 'Submit Failure Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Lazy-Loaded Geofence & Job Map Modal */}
      {mapModalConfig && (
        <div
          data-testid="portal-map-modal"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-3 sm:p-5"
        >
          <div className="bg-[#F4F4EA] rounded-3xl border border-[#DCE5DC] max-w-3xl w-full p-4 sm:p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#0B5D32] text-[#FFE600] flex items-center justify-center shrink-0">
                  <MapIcon className="w-4 h-4" />
                </div>
                <h3 className="text-sm sm:text-base font-black text-[#142018] truncate">
                  {mapModalConfig.mode === 'single_job'
                    ? `${isAr ? 'خريطة المهمة' : 'Job Map'} • ${mapModalConfig.job.id}`
                    : t.partnerPortalMyWorkZonesTitle}
                </h3>
              </div>
              <button
                type="button"
                data-testid="portal-map-modal-close"
                onClick={() => setMapModalConfig(null)}
                className="p-2 rounded-full bg-white border border-[#DCE5DC] text-[#5F7164] hover:text-[#142018] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <Suspense
              fallback={
                <div className="w-full h-72 bg-white rounded-2xl border border-[#DCE5DC] flex items-center justify-center text-xs font-bold text-[#5F7164] gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-[#0B5D32]" />
                  <span>{isAr ? 'جاري تحميل الخريطة...' : 'Loading map...'}</span>
                </div>
              }
            >
              <LazyPortalFencesMap
                mode={mapModalConfig.mode}
                language={language}
                currency={currency}
                fences={myFences}
                focusedJob={mapModalConfig.mode === 'single_job' ? mapModalConfig.job : null}
                selectedFenceId={
                  mapModalConfig.mode === 'fences_overview' ? mapModalConfig.fenceId : null
                }
                driverCoords={driverCoords}
                onRequestMyLocation={requestBrowserGeolocation}
                buildExternalMapsUrl={buildMapsUrl as any}
              />
            </Suspense>
          </div>
        </div>
      )}
    </div>
  );
};
