import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileText,
  Globe,
  Info,
  MapPin,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Truck,
  UserCheck
} from 'lucide-react';
import {
  DeliveryPartnerType,
  DeliveryVehicleClass,
  Language,
  VehicleTemperatureType
} from '../types/index.ts';
import {
  VEHICLE_CLASS_LABELS,
  VEHICLE_CLASS_ORDER
} from '../../shared/deliveryRules.ts';
import { translations } from '../utils/translations.ts';

interface GeoZoneSimple {
  id: string;
  governorateId: string;
  nameAr: string;
  nameEn: string;
}

interface GeoGovHierarchy {
  id: string;
  nameAr: string;
  nameEn: string;
  deliveryZones: GeoZoneSimple[];
}

interface VehicleDraft {
  vehicleClass: DeliveryVehicleClass;
  plateNumber: string;
  makeModel: string;
  capacityUnits: number;
  temperatureSupport: VehicleTemperatureType[];
}

interface PartnerRegistrationViewProps {
  language?: Language;
  onLanguageChange?: (lang: Language) => void;
  onBack: () => void;
}

const DEFAULT_CLASS_CAPACITY: Record<DeliveryVehicleClass, number> = {
  motorcycle: 12,
  pickup: 35,
  small_truck: 90,
  medium_truck: 300,
  refrigerated_truck: 250
};

export const PartnerRegistrationView: React.FC<PartnerRegistrationViewProps> = ({
  language = 'ar',
  onLanguageChange,
  onBack
}) => {
  const isAr = language === 'ar';
  const t = translations[language];
  const BackIcon = isAr ? ArrowRight : ArrowLeft;

  const [mode, setMode] = useState<'apply' | 'status'>('apply');
  const [governorates, setGovernorates] = useState<GeoGovHierarchy[]>([]);

  // Registration Form State
  const [partnerType, setPartnerType] = useState<DeliveryPartnerType>('individual');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorateId, setGovernorateId] = useState('gov_najaf');
  const [serviceZoneIds, setServiceZoneIds] = useState<string[]>([]);
  const [vehicles, setVehicles] = useState<VehicleDraft[]>([
    {
      vehicleClass: 'pickup',
      plateNumber: '',
      makeModel: '',
      capacityUnits: 35,
      temperatureSupport: ['ambient']
    }
  ]);
  const [docDeclarations, setDocDeclarations] = useState({
    driver_license: true,
    vehicle_registration: true,
    insurance: false,
    vehicle_inspection: false
  });
  const [payoutMethod, setPayoutMethod] = useState<'cash' | 'bank' | 'zaincash'>('zaincash');
  const [payoutRef, setPayoutRef] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    registrationCode: string;
    phone: string;
    createdAt: string;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Status Inquiry State
  const [statusPhone, setStatusPhone] = useState('');
  const [statusCode, setStatusCode] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusResult, setStatusResult] = useState<{
    registrationCode: string;
    type: DeliveryPartnerType;
    status: string;
    statusReason?: string;
    createdAt: string;
    statusChangedAt?: string;
  } | null>(null);

  useEffect(() => {
    fetch('/api/geo/governorates')
      .then((r) => r.json())
      .then((json) => {
        if (json?.success && Array.isArray(json.data)) {
          setGovernorates(json.data);
          const firstGov =
            json.data.find((g: GeoGovHierarchy) => g.id === 'gov_najaf') || json.data[0];
          if (firstGov) {
            setGovernorateId(firstGov.id);
            if (firstGov.deliveryZones?.length > 0) {
              setServiceZoneIds([firstGov.deliveryZones[0].id]);
            }
          }
        }
      })
      .catch(() => {});
  }, []);

  const currentZones = useMemo(() => {
    const gov = governorates.find((g) => g.id === governorateId);
    return gov?.deliveryZones || [];
  }, [governorates, governorateId]);

  const handleGovernorateChange = (nextGovId: string) => {
    setGovernorateId(nextGovId);
    const gov = governorates.find((g) => g.id === nextGovId);
    setServiceZoneIds(gov?.deliveryZones?.[0] ? [gov.deliveryZones[0].id] : []);
  };

  const toggleZone = (zid: string) => {
    setServiceZoneIds((prev) =>
      prev.includes(zid) ? prev.filter((id) => id !== zid) : [...prev, zid]
    );
  };

  const updateVehicle = (idx: number, patch: Partial<VehicleDraft>) => {
    setVehicles((prev) =>
      prev.map((v, i) => {
        if (i !== idx) return v;
        const next = { ...v, ...patch };
        if (patch.vehicleClass) {
          next.capacityUnits = DEFAULT_CLASS_CAPACITY[patch.vehicleClass];
          if (patch.vehicleClass === 'refrigerated_truck') {
            next.temperatureSupport = ['ambient', 'chilled', 'frozen'];
          }
        }
        return next;
      })
    );
  };

  const toggleVehicleTemp = (idx: number, temp: VehicleTemperatureType) => {
    setVehicles((prev) =>
      prev.map((v, i) => {
        if (i !== idx) return v;
        const exists = v.temperatureSupport.includes(temp);
        const nextTemps = exists
          ? v.temperatureSupport.filter((x) => x !== temp)
          : [...v.temperatureSupport, temp];
        return {
          ...v,
          temperatureSupport: nextTemps.length > 0 ? nextTemps : ['ambient']
        };
      })
    );
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (serviceZoneIds.length === 0) {
      setSubmitError(t.partnerRegSelectZoneErr);
      return;
    }
    if (!acceptedTerms) {
      setSubmitError(t.partnerRegAcceptTermsErr);
      return;
    }

    setSubmitting(true);
    try {
      const gov = governorates.find((g) => g.id === governorateId);
      const res = await fetch('/api/delivery/partners/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: partnerType,
          name,
          phone,
          city: gov?.nameAr || '',
          governorateId,
          serviceZoneIds,
          vehicles,
          docDeclarations,
          payoutAccount: {
            method: payoutMethod,
            accountRef: payoutRef.trim() || undefined
          },
          acceptedTerms
        })
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || t.error);
      }
      setSubmittedResult({
        registrationCode: json.data.registrationCode,
        phone,
        createdAt: json.data.createdAt
      });
    } catch (err: any) {
      setSubmitError(err?.message || t.error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusError(null);
    setStatusResult(null);
    setStatusLoading(true);
    try {
      const params = new URLSearchParams({
        phone: statusPhone.trim(),
        code: statusCode.trim()
      });
      const res = await fetch(`/api/delivery/partners/status?${params.toString()}`);
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || t.error);
      }
      setStatusResult(json.data);
    } catch (err: any) {
      setStatusError(err?.message || t.error);
    } finally {
      setStatusLoading(false);
    }
  };

  const getStatusDisplay = (status: string) => {
    const map: Record<string, { cls: string; label: string }> = {
      pending: {
        cls: 'bg-amber-50 text-amber-800 border-amber-200',
        label: t.partnerRegStatusPending
      },
      active: {
        cls: 'bg-[#EFF7F1] text-[#0B5D32] border-[#B7DFC4]',
        label: t.partnerRegStatusActive
      },
      rejected: {
        cls: 'bg-red-50 text-red-700 border-red-200',
        label: t.partnerRegStatusRejected
      },
      suspended: {
        cls: 'bg-red-50 text-red-700 border-red-200',
        label: t.partnerRegStatusSuspended
      },
      archived: {
        cls: 'bg-gray-100 text-gray-700 border-gray-200',
        label: t.partnerRegStatusArchived
      }
    };
    return map[status] || { cls: 'bg-gray-100 text-gray-700 border-gray-200', label: status };
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#F4F4EA] text-[#142018] py-6 px-4 sm:px-6 lg:px-8 font-brand"
    >
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#DCE5DC] bg-white hover:border-[#0B5D32] text-xs font-black text-[#142018] shadow-2xs cursor-pointer min-h-[40px]"
          >
            <BackIcon className="w-4 h-4 text-[#0B5D32]" />
            <span>{t.partnerRegBackBtn}</span>
          </button>

          {onLanguageChange && (
            <button
              type="button"
              onClick={() => onLanguageChange(isAr ? 'en' : 'ar')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#DCE5DC] bg-white hover:border-[#0B5D32] text-xs font-black text-[#142018] shadow-2xs cursor-pointer min-h-[40px]"
            >
              <Globe className="w-3.5 h-3.5 text-[#0B5D32]" />
              <span>{isAr ? 'English' : 'عربي'}</span>
            </button>
          )}
        </div>

        {/* Store-style Deep Green Identity Card */}
        <div className="rounded-2xl bg-[#0B5D32] text-white p-4 sm:p-5 shadow-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6 text-[#FFE600]" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-black text-white leading-tight">
                {t.partnerRegTitle}
              </h1>
              <p className="text-xs text-[#A7F3D0] mt-0.5 leading-relaxed">
                {t.partnerRegSubtitle}
              </p>
            </div>
          </div>
          <div className="hidden sm:flex flex-col items-end bg-white/15 border border-white/20 rounded-xl px-3 py-1.5 shrink-0">
            <span className="text-[10px] font-bold text-[#A7F3D0]">
              {t.partnerRegBadgeTitle}
            </span>
            <span className="text-xs font-black text-[#FFE600]">
              {t.partnerRegBadgeSubtitle}
            </span>
          </div>
        </div>

        {/* Segmented Tab Switcher (Store Drawer Motif) */}
        <div className="bg-white border border-[#DCE5DC] rounded-2xl p-1 flex items-center gap-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setMode('apply')}
            className={`flex-1 min-h-[42px] py-2 px-3 rounded-xl text-xs font-black transition cursor-pointer ${
              mode === 'apply'
                ? 'bg-[#0B5D32] text-white shadow-xs'
                : 'text-[#4B6352] hover:bg-[#EFF7F1]'
            }`}
          >
            {t.partnerRegTabApply}
          </button>
          <button
            type="button"
            onClick={() => setMode('status')}
            className={`flex-1 min-h-[42px] py-2 px-3 rounded-xl text-xs font-black transition cursor-pointer ${
              mode === 'status'
                ? 'bg-[#0B5D32] text-white shadow-xs'
                : 'text-[#4B6352] hover:bg-[#EFF7F1]'
            }`}
          >
            {t.partnerRegTabStatus}
          </button>
        </div>

        {/* ================= MODE 1: APPLY ================= */}
        {mode === 'apply' && (
          <>
            {submittedResult ? (
              <div className="bg-white rounded-2xl border border-[#DCE5DC] p-6 shadow-xs text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#0B5D32] text-[#FFE600] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-[#142018]">
                    {t.partnerRegSubmittedTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5F7164] mt-1">
                    {t.partnerRegSubmittedDesc}
                  </p>
                </div>

                <div className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#F4F4EA] border border-[#DCE5DC]">
                  <span className="text-xs font-bold text-[#5F7164]">
                    {t.partnerRegTrackingCodeLabel}
                  </span>
                  <span className="text-lg font-mono font-black text-[#0B5D32]">
                    {submittedResult.registrationCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(submittedResult.registrationCode);
                      setCopiedCode(true);
                      setTimeout(() => setCopiedCode(false), 1800);
                    }}
                    className="p-1.5 rounded-lg bg-white border border-[#DCE5DC] hover:border-[#0B5D32] cursor-pointer"
                    title={t.partnerRegCopyCodeTitle}
                  >
                    {copiedCode ? (
                      <Check className="w-4 h-4 text-[#0B5D32]" />
                    ) : (
                      <Copy className="w-4 h-4 text-[#4B6352]" />
                    )}
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStatusPhone(submittedResult.phone);
                      setStatusCode(submittedResult.registrationCode);
                      setMode('status');
                    }}
                    className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0B5D32] hover:bg-[#084726] text-white text-xs font-black cursor-pointer"
                  >
                    {t.partnerRegTrackNowBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedResult(null);
                      setName('');
                      setPhone('');
                      setAcceptedTerms(false);
                    }}
                    className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl border border-[#DCE5DC] bg-white hover:bg-[#F4F4EA] text-xs font-bold text-[#4B6352] cursor-pointer"
                  >
                    {t.partnerRegSubmitAnotherBtn}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitApplication}
                className="bg-white rounded-2xl border border-[#DCE5DC] p-5 sm:p-6 shadow-xs space-y-5 text-xs"
              >
                {submitError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-bold">
                    {submitError}
                  </div>
                )}

                {/* Partner Type */}
                <div className="space-y-2">
                  <label className="block font-black text-[#142018]">
                    {t.partnerRegTypeLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        {
                          id: 'individual',
                          label: t.partnerRegTypeIndividual
                        },
                        {
                          id: 'company',
                          label: t.partnerRegTypeCompany
                        }
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPartnerType(opt.id)}
                        className={`p-3 rounded-xl border text-start font-bold transition cursor-pointer ${
                          partnerType === opt.id
                            ? 'border-[#0B5D32] bg-[#EFF7F1] text-[#0B5D32]'
                            : 'border-[#DCE5DC] bg-[#F4F4EA] text-[#4B6352] hover:bg-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Identity & Contact */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#4B6352] mb-1">
                      {partnerType === 'company'
                        ? t.partnerRegCompanyNameLabel
                        : t.partnerRegFullNameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.partnerRegNamePlaceholder}
                      className="w-full rounded-xl border border-[#DCE5DC] bg-[#F4F4EA] text-[#142018] focus:bg-white focus:border-[#0B5D32] focus:outline-hidden px-3 py-2.5 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#4B6352] mb-1">
                      {t.partnerRegPhoneLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0780 123 4567"
                      className="w-full rounded-xl border border-[#DCE5DC] bg-[#F4F4EA] text-[#142018] focus:bg-white focus:border-[#0B5D32] focus:outline-hidden px-3 py-2.5 font-mono"
                    />
                  </div>
                </div>

                {/* Governorate & Service Zones */}
                <div className="space-y-2.5">
                  <div>
                    <label className="block font-bold text-[#4B6352] mb-1">
                      {t.partnerRegGovernorateLabel}
                    </label>
                    <select
                      value={governorateId}
                      onChange={(e) => handleGovernorateChange(e.target.value)}
                      className="w-full rounded-xl border border-[#DCE5DC] bg-[#F4F4EA] text-[#142018] focus:bg-white focus:border-[#0B5D32] focus:outline-hidden px-3 py-2.5 font-bold"
                    >
                      {governorates.map((g) => (
                        <option key={g.id} value={g.id}>
                          {isAr ? g.nameAr : g.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-[#4B6352] mb-1.5">
                      {t.partnerRegZonesLabel}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {currentZones.map((z) => {
                        const checked = serviceZoneIds.includes(z.id);
                        return (
                          <button
                            key={z.id}
                            type="button"
                            onClick={() => toggleZone(z.id)}
                            className={`px-3 py-1.5 rounded-xl border font-bold transition cursor-pointer ${
                              checked
                                ? 'bg-[#0B5D32] text-white border-[#0B5D32]'
                                : 'bg-[#F4F4EA] text-[#4B6352] border-[#DCE5DC] hover:border-[#0B5D32]'
                            }`}
                          >
                            {isAr ? z.nameAr : z.nameEn}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Vehicles List */}
                <div className="space-y-3 pt-3 border-t border-[#EFF3EE]">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-[#142018]">
                      {t.partnerRegVehiclesTitle}
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setVehicles((prev) => [
                          ...prev,
                          {
                            vehicleClass: 'pickup',
                            plateNumber: '',
                            makeModel: '',
                            capacityUnits: 35,
                            temperatureSupport: ['ambient']
                          }
                        ])
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#EFF7F1] text-[#0B5D32] border border-[#B7DFC4] hover:bg-[#EBF4EE] font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t.partnerRegAddVehicleBtn}</span>
                    </button>
                  </div>

                  {vehicles.map((veh, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl border border-[#DCE5DC] bg-[#F4F4EA] space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-black text-[#142018]">
                          {t.partnerRegVehicleIndexLabel(idx + 1)}
                        </span>
                        {vehicles.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setVehicles((prev) => prev.filter((_, i) => i !== idx))}
                            className="text-red-600 hover:underline inline-flex items-center gap-1 font-bold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{t.delete}</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block font-bold text-[#4B6352] mb-1">
                            {t.partnerRegVehicleClassLabel}
                          </label>
                          <select
                            value={veh.vehicleClass}
                            onChange={(e) =>
                              updateVehicle(idx, {
                                vehicleClass: e.target.value as DeliveryVehicleClass
                              })
                            }
                            className="w-full rounded-xl border border-[#DCE5DC] bg-white text-[#142018] focus:border-[#0B5D32] focus:outline-hidden px-3 py-2 font-bold"
                          >
                            {VEHICLE_CLASS_ORDER.map((vc) => (
                              <option key={vc} value={vc}>
                                {isAr ? VEHICLE_CLASS_LABELS[vc].ar : VEHICLE_CLASS_LABELS[vc].en}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block font-bold text-[#4B6352] mb-1">
                            {t.partnerRegPlateLabel}
                          </label>
                          <input
                            type="text"
                            required
                            value={veh.plateNumber}
                            onChange={(e) => updateVehicle(idx, { plateNumber: e.target.value })}
                            placeholder={t.partnerRegPlatePlaceholder}
                            className="w-full rounded-xl border border-[#DCE5DC] bg-white text-[#142018] focus:border-[#0B5D32] focus:outline-hidden px-3 py-2"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-[#4B6352] mb-1">
                            {t.partnerRegMakeModelLabel}
                          </label>
                          <input
                            type="text"
                            required
                            value={veh.makeModel}
                            onChange={(e) => updateVehicle(idx, { makeModel: e.target.value })}
                            placeholder={t.partnerRegMakeModelPlaceholder}
                            className="w-full rounded-xl border border-[#DCE5DC] bg-white text-[#142018] focus:border-[#0B5D32] focus:outline-hidden px-3 py-2"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-[#4B6352] mb-1">
                            {t.partnerRegCapacityLabel}
                          </label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={veh.capacityUnits}
                            onChange={(e) =>
                              updateVehicle(idx, { capacityUnits: Number(e.target.value) || 1 })
                            }
                            className="w-full rounded-xl border border-[#DCE5DC] bg-white text-[#142018] focus:border-[#0B5D32] focus:outline-hidden px-3 py-2 tabular-nums"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-[#4B6352] mb-1">
                          {t.partnerRegTempSupportLabel}
                        </label>
                        <div className="flex flex-wrap gap-3">
                          {(
                            [
                              { id: 'ambient', label: t.partnerRegTempAmbient },
                              { id: 'chilled', label: t.partnerRegTempChilled },
                              { id: 'frozen', label: t.partnerRegTempFrozen }
                            ] as const
                          ).map((temp) => (
                            <label key={temp.id} className="inline-flex items-center gap-1.5 font-bold text-[#142018] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={veh.temperatureSupport.includes(temp.id)}
                                onChange={() => toggleVehicleTemp(idx, temp.id)}
                                className="accent-[#0B5D32]"
                              />
                              <span>{temp.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Documents Declaration */}
                <div className="space-y-2.5 pt-3 border-t border-[#EFF3EE]">
                  <h3 className="text-sm font-black text-[#142018]">
                    {t.partnerRegDocsTitle}
                  </h3>
                  <div className="p-3 rounded-xl bg-[#EFF7F1] border border-[#B7DFC4] text-[#0B5D32] font-bold flex items-start gap-2">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      {t.partnerRegDocsNotice}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(
                      [
                        { key: 'driver_license', label: t.partnerRegDocLicense },
                        { key: 'vehicle_registration', label: t.partnerRegDocRegistration },
                        { key: 'insurance', label: t.partnerRegDocInsurance },
                        { key: 'vehicle_inspection', label: t.partnerRegDocInspection }
                      ] as const
                    ).map((doc) => (
                      <label key={doc.key} className="flex items-center gap-2 p-2.5 rounded-xl border border-[#DCE5DC] bg-[#F4F4EA] font-bold text-[#142018] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={(docDeclarations as any)[doc.key]}
                          onChange={(e) =>
                            setDocDeclarations((prev) => ({
                              ...prev,
                              [doc.key]: e.target.checked
                            }))
                          }
                          className="accent-[#0B5D32]"
                        />
                        <span>{doc.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Payout Account */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#EFF3EE]">
                  <div>
                    <label className="block font-bold text-[#4B6352] mb-1">
                      {t.partnerRegPayoutMethodLabel}
                    </label>
                    <select
                      value={payoutMethod}
                      onChange={(e) =>
                        setPayoutMethod(e.target.value as 'cash' | 'bank' | 'zaincash')
                      }
                      className="w-full rounded-xl border border-[#DCE5DC] bg-[#F4F4EA] text-[#142018] focus:bg-white focus:border-[#0B5D32] focus:outline-hidden px-3 py-2.5 font-bold"
                    >
                      <option value="zaincash">ZainCash (زين كاش)</option>
                      <option value="bank">{t.partnerRegPayoutBank}</option>
                      <option value="cash">{t.partnerRegPayoutCash}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-[#4B6352] mb-1">
                      {t.partnerRegPayoutRefLabel}
                    </label>
                    <input
                      type="text"
                      value={payoutRef}
                      onChange={(e) => setPayoutRef(e.target.value)}
                      placeholder={t.partnerRegPayoutRefPlaceholder}
                      className="w-full rounded-xl border border-[#DCE5DC] bg-[#F4F4EA] text-[#142018] focus:bg-white focus:border-[#0B5D32] focus:outline-hidden px-3 py-2.5 font-mono"
                    />
                  </div>
                </div>

                {/* Draft Terms Checkbox */}
                <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/70 space-y-2">
                  <div className="text-[11px] font-black text-amber-900">
                    {t.partnerRegLegalNotice}
                  </div>
                  <label className="flex items-start gap-2 font-bold text-[#142018] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="accent-[#0B5D32] mt-0.5"
                    />
                    <span>
                      {t.partnerRegAcceptTermsText}
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] py-3 rounded-xl bg-[#0B5D32] hover:bg-[#084726] text-white text-sm font-black shadow-xs cursor-pointer disabled:opacity-60"
                >
                  {submitting ? t.loading : t.partnerRegSubmitBtn}
                </button>
              </form>
            )}
          </>
        )}

        {/* ================= MODE 2: STATUS INQUIRY ================= */}
        {mode === 'status' && (
          <div className="bg-white rounded-2xl border border-[#DCE5DC] p-5 sm:p-6 shadow-xs space-y-4 text-xs">
            <form onSubmit={handleCheckStatus} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#4B6352] mb-1">
                    {t.partnerRegStatusPhoneLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={statusPhone}
                    onChange={(e) => setStatusPhone(e.target.value)}
                    placeholder="0780 123 4567"
                    className="w-full rounded-xl border border-[#DCE5DC] bg-[#F4F4EA] text-[#142018] focus:bg-white focus:border-[#0B5D32] focus:outline-hidden px-3 py-2.5 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#4B6352] mb-1">
                    {t.partnerRegStatusCodeLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={statusCode}
                    onChange={(e) => setStatusCode(e.target.value)}
                    placeholder="DP-100103"
                    className="w-full rounded-xl border border-[#DCE5DC] bg-[#F4F4EA] text-[#142018] focus:bg-white focus:border-[#0B5D32] focus:outline-hidden px-3 py-2.5 font-mono uppercase"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={statusLoading}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0B5D32] hover:bg-[#084726] text-white font-black cursor-pointer disabled:opacity-60"
              >
                <Search className="w-4 h-4" />
                <span>{statusLoading ? t.loading : t.partnerRegCheckStatusBtn}</span>
              </button>
            </form>

            {statusError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-bold">
                {statusError}
              </div>
            )}

            {statusResult && (
              <div className="p-4 rounded-2xl border border-[#DCE5DC] bg-[#F4F4EA] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-black text-sm text-[#142018]">
                    {statusResult.registrationCode}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full border font-black ${
                      getStatusDisplay(statusResult.status).cls
                    }`}
                  >
                    {getStatusDisplay(statusResult.status).label}
                  </span>
                </div>
                {statusResult.statusReason && (
                  <div className="p-2.5 rounded-xl bg-white border border-[#DCE5DC] font-bold text-[#142018]">
                    {t.partnerRegReasonLabel} {statusResult.statusReason}
                  </div>
                )}
                <div className="text-[11px] text-[#5F7164]">
                  {t.partnerRegSubmittedAtLabel}{' '}
                  {new Date(statusResult.createdAt).toLocaleString(isAr ? 'ar-IQ' : 'en-US')}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
