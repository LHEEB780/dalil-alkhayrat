/// <reference types="google.maps" />
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  useApiLoadingStatus,
  useMap
} from '@vis.gl/react-google-maps';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  LocateFixed,
  MapPin,
  Navigation,
  RefreshCw,
  ShieldCheck,
  X
} from 'lucide-react';
import { Currency, Language } from '../../types/index.ts';
import { formatCurrency } from '../../utils/format.ts';
import { translations } from '../../utils/translations.ts';
import { GeoFenceEnforcement, GeoFenceMatchBy, GeoFencePurpose, GeoFenceShape } from '../../../shared/geofence.ts';
import {
  GeofenceShapesLayer,
  getFenceAnchor
} from '../maps/GeofenceShapesLayer.tsx';
import { ErrorBoundary } from '../ErrorBoundary.tsx';

const MAPS_LIBRARIES = ['marker'];

export interface PortalFenceItem {
  id: string;
  nameAr: string;
  nameEn: string;
  color: string;
  shape: GeoFenceShape;
  center?: { lat: number; lng: number };
  radiusMeters?: number;
  polygon?: { lat: number; lng: number }[];
  areaKm2: number;
  enforcement: GeoFenceEnforcement;
  purpose: GeoFencePurpose;
  matchBy: GeoFenceMatchBy;
  governorateId?: string;
  assignedDriverIds?: string[];
  assignedVehicleIds?: string[];
}

export interface PortalJobFenceInfo {
  status: 'inside' | 'outside' | 'location_missing';
  hasActiveFences?: boolean;
  myFenceNames: string[];
  myFenceNamesAr?: string[];
  myFenceNamesEn?: string[];
  warnings: string[];
  warningsAr?: string[];
  warningsEn?: string[];
  blocked: boolean;
}

export interface PortalMapJob {
  id: string;
  subOrderId: string;
  pickup: {
    name: string;
    address: string;
    city: string;
    lat?: number | null;
    lng?: number | null;
  };
  dropoff: {
    name: string;
    address: string;
    city: string;
    lat?: number | null;
    lng?: number | null;
  };
  estimatedPayoutIQD: number;
  totalUnits?: number;
  canAccept?: boolean;
  fenceInfo?: PortalJobFenceInfo;
}

interface PortalFencesMapProps {
  mode: 'available_jobs' | 'single_job' | 'fences_overview';
  language: Language;
  currency: Currency;
  fences: PortalFenceItem[];
  jobs?: PortalMapJob[];
  focusedJob?: PortalMapJob | null;
  selectedFenceId?: string | null;
  driverCoords?: { lat: number; lng: number } | null;
  onRequestMyLocation?: () => void;
  onViewJobInList?: (jobId: string) => void;
  buildExternalMapsUrl?: (job: PortalMapJob) => string;
}

function getValidLatLng(pt?: { lat?: number | null; lng?: number | null } | null): { lat: number; lng: number } | null {
  if (
    pt &&
    typeof pt.lat === 'number' &&
    typeof pt.lng === 'number' &&
    Number.isFinite(pt.lat) &&
    Number.isFinite(pt.lng)
  ) {
    return { lat: pt.lat, lng: pt.lng };
  }
  return null;
}

function MapViewportController({
  mode,
  fences,
  jobs,
  focusedJob,
  selectedFenceId,
  driverCoords,
  panToDriverNonce
}: {
  mode: 'available_jobs' | 'single_job' | 'fences_overview';
  fences: PortalFenceItem[];
  jobs: PortalMapJob[];
  focusedJob?: PortalMapJob | null;
  selectedFenceId?: string | null;
  driverCoords?: { lat: number; lng: number } | null;
  panToDriverNonce: number;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map || typeof google === 'undefined' || !google.maps?.LatLngBounds) return;

    if (mode === 'single_job' && focusedJob) {
      const bounds = new google.maps.LatLngBounds();
      let count = 0;
      const pPt = getValidLatLng(focusedJob.pickup);
      const dPt = getValidLatLng(focusedJob.dropoff);
      if (pPt) {
        bounds.extend(pPt);
        count++;
      }
      if (dPt) {
        bounds.extend(dPt);
        count++;
      }
      if (driverCoords) {
        bounds.extend(driverCoords);
        count++;
      }
      if (count >= 2) {
        map.fitBounds(bounds, 60);
      } else if (count === 1) {
        map.setCenter(pPt || dPt || driverCoords!);
        map.setZoom(13);
      }
      return;
    }

    if (mode === 'fences_overview') {
      if (selectedFenceId) {
        const target = fences.find((f) => f.id === selectedFenceId);
        const anchor = target ? getFenceAnchor(target) : null;
        if (anchor) {
          map.setCenter(anchor);
          map.setZoom(11);
          return;
        }
      }
    }

    // Default: fit fences + available job markers
    const bounds = new google.maps.LatLngBounds();
    let count = 0;
    for (const f of fences) {
      if (f.shape === 'circle' && f.center) {
        bounds.extend(f.center);
        count++;
      } else if (f.shape === 'polygon' && f.polygon) {
        for (const p of f.polygon) {
          bounds.extend(p);
          count++;
        }
      }
    }
    for (const j of jobs) {
      const pt = getValidLatLng(j.dropoff) || getValidLatLng(j.pickup);
      if (pt) {
        bounds.extend(pt);
        count++;
      }
    }
    if (count >= 2) {
      map.fitBounds(bounds, 50);
    } else if (count === 1) {
      const firstAnchor = fences[0] ? getFenceAnchor(fences[0]) : null;
      if (firstAnchor) {
        map.setCenter(firstAnchor);
        map.setZoom(11);
      }
    }
  }, [map, mode, fences, jobs, focusedJob, selectedFenceId]);

  useEffect(() => {
    if (!map || !driverCoords || panToDriverNonce <= 0) return;
    map.panTo(driverCoords);
    map.setZoom(12);
  }, [map, driverCoords, panToDriverNonce]);

  return null;
}

function PortalMapSurface({
  mode,
  language,
  currency,
  fences,
  jobs = [],
  focusedJob,
  selectedFenceId,
  driverCoords,
  mapsLoadError,
  onRequestMyLocation,
  onViewJobInList,
  buildExternalMapsUrl
}: PortalFencesMapProps & { mapsLoadError: boolean }) {
  const isAr = language === 'ar';
  const t = translations[language];
  const loadingStatus = useApiLoadingStatus();
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [activeFenceId, setActiveFenceId] = useState<string | null>(selectedFenceId || null);
  const [panToDriverNonce, setPanToDriverNonce] = useState(0);

  useEffect(() => {
    setActiveFenceId(selectedFenceId || null);
  }, [selectedFenceId]);

  const hasLoadFailed =
    mapsLoadError ||
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE;

  const selectedJob = useMemo(
    () => jobs.find((j) => j.id === selectedJobId) || null,
    [jobs, selectedJobId]
  );

  const initialCenter = useMemo(() => {
    if (mode === 'single_job' && focusedJob) {
      return (
        getValidLatLng(focusedJob.dropoff) ||
        getValidLatLng(focusedJob.pickup) || { lat: 32.85, lng: 44.35 }
      );
    }
    if (selectedFenceId) {
      const target = fences.find((f) => f.id === selectedFenceId);
      const anchor = target ? getFenceAnchor(target) : null;
      if (anchor) return anchor;
    }
    const firstFenceAnchor = fences[0] ? getFenceAnchor(fences[0]) : null;
    return firstFenceAnchor || { lat: 32.85, lng: 44.35 };
  }, [mode, focusedJob, selectedFenceId, fences]);

  if (hasLoadFailed) {
    return (
      <div
        data-testid="portal-map-fallback"
        className="w-full h-72 sm:h-80 flex flex-col items-center justify-center p-6 bg-[#F4F4EA] border border-[#DCE5DC] rounded-2xl text-center space-y-2.5"
      >
        <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
          <AlertCircle className="w-5 h-5" />
        </div>
        <h4 className="text-sm font-black text-[#142018]">
          {t.partnerPortalMapLoadErrorTitle}
        </h4>
        <p className="text-xs text-[#5F7164] max-w-md leading-relaxed">
          {t.partnerPortalMapLoadErrorDesc}
        </p>
      </div>
    );
  }

  const singlePickupPt = focusedJob ? getValidLatLng(focusedJob.pickup) : null;
  const singleDropoffPt = focusedJob ? getValidLatLng(focusedJob.dropoff) : null;

  return (
    <div
      data-testid="portal-google-map-container"
      className="relative w-full h-[360px] sm:h-[440px] rounded-2xl overflow-hidden border border-[#DCE5DC] bg-[#F4F4EA]"
    >
      <GoogleMap
        defaultCenter={initialCenter}
        defaultZoom={mode === 'single_job' ? 12 : 9}
        mapId="DEMO_MAP_ID"
        gestureHandling="greedy"
        streetViewControl={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <MapViewportController
          mode={mode}
          fences={fences}
          jobs={jobs}
          focusedJob={focusedJob}
          selectedFenceId={activeFenceId}
          driverCoords={driverCoords}
          panToDriverNonce={panToDriverNonce}
        />

        <GeofenceShapesLayer
          fences={fences}
          selectedFenceId={activeFenceId}
          panToSelected={mode === 'fences_overview'}
          clickable={true}
          onSelectFence={(f) => setActiveFenceId(f.id)}
        />

        {/* Partner Fence Labels */}
        {fences.map((f) => {
          const anchor = getFenceAnchor(f);
          if (!anchor) return null;
          return (
            <AdvancedMarker
              key={`fence_lbl_${f.id}`}
              position={anchor}
              title={isAr ? f.nameAr : f.nameEn}
              onClick={() => setActiveFenceId(f.id)}
            >
              <div
                className="px-2 py-0.5 rounded-lg bg-white/95 border shadow-xs text-[10px] font-black text-[#142018] flex items-center gap-1 whitespace-nowrap"
                style={{ borderColor: f.color || '#0B5D32' }}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: f.color || '#3b82f6' }}
                />
                <span>{isAr ? f.nameAr : f.nameEn}</span>
              </div>
            </AdvancedMarker>
          );
        })}

        {/* Available Jobs Markers */}
        {mode === 'available_jobs' &&
          jobs.map((job) => {
            const pt = getValidLatLng(job.dropoff) || getValidLatLng(job.pickup);
            if (!pt) return null;
            const st = job.fenceInfo?.status;
            const pinBg =
              st === 'inside' ? '#0B5D32' : st === 'outside' ? '#f59e0b' : '#5F7164';
            const isSelected = selectedJobId === job.id;
            return (
              <AdvancedMarker
                key={`job_${job.id}`}
                position={pt}
                title={`${job.id} • ${job.dropoff.name}`}
                onClick={() => setSelectedJobId(job.id)}
              >
                <Pin
                  background={pinBg}
                  glyphColor="#ffffff"
                  borderColor={isSelected ? '#111827' : '#ffffff'}
                  scale={isSelected ? 1.2 : 1.0}
                />
              </AdvancedMarker>
            );
          })}

        {/* Single Job Pickup & Dropoff Markers */}
        {mode === 'single_job' && singlePickupPt && (
          <AdvancedMarker
            position={singlePickupPt}
            title={`${isAr ? 'الاستلام:' : 'Pickup:'} ${focusedJob?.pickup.name}`}
          >
            <Pin background="#2563eb" glyphColor="#ffffff" borderColor="#ffffff" scale={1.05} />
          </AdvancedMarker>
        )}

        {mode === 'single_job' && singleDropoffPt && (
          <AdvancedMarker
            position={singleDropoffPt}
            title={`${isAr ? 'التسليم:' : 'Dropoff:'} ${focusedJob?.dropoff.name}`}
          >
            <Pin background="#0B5D32" glyphColor="#ffffff" borderColor="#ffffff" scale={1.1} />
          </AdvancedMarker>
        )}

        {/* Driver Local Position Marker (only when explicitly allowed in browser) */}
        {driverCoords && (
          <AdvancedMarker
            position={driverCoords}
            title={isAr ? 'موقعك الحالي (محلي)' : 'Your Current Location (Local)'}
          >
            <div className="w-5 h-5 rounded-full bg-blue-600 border-2 border-white shadow-md ring-4 ring-blue-500/30" />
          </AdvancedMarker>
        )}
      </GoogleMap>

      {/* Top Controls Overlay */}
      <div className="absolute top-3 end-3 flex items-center gap-2 z-10">
        {(onRequestMyLocation || driverCoords) && (
          <button
            type="button"
            data-testid="portal-map-my-location-btn"
            onClick={() => {
              if (driverCoords) {
                setPanToDriverNonce((n) => n + 1);
              } else if (onRequestMyLocation) {
                onRequestMyLocation();
              }
            }}
            className="px-3 py-1.5 rounded-full bg-white/95 hover:bg-white border border-[#DCE5DC] shadow-sm text-xs font-black text-[#142018] flex items-center gap-1.5 cursor-pointer"
          >
            <LocateFixed className="w-3.5 h-3.5 text-[#0B5D32]" />
            <span>{t.partnerPortalMyLocationBtn}</span>
          </button>
        )}
      </div>

      {/* Loading Indicator */}
      {(loadingStatus === APILoadingStatus.LOADING ||
        loadingStatus === APILoadingStatus.NOT_LOADED) && (
        <div className="absolute top-3 start-3 bg-white/95 border border-[#DCE5DC] text-[#142018] rounded-xl px-3 py-1.5 text-[11px] font-bold shadow-sm flex items-center gap-2 pointer-events-none">
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#0B5D32]" />
          <span>{isAr ? 'جاري تحميل الخريطة...' : 'Loading map...'}</span>
        </div>
      )}

      {/* Legend Strip (Bottom Start when no job card selected) */}
      {mode === 'available_jobs' && !selectedJob && (
        <div className="absolute bottom-3 start-3 bg-white/95 border border-[#DCE5DC] rounded-xl px-3 py-2 text-[10px] font-bold text-[#142018] shadow-sm flex items-center gap-3 flex-wrap">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0B5D32]" />
            <span>{isAr ? 'داخل منطقتك' : 'Inside Zone'}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>{isAr ? 'خارج منطقتك' : 'Outside Zone'}</span>
          </span>
          {driverCoords && (
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              <span>{t.partnerPortalMyLocationBtn}</span>
            </span>
          )}
        </div>
      )}

      {/* Single Job Legend / External Maps Button */}
      {mode === 'single_job' && focusedJob && (
        <div className="absolute bottom-3 inset-x-3 bg-white/95 border border-[#DCE5DC] rounded-xl p-2.5 shadow-sm flex items-center justify-between gap-2 flex-wrap text-xs">
          <div className="flex items-center gap-3 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1 text-blue-700">
              <MapPin className="w-3.5 h-3.5" />
              <span>{isAr ? 'الاستلام:' : 'Pickup:'} {focusedJob.pickup.name}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[#0B5D32]">
              <MapPin className="w-3.5 h-3.5" />
              <span>{isAr ? 'التسليم:' : 'Dropoff:'} {focusedJob.dropoff.name}</span>
            </span>
          </div>
          {buildExternalMapsUrl && (
            <a
              href={buildExternalMapsUrl(focusedJob)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-xl bg-[#0B5D32] hover:bg-[#084726] text-white font-black text-[11px] inline-flex items-center gap-1"
            >
              <Navigation className="w-3 h-3" />
              <span>{t.partnerPortalMapsBtn}</span>
            </a>
          )}
        </div>
      )}

      {/* Clicked Job Summary Card */}
      {mode === 'available_jobs' && selectedJob && (
        <div
          data-testid={`portal-map-job-card-${selectedJob.id}`}
          className="absolute bottom-3 inset-x-3 bg-white border border-[#DCE5DC] rounded-2xl p-3.5 shadow-lg space-y-2 z-20"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-mono font-black text-[#142018]">
                  {selectedJob.id}
                </span>
                {selectedJob.fenceInfo?.status === 'inside' && (
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#EFF7F1] text-[#0B5D32] border border-[#B7DFC4] inline-flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>
                      {(isAr
                        ? selectedJob.fenceInfo.myFenceNamesAr
                        : selectedJob.fenceInfo.myFenceNamesEn)
                        ?.join('، ') || selectedJob.fenceInfo.myFenceNames.join('، ')}
                    </span>
                  </span>
                )}
                {selectedJob.fenceInfo?.status === 'outside' && (
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 inline-flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    <span>{isAr ? 'خارج منطقتك' : 'Outside Zone'}</span>
                  </span>
                )}
              </div>
              <div className="text-xs font-bold text-[#142018] mt-1">
                {selectedJob.pickup.name} ← {selectedJob.dropoff.name}
              </div>
              <div className="text-[11px] text-[#5F7164]">
                {selectedJob.dropoff.city} — {selectedJob.dropoff.address}
              </div>
            </div>

            <div className="flex items-start gap-2 shrink-0">
              <div className="text-end">
                <div className="text-[10px] text-[#5F7164] font-bold">
                  {isAr ? 'العائد' : 'Payout'}
                </div>
                <div className="text-xs font-black text-[#0B5D32] tabular-nums">
                  {formatCurrency(selectedJob.estimatedPayoutIQD, currency, language)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJobId(null)}
                className="p-1.5 rounded-full border border-[#DCE5DC] bg-[#F4F4EA] text-[#5F7164] hover:text-[#142018] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {onViewJobInList && (
            <button
              type="button"
              data-testid={`portal-map-view-job-${selectedJob.id}`}
              onClick={() => onViewJobInList(selectedJob.id)}
              className="w-full min-h-[40px] rounded-xl bg-[#0B5D32] hover:bg-[#084726] text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{t.partnerPortalViewJobBtn}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export const PortalFencesMap: React.FC<PortalFencesMapProps> = (props) => {
  const { language } = props;
  const isAr = language === 'ar';
  const t = translations[language];
  const [mapsLoadError, setMapsLoadError] = useState(false);

  const apiKey = ((import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || '').trim();

  const handleMapsApiError = useCallback(() => {
    setMapsLoadError(true);
  }, []);

  if (!apiKey) {
    return (
      <div
        data-testid="portal-map-missing-key"
        className="w-full p-6 bg-[#F4F4EA] border border-[#DCE5DC] rounded-2xl text-center space-y-2"
      >
        <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
          <AlertCircle className="w-5 h-5" />
        </div>
        <h4 className="text-sm font-black text-[#142018]">
          {t.partnerPortalMapMissingKeyTitle}
        </h4>
        <p className="text-xs text-[#5F7164] max-w-md mx-auto leading-relaxed">
          {t.partnerPortalMapMissingKeyDesc}
        </p>
        {props.mode === 'single_job' && props.focusedJob && props.buildExternalMapsUrl && (
          <div className="pt-2">
            <a
              href={props.buildExternalMapsUrl(props.focusedJob)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B5D32] hover:bg-[#084726] text-white text-xs font-black"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>{isAr ? t.partnerPortalMapsBtn : t.partnerPortalMapsBtn}</span>
            </a>
          </div>
        )}
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <APIProvider
        apiKey={apiKey}
        libraries={MAPS_LIBRARIES}
        language={language}
        region="IQ"
        onError={handleMapsApiError}
      >
        <PortalMapSurface {...props} mapsLoadError={mapsLoadError} />
      </APIProvider>
    </ErrorBoundary>
  );
};

export default PortalFencesMap;
