/// <reference types="google.maps" />
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  CheckCircle2,
  Compass,
  Crosshair,
  Download,
  Edit3,
  Eye,
  FileText,
  Layers,
  Map as MapIcon,
  MapPin,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Trash2,
  Undo2,
  Upload,
  Users,
  X
} from 'lucide-react';
import { Language, OutsideCoveragePolicy } from '../../types/index.ts';
import { UserSession } from '../WelcomeAuthView.tsx';
import { ConfirmWithReasonDialog } from '../../components/admin/ConfirmWithReasonDialog.tsx';
import { ErrorBoundary } from '../../components/ErrorBoundary.tsx';
import {
  GeoFence,
  GeoFenceEnforcement,
  GeoFenceMatchBy,
  GeoFenceMember,
  GeoFencePurpose,
  GeoFenceShape,
  GeoJSONImportReport,
  calculateFenceArea,
  fencesToGeoJSON,
  findFencesForPoint,
  validateCircle,
  validatePolygon
} from '../../../shared/geofence.ts';

const MAPS_LIBRARIES = ['marker'];

const ADMIN_HEADERS: HeadersInit = {
  'x-user-role': 'admin'
};

const COLOR_SWATCHES = ['#3b82f6', '#00A046', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

const IRAQ_GOVERNORATE_PRESETS: Array<{
  id: string;
  nameAr: string;
  nameEn: string;
  lat: number;
  lng: number;
}> = [
  { id: 'gov_baghdad', nameAr: 'بغداد', nameEn: 'Baghdad', lat: 33.3152, lng: 44.3661 },
  { id: 'gov_najaf', nameAr: 'النجف الأشرف', nameEn: 'Najaf', lat: 32.0, lng: 44.336 },
  { id: 'gov_karbala', nameAr: 'كربلاء المقدسة', nameEn: 'Karbala', lat: 32.616, lng: 44.0249 },
  { id: 'gov_basra', nameAr: 'البصرة', nameEn: 'Basra', lat: 30.515, lng: 47.826 },
  { id: 'gov_erbil', nameAr: 'أربيل', nameEn: 'Erbil', lat: 36.1911, lng: 44.0092 }
];

interface GeofenceMapViewProps {
  session: UserSession;
  language: Language;
}

interface LocationsPayload {
  stores: Array<{
    id: string;
    name: string;
    city: string;
    district?: string;
    address: string;
    location: { lat: number; lng: number; address: string };
    isDefaultLocation?: boolean;
    matchingFences?: Array<{ id: string; nameAr: string; nameEn: string; purpose: string; color: string }>;
  }>;
  suppliers: Array<{
    id: string;
    name: string;
    city: string;
    address: string;
    pickupLocation: { lat: number; lng: number; address: string };
    isDefaultLocation?: boolean;
    matchingFences?: Array<{ id: string; nameAr: string; nameEn: string; purpose: string; color: string }>;
  }>;
  drivers: Array<{
    id: string;
    name: string;
    governorateId: string;
    providerType: 'platform' | 'partner';
  }>;
  deliveryPartners?: Array<{
    id: string;
    name: string;
    governorateId: string;
    type?: string;
  }>;
}

interface EditorFormState {
  nameAr: string;
  nameEn: string;
  color: string;
  shape: GeoFenceShape;
  purpose: GeoFencePurpose;
  enforcement: GeoFenceEnforcement;
  matchBy: GeoFenceMatchBy;
  governorateId: string;
  status: 'active' | 'inactive' | 'archived';
  radiusMeters: number;
  centerLat: number;
  centerLng: number;
  polygonPoints: Array<{ lat: number; lng: number }>;
}

const DEFAULT_FORM_STATE: EditorFormState = {
  nameAr: '',
  nameEn: '',
  color: '#3b82f6',
  shape: 'circle',
  purpose: 'delivery_zone',
  enforcement: 'warning_only',
  matchBy: 'store_location',
  governorateId: 'gov_baghdad',
  status: 'active',
  radiusMeters: 5000,
  centerLat: 33.3152,
  centerLng: 44.3661,
  polygonPoints: []
};

function getFenceAnchor(fence: GeoFence): { lat: number; lng: number } | null {
  if (fence.shape === 'circle' && fence.center) {
    return fence.center;
  }
  if (fence.shape === 'polygon' && fence.polygon && fence.polygon.length > 0) {
    const sum = fence.polygon.reduce(
      (acc, p) => ({ lat: acc.lat + p.lat, lng: acc.lng + p.lng }),
      { lat: 0, lng: 0 }
    );
    return {
      lat: Number((sum.lat / fence.polygon.length).toFixed(6)),
      lng: Number((sum.lng / fence.polygon.length).toFixed(6))
    };
  }
  return null;
}

interface ImperativeShapesLayerProps {
  fences: GeoFence[];
  selectedFenceId: string | null;
  editMode: 'none' | 'create' | 'edit';
  formData: EditorFormState;
  pickTarget: 'none' | 'simulator' | 'locate';
  onSelectFence: (fence: GeoFence) => void;
  onMapPickPoint: (lat: number, lng: number) => void;
}

const ImperativeShapesLayer: React.FC<ImperativeShapesLayerProps> = ({
  fences,
  selectedFenceId,
  editMode,
  formData,
  pickTarget,
  onSelectFence,
  onMapPickPoint
}) => {
  const map = useMap();
  const overlaysRef = useRef<Array<{ setMap: (m: null) => void }>>([]);

  // Direct map-click listener (never uses deprecated google.maps.drawing)
  useEffect(() => {
    if (!map || typeof google === 'undefined' || !google.maps?.event) return;
    const isInteractivePick = editMode !== 'none' || pickTarget !== 'none';
    if (!isInteractivePick) return;

    const listener = map.addListener('click', (ev: google.maps.MapMouseEvent) => {
      if (!ev.latLng) return;
      const lat = Number(ev.latLng.lat().toFixed(6));
      const lng = Number(ev.latLng.lng().toFixed(6));
      onMapPickPoint(lat, lng);
    });

    return () => {
      google.maps.event.removeListener(listener);
    };
  }, [map, editMode, pickTarget, onMapPickPoint]);

  // Center map on selected fence when changed
  useEffect(() => {
    if (!map || !selectedFenceId) return;
    const target = fences.find((f) => f.id === selectedFenceId);
    const anchor = target ? getFenceAnchor(target) : null;
    if (anchor) {
      map.panTo(anchor);
    }
  }, [map, selectedFenceId, fences]);

  // Draw persisted circles and polygons plus active editor draft shape using core Maps primitives
  useEffect(() => {
    if (!map || typeof google === 'undefined' || !google.maps) return;

    overlaysRef.current.forEach((ov) => ov.setMap(null));
    overlaysRef.current = [];

    const created: Array<{ setMap: (m: null) => void }> = [];

    for (const fence of fences) {
      if (fence.status === 'archived') continue;
      if (editMode === 'edit' && selectedFenceId === fence.id) continue;

      const isSelected = selectedFenceId === fence.id;
      const fillOpacity = isSelected ? 0.28 : 0.14;
      const strokeWeight = isSelected ? 3 : 2;

      if (fence.shape === 'circle' && fence.center && fence.radiusMeters && google.maps.Circle) {
        const circle = new google.maps.Circle({
          map,
          center: fence.center,
          radius: fence.radiusMeters,
          fillColor: fence.color || '#3b82f6',
          fillOpacity,
          strokeColor: fence.color || '#3b82f6',
          strokeOpacity: 0.9,
          strokeWeight,
          clickable: editMode === 'none' && pickTarget === 'none'
        });
        circle.addListener('click', () => onSelectFence(fence));
        created.push(circle);
      } else if (
        fence.shape === 'polygon' &&
        fence.polygon &&
        fence.polygon.length >= 3 &&
        google.maps.Polygon
      ) {
        const polygon = new google.maps.Polygon({
          map,
          paths: fence.polygon,
          fillColor: fence.color || '#3b82f6',
          fillOpacity,
          strokeColor: fence.color || '#3b82f6',
          strokeOpacity: 0.9,
          strokeWeight,
          clickable: editMode === 'none' && pickTarget === 'none'
        });
        polygon.addListener('click', () => onSelectFence(fence));
        created.push(polygon);
      }
    }

    // Active editor preview overlay
    if (editMode !== 'none') {
      if (formData.shape === 'circle' && google.maps.Circle) {
        const draftCircle = new google.maps.Circle({
          map,
          center: { lat: formData.centerLat, lng: formData.centerLng },
          radius: Math.max(100, formData.radiusMeters || 5000),
          fillColor: formData.color || '#3b82f6',
          fillOpacity: 0.3,
          strokeColor: formData.color || '#3b82f6',
          strokeOpacity: 1,
          strokeWeight: 3,
          clickable: false
        });
        created.push(draftCircle);
      } else if (formData.shape === 'polygon') {
        if (formData.polygonPoints.length >= 3 && google.maps.Polygon) {
          const draftPolygon = new google.maps.Polygon({
            map,
            paths: formData.polygonPoints,
            fillColor: formData.color || '#3b82f6',
            fillOpacity: 0.3,
            strokeColor: formData.color || '#3b82f6',
            strokeOpacity: 1,
            strokeWeight: 3,
            clickable: false
          });
          created.push(draftPolygon);
        } else if (formData.polygonPoints.length >= 2 && google.maps.Polyline) {
          const draftLine = new google.maps.Polyline({
            map,
            path: formData.polygonPoints,
            strokeColor: formData.color || '#3b82f6',
            strokeOpacity: 1,
            strokeWeight: 3,
            clickable: false
          });
          created.push(draftLine);
        }
      }
    }

    overlaysRef.current = created;

    return () => {
      overlaysRef.current.forEach((ov) => ov.setMap(null));
      overlaysRef.current = [];
    };
  }, [map, fences, selectedFenceId, editMode, formData, pickTarget, onSelectFence]);

  return null;
};

interface GeofenceMapSurfaceProps {
  isAr: boolean;
  mapsLoadError: boolean;
  fences: GeoFence[];
  selectedFence: GeoFence | null;
  editMode: 'none' | 'create' | 'edit';
  formData: EditorFormState;
  showEntityPins: boolean;
  locations: LocationsPayload;
  pickTarget: 'none' | 'simulator' | 'locate';
  onSelectFence: (fence: GeoFence) => void;
  onMapPickPoint: (lat: number, lng: number) => void;
  onUpdateDraftVertex: (idx: number, lat: number, lng: number) => void;
  onUpdateDraftCenter: (lat: number, lng: number) => void;
}

const GeofenceMapSurface: React.FC<GeofenceMapSurfaceProps> = ({
  isAr,
  mapsLoadError,
  fences,
  selectedFence,
  editMode,
  formData,
  showEntityPins,
  locations,
  pickTarget,
  onSelectFence,
  onMapPickPoint,
  onUpdateDraftVertex,
  onUpdateDraftCenter
}) => {
  const loadingStatus = useApiLoadingStatus();
  const hasLoadFailed =
    mapsLoadError ||
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE;

  if (hasLoadFailed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-[#F9FAFB] text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-sm sm:text-base font-extrabold text-[#221F1F]">
          {isAr ? 'تعذر تحميل خريطة Google Maps التفاعلية' : 'Unable to Load Google Maps Preview'}
        </h3>
        <p className="text-xs text-[#6B7280] max-w-md leading-relaxed">
          {isAr
            ? 'يمكنك الاستمرار في إنشاء وتعديل السياجات عبر الإحداثيات، واستعراض القائمة، وتحديد مواقع المتاجر والموردين، وتشغيل المحاكي واستيراد/تصدير GeoJSON بشكل كامل.'
            : 'You can still create and edit geofences using coordinates, manage lists, update store/supplier locations, import/export GeoJSON, and run the coverage simulator.'}
        </p>
      </div>
    );
  }

  const activeFences = fences.filter((f) => f.status !== 'archived');

  return (
    <div className="relative w-full h-full">
      <GoogleMap
        defaultCenter={{ lat: 32.85, lng: 44.35 }}
        defaultZoom={7}
        mapId="DEMO_MAP_ID"
        gestureHandling="greedy"
        streetViewControl={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <ImperativeShapesLayer
          fences={fences}
          selectedFenceId={selectedFence?.id || null}
          editMode={editMode}
          formData={formData}
          pickTarget={pickTarget}
          onSelectFence={onSelectFence}
          onMapPickPoint={onMapPickPoint}
        />

        {activeFences.map((f) => {
          if (editMode === 'edit' && selectedFence?.id === f.id) return null;
          const anchor = getFenceAnchor(f);
          if (!anchor) return null;
          return (
            <AdvancedMarker
              key={f.id}
              position={anchor}
              title={isAr ? f.nameAr : f.nameEn}
              onClick={() => onSelectFence(f)}
            >
              <Pin
                background={f.color || '#3b82f6'}
                glyphColor="#ffffff"
                borderColor={selectedFence?.id === f.id ? '#111827' : '#ffffff'}
                scale={selectedFence?.id === f.id ? 1.15 : 0.95}
              />
            </AdvancedMarker>
          );
        })}

        {/* Draft draggable markers when creating/editing */}
        {editMode !== 'none' && formData.shape === 'circle' && (
          <AdvancedMarker
            position={{ lat: formData.centerLat, lng: formData.centerLng }}
            draggable={true}
            title={isAr ? 'اسحب لتغيير مركز الدائرة' : 'Drag to move circle center'}
            onDragEnd={(e) => {
              if (!e.latLng) return;
              onUpdateDraftCenter(
                Number(e.latLng.lat().toFixed(6)),
                Number(e.latLng.lng().toFixed(6))
              );
            }}
          >
            <Pin background={formData.color} glyphColor="#ffffff" borderColor="#111827" scale={1.15} />
          </AdvancedMarker>
        )}

        {editMode !== 'none' &&
          formData.shape === 'polygon' &&
          formData.polygonPoints.map((pt, idx) => (
            <AdvancedMarker
              key={`draft_pt_${idx}`}
              position={pt}
              draggable={true}
              title={`${isAr ? 'نقطة' : 'Vertex'} #${idx + 1}`}
              onDragEnd={(e) => {
                if (!e.latLng) return;
                onUpdateDraftVertex(
                  idx,
                  Number(e.latLng.lat().toFixed(6)),
                  Number(e.latLng.lng().toFixed(6))
                );
              }}
            >
              <Pin
                background="#111827"
                glyphColor="#ffffff"
                borderColor={formData.color}
                glyphText={String(idx + 1)}
                scale={0.85}
              />
            </AdvancedMarker>
          ))}

        {/* Optional Stores & Suppliers Pins */}
        {showEntityPins &&
          locations.stores.map((st) => (
            <AdvancedMarker
              key={`st_${st.id}`}
              position={{ lat: st.location.lat, lng: st.location.lng }}
              title={`${isAr ? 'متجر:' : 'Store:'} ${st.name}`}
            >
              <Pin background="#00A046" glyphColor="#ffffff" borderColor="#ffffff" scale={0.8} />
            </AdvancedMarker>
          ))}

        {showEntityPins &&
          locations.suppliers.map((sup) => (
            <AdvancedMarker
              key={`sup_${sup.id}`}
              position={{ lat: sup.pickupLocation.lat, lng: sup.pickupLocation.lng }}
              title={`${isAr ? 'مورد:' : 'Supplier:'} ${sup.name}`}
            >
              <Pin background="#2563eb" glyphColor="#ffffff" borderColor="#ffffff" scale={0.8} />
            </AdvancedMarker>
          ))}
      </GoogleMap>

      {(loadingStatus === APILoadingStatus.LOADING ||
        loadingStatus === APILoadingStatus.NOT_LOADED) && (
        <div className="absolute top-3 start-3 bg-white/95 border border-[#E5E7EB] text-[#221F1F] rounded-xl px-3 py-1.5 text-[11px] font-bold shadow-sm flex items-center gap-2 pointer-events-none">
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#00A046]" />
          <span>{isAr ? 'جاري تحميل الخريطة...' : 'Loading map...'}</span>
        </div>
      )}
    </div>
  );
};

export const GeofenceMapView: React.FC<GeofenceMapViewProps> = ({ language }) => {
  const isAr = language === 'ar';
  const [activeTab, setActiveTab] = useState<'map' | 'list' | 'locations' | 'simulator'>('map');
  const [fences, setFences] = useState<GeoFence[]>([]);
  const [overlaps, setOverlaps] = useState<
    Array<{
      fenceAId: string;
      fenceAName: string;
      fenceBId: string;
      fenceBName: string;
      overlapPercent: number;
    }>
  >([]);
  const [locations, setLocations] = useState<LocationsPayload>({
    stores: [],
    suppliers: [],
    drivers: []
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [mapsLoadError, setMapsLoadError] = useState<boolean>(false);
  const [showEntityPins, setShowEntityPins] = useState<boolean>(true);

  // List filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'active' | 'archived' | 'all'>('active');

  // Map Editor State
  const [editMode, setEditMode] = useState<'none' | 'create' | 'edit'>('none');
  const [selectedFence, setSelectedFence] = useState<GeoFence | null>(null);
  const [formData, setFormData] = useState<EditorFormState>(DEFAULT_FORM_STATE);
  const [formValidationError, setFormValidationError] = useState<string | null>(null);

  // Pick-on-map helper for simulator or locating store/supplier
  const [pickTarget, setPickTarget] = useState<'none' | 'simulator' | 'locate'>('none');

  // Locate Modal / Editor State
  const [locateDraft, setLocateDraft] = useState<{
    type: 'store' | 'supplier';
    id: string;
    name: string;
    lat: number;
    lng: number;
    address: string;
  } | null>(null);

  // Members & Notes Modal State
  const [detailFence, setDetailFence] = useState<GeoFence | null>(null);
  const [draftMembers, setDraftMembers] = useState<GeoFenceMember[]>([]);
  const [noteInput, setNoteInput] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  // GeoJSON Import Modal State
  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  // Confirm With Reason Dialog State
  const [dialogAction, setDialogAction] = useState<{
    type: 'archive' | 'create' | 'update' | 'locate' | 'import' | 'members' | 'policy';
    title: string;
    description?: string;
    danger?: boolean;
    payload?: any;
  } | null>(null);

  // G3 Policy & Selected Fence Stats
  const [outsideCoveragePolicy, setOutsideCoveragePolicy] = useState<OutsideCoveragePolicy>('admin_only');
  const [selectedFenceStats, setSelectedFenceStats] = useState<{
    openJobsInsideCount: number;
    eligibleMembersCount: number;
  } | null>(null);

  // Simulator State
  const [simLat, setSimLat] = useState<number>(32.008);
  const [simLng, setSimLng] = useState<number>(44.338);
  const [simResult, setSimResult] = useState<GeoFence[] | null>(null);

  const apiKey = ((import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || '').trim();

  const handleMapsApiError = useCallback((err: unknown) => {
    void err;
    setMapsLoadError(true);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [fRes, oRes, lRes, sRes] = await Promise.all([
        fetch('/api/admin/geofences', { headers: ADMIN_HEADERS }),
        fetch('/api/admin/geofences/overlaps', { headers: ADMIN_HEADERS }),
        fetch('/api/admin/geofences/locations', { headers: ADMIN_HEADERS }),
        fetch('/api/admin/delivery/settings', { headers: ADMIN_HEADERS })
      ]);

      const [fJson, oJson, lJson, sJson] = await Promise.all([
        fRes.json().catch(() => ({})),
        oRes.json().catch(() => ({})),
        lRes.json().catch(() => ({})),
        sRes.json().catch(() => ({}))
      ]);

      if (!fRes.ok || !fJson?.success) {
        setErrorMsg(
          fJson?.message ||
            (isAr ? 'تعذر جلب السياقات الجغرافية' : 'Failed to fetch geofences')
        );
      } else {
        setFences(fJson.data || []);
      }

      if (oRes.ok && oJson?.success) setOverlaps(oJson.data || []);
      if (lRes.ok && lJson?.success) {
        setLocations({
          stores: lJson.data?.stores || [],
          suppliers: lJson.data?.suppliers || [],
          drivers: lJson.data?.drivers || [],
          deliveryPartners: lJson.data?.deliveryPartners || []
        });
      }
      if (sRes.ok && sJson?.success && sJson.data?.outsideCoveragePolicy) {
        setOutsideCoveragePolicy(sJson.data.outsideCoveragePolicy);
      }
    } catch {
      setErrorMsg(isAr ? 'تعذر الاتصال بخادم السياقات الجغرافية' : 'Failed to connect to geofence server');
    } finally {
      setLoading(false);
    }
  }, [isAr]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Fetch G3 live stats when a fence is selected
  useEffect(() => {
    if (!selectedFence?.id) {
      setSelectedFenceStats(null);
      return;
    }
    let cancelled = false;
    fetch(`/api/admin/geofences/${encodeURIComponent(selectedFence.id)}`, {
      headers: ADMIN_HEADERS
    })
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled && json?.success && json.data) {
          setSelectedFenceStats({
            openJobsInsideCount: json.data.openJobsInsideCount ?? 0,
            eligibleMembersCount: json.data.eligibleMembersCount ?? 0
          });
        }
      })
      .catch(() => {
        if (!cancelled) setSelectedFenceStats(null);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedFence?.id, fences]);

  // Keep detailFence synced after reloads
  useEffect(() => {
    if (!detailFence) return;
    const updated = fences.find((f) => f.id === detailFence.id);
    if (updated) {
      setDetailFence(updated);
    }
  }, [fences, detailFence]);

  const liveValidation = useMemo(() => {
    if (editMode === 'none') return null;
    if (formData.shape === 'circle') {
      return validateCircle(
        { lat: Number(formData.centerLat), lng: Number(formData.centerLng) },
        Number(formData.radiusMeters)
      );
    }
    return validatePolygon(formData.polygonPoints);
  }, [editMode, formData.shape, formData.centerLat, formData.centerLng, formData.radiusMeters, formData.polygonPoints]);

  const draftAreaKm2 = useMemo(() => {
    const tempFence: GeoFence = {
      id: 'draft',
      nameAr: formData.nameAr,
      nameEn: formData.nameEn,
      color: formData.color,
      shape: formData.shape,
      center:
        formData.shape === 'circle'
          ? { lat: formData.centerLat, lng: formData.centerLng }
          : undefined,
      radiusMeters: formData.shape === 'circle' ? formData.radiusMeters : undefined,
      polygon: formData.shape === 'polygon' ? formData.polygonPoints : undefined,
      areaKm2: 0,
      purpose: formData.purpose,
      enforcement: formData.enforcement,
      matchBy: formData.matchBy,
      status: formData.status,
      members: [],
      notes: [],
      createdAt: '',
      updatedAt: ''
    };
    return calculateFenceArea(tempFence);
  }, [formData]);

  const startCreateFence = () => {
    setSelectedFence(null);
    setFormValidationError(null);
    setFormData(DEFAULT_FORM_STATE);
    setEditMode('create');
    setActiveTab('map');
  };

  const startEditFence = (fence: GeoFence) => {
    setSelectedFence(fence);
    setFormValidationError(null);
    setFormData({
      nameAr: fence.nameAr,
      nameEn: fence.nameEn,
      color: fence.color || '#3b82f6',
      shape: fence.shape,
      purpose: fence.purpose,
      enforcement: fence.enforcement,
      matchBy: fence.matchBy,
      governorateId: fence.governorateId || 'gov_baghdad',
      status: fence.status === 'inactive' ? 'inactive' : fence.status === 'archived' ? 'archived' : 'active',
      radiusMeters: fence.radiusMeters || 5000,
      centerLat: fence.center?.lat ?? 33.3152,
      centerLng: fence.center?.lng ?? 44.3661,
      polygonPoints: fence.polygon ? fence.polygon.map((p) => ({ ...p })) : []
    });
    setEditMode('edit');
    setActiveTab('map');
  };

  const openMembersModal = (fence: GeoFence) => {
    setDetailFence(fence);
    setDraftMembers(fence.members ? fence.members.map((m) => ({ ...m })) : []);
    setNoteInput('');
  };

  const handleMapPickPoint = useCallback(
    (lat: number, lng: number) => {
      if (pickTarget === 'simulator') {
        setSimLat(lat);
        setSimLng(lng);
        setPickTarget('none');
        setActiveTab('simulator');
        setSimResult(findFencesForPoint({ lat, lng }, fences));
        return;
      }
      if (pickTarget === 'locate' && locateDraft) {
        setLocateDraft((prev) => (prev ? { ...prev, lat, lng } : null));
        setPickTarget('none');
        setActiveTab('locations');
        return;
      }
      if (editMode !== 'none') {
        if (formData.shape === 'circle') {
          setFormData((prev) => ({ ...prev, centerLat: lat, centerLng: lng }));
        } else {
          setFormData((prev) => ({
            ...prev,
            polygonPoints: [...prev.polygonPoints, { lat, lng }]
          }));
        }
      }
    },
    [pickTarget, locateDraft, editMode, formData.shape, fences]
  );

  const handleUpdateDraftCenter = useCallback((lat: number, lng: number) => {
    setFormData((prev) => ({ ...prev, centerLat: lat, centerLng: lng }));
  }, []);

  const handleUpdateDraftVertex = useCallback((idx: number, lat: number, lng: number) => {
    setFormData((prev) => ({
      ...prev,
      polygonPoints: prev.polygonPoints.map((pt, i) => (i === idx ? { lat, lng } : pt))
    }));
  }, []);

  const handleRequestSaveFence = () => {
    setFormValidationError(null);
    if (!formData.nameAr.trim() || !formData.nameEn.trim()) {
      setFormValidationError(
        isAr ? 'يرجى إدخال اسم السياج بالعربية والإنجليزية' : 'Please enter both Arabic and English fence names'
      );
      return;
    }

    if (formData.shape === 'circle') {
      const check = validateCircle(
        { lat: Number(formData.centerLat), lng: Number(formData.centerLng) },
        Number(formData.radiusMeters)
      );
      if (!check.valid) {
        setFormValidationError((isAr ? check.errorAr : check.errorEn) || 'Invalid circle');
        return;
      }
    } else {
      const check = validatePolygon(formData.polygonPoints);
      if (!check.valid) {
        setFormValidationError((isAr ? check.errorAr : check.errorEn) || 'Invalid polygon');
        return;
      }
    }

    const bodyPayload: Record<string, any> = {
      nameAr: formData.nameAr.trim(),
      nameEn: formData.nameEn.trim(),
      color: formData.color,
      shape: formData.shape,
      purpose: formData.purpose,
      enforcement: formData.enforcement,
      matchBy: formData.matchBy,
      governorateId: formData.governorateId,
      status: formData.status,
      center:
        formData.shape === 'circle'
          ? { lat: Number(formData.centerLat), lng: Number(formData.centerLng) }
          : undefined,
      radiusMeters: formData.shape === 'circle' ? Number(formData.radiusMeters) : undefined,
      polygon: formData.shape === 'polygon' ? formData.polygonPoints : undefined
    };

    setDialogAction({
      type: editMode === 'create' ? 'create' : 'update',
      title:
        editMode === 'create'
          ? isAr
            ? 'تأكيد إنشاء السياج الجغرافي'
            : 'Confirm Create Geofence'
          : isAr
          ? 'تأكيد تعديل السياج الجغرافي'
          : 'Confirm Update Geofence',
      description:
        isAr
          ? `سيتم حفظ السياج "${bodyPayload.nameAr}" (${draftAreaKm2} كم²) وتوثيقه في سجل التدقيق.`
          : `This will save "${bodyPayload.nameEn}" (${draftAreaKm2} km²) and record it in the audit log.`,
      danger: false,
      payload: bodyPayload
    });
  };

  const executeAction = async (act: { type: string; payload?: any; reason: string }) => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      let res: Response | undefined;
      if (act.type === 'create') {
        res = await fetch('/api/admin/geofences', {
          method: 'POST',
          headers: { ...ADMIN_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...act.payload, reason: act.reason })
        });
      } else if (act.type === 'update' && selectedFence) {
        res = await fetch(`/api/admin/geofences/${selectedFence.id}`, {
          method: 'PUT',
          headers: { ...ADMIN_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...act.payload, reason: act.reason })
        });
      } else if (act.type === 'archive' && act.payload?.id) {
        res = await fetch(`/api/admin/geofences/${act.payload.id}`, {
          method: 'DELETE',
          headers: { ...ADMIN_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify({ reason: act.reason })
        });
      } else if (act.type === 'locate' && act.payload) {
        res = await fetch('/api/admin/geofences/locate', {
          method: 'POST',
          headers: { ...ADMIN_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...act.payload, reason: act.reason })
        });
      } else if (act.type === 'import' && act.payload) {
        res = await fetch('/api/admin/geofences/import-geojson', {
          method: 'POST',
          headers: { ...ADMIN_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify({ geojson: act.payload.geojson, reason: act.reason })
        });
      } else if (act.type === 'members' && act.payload?.id) {
        res = await fetch(`/api/admin/geofences/${act.payload.id}/members`, {
          method: 'POST',
          headers: { ...ADMIN_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify({ members: act.payload.members, reason: act.reason })
        });
      } else if (act.type === 'policy' && act.payload?.outsideCoveragePolicy) {
        res = await fetch('/api/admin/delivery/settings', {
          method: 'PATCH',
          headers: { ...ADMIN_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            outsideCoveragePolicy: act.payload.outsideCoveragePolicy,
            reason: act.reason
          })
        });
      }

      const json = await res?.json().catch(() => ({}));
      if (res?.ok && json?.success) {
        const warningsList: string[] = Array.isArray(json?.warnings) ? json.warnings : [];
        const baseMsg = json.message || (isAr ? 'تم التنفيذ بنجاح' : 'Action completed');
        setSuccessMsg(warningsList.length > 0 ? `${baseMsg} (${warningsList.join(' | ')})` : baseMsg);

        if (act.type === 'import') {
          const report = json?.report as GeoJSONImportReport | undefined;
          if (report && report.rejectedCount > 0) {
            const rejectedDetails = report.rejected
              .map((r) => `${r.name}: ${isAr ? r.reasonAr : r.reasonEn}`)
              .join(' • ');
            setErrorMsg(
              isAr
                ? `تم قبول ${report.importedCount} ورُفض ${report.rejectedCount}: ${rejectedDetails}`
                : `Imported ${report.importedCount}, rejected ${report.rejectedCount}: ${rejectedDetails}`
            );
            if (report.importedCount === 0) {
              setImportError(rejectedDetails);
            } else {
              setShowImportModal(false);
              setImportText('');
            }
          } else {
            setShowImportModal(false);
            setImportText('');
          }
        }
        if (act.type === 'create' || act.type === 'update') {
          setEditMode('none');
          setSelectedFence(json.data || null);
        }
        if (act.type === 'locate') {
          setLocateDraft(null);
        }
        await loadData();
        setTimeout(() => setSuccessMsg(null), 5000);
      } else {
        const invalidList = Array.isArray(json?.invalidMembers) ? json.invalidMembers : [];
        const invalidDetails = invalidList
          .map((m: any) => `${m.id || m.type}: ${isAr ? m.reasonAr : m.reasonEn}`)
          .join(' • ');
        const fullErr = invalidDetails
          ? `${json?.message || ''} (${invalidDetails})`.trim()
          : json?.message || (isAr ? 'فشل تنفيذ الإجراء' : 'Failed to execute action');
        if (act.type === 'import') {
          setImportError(fullErr);
        }
        setErrorMsg(fullErr);
      }
    } catch {
      setErrorMsg(isAr ? 'خطأ في الاتصال بالخادم' : 'Server connection error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailFence || !noteInput.trim()) return;
    setSavingNote(true);
    try {
      const res = await fetch(`/api/admin/geofences/${detailFence.id}/notes`, {
        method: 'POST',
        headers: { ...ADMIN_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: noteInput.trim() })
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json?.success) {
        setNoteInput('');
        await loadData();
      } else {
        setErrorMsg(json?.message || (isAr ? 'تعذر إضافة الملاحظة' : 'Failed to add note'));
      }
    } catch {
      setErrorMsg(isAr ? 'تعذر إضافة الملاحظة' : 'Failed to add note');
    } finally {
      setSavingNote(false);
    }
  };

  const toggleMember = (member: GeoFenceMember) => {
    setDraftMembers((prev) => {
      const exists = prev.some((m) => m.type === member.type && m.id === member.id);
      if (exists) {
        return prev.filter((m) => !(m.type === member.type && m.id === member.id));
      }
      return [...prev, member];
    });
  };

  const runSimulator = () => {
    const matches = findFencesForPoint({ lat: simLat, lng: simLng }, fences);
    setSimResult(matches);
  };

  const exportGeoJSONFile = () => {
    const json = fencesToGeoJSON(fences);
    const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dalil_geofences_${Date.now()}.geojson`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGeoJSONFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImportText(String(reader.result || ''));
      setImportError(null);
    };
    reader.readAsText(file);
  };

  const handleConfirmImportGeoJSON = () => {
    setImportError(null);
    try {
      const parsed = JSON.parse(importText);
      if (!parsed || parsed.type !== 'FeatureCollection' || !Array.isArray(parsed.features)) {
        setImportError(
          isAr
            ? 'يجب أن يكون الملف بصيغة GeoJSON FeatureCollection صالحة'
            : 'Input must be a valid GeoJSON FeatureCollection'
        );
        return;
      }
      setDialogAction({
        type: 'import',
        title: isAr ? 'استيراد سياجات GeoJSON' : 'Import GeoJSON Fences',
        description: isAr
          ? `سيتم استيراد ${parsed.features.length} معلم جغرافي إلى النظام.`
          : `Import ${parsed.features.length} GeoJSON feature(s) as geofences.`,
        danger: false,
        payload: { geojson: parsed }
      });
    } catch {
      setImportError(isAr ? 'صيغة JSON غير صالحة' : 'Invalid JSON syntax');
    }
  };

  const filteredFences = useMemo(() => {
    return fences.filter((f) => {
      if (statusFilter !== 'all' && f.status !== statusFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.trim().toLowerCase();
        return (
          f.nameAr.toLowerCase().includes(q) ||
          f.nameEn.toLowerCase().includes(q) ||
          f.id.toLowerCase().includes(q) ||
          f.purpose.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [fences, statusFilter, searchTerm]);

  const formatPurposeLabel = (purpose: GeoFencePurpose) => {
    switch (purpose) {
      case 'delivery_zone':
        return isAr ? 'نطاق توصيل' : 'Delivery Zone';
      case 'supplier_exclusive':
        return isAr ? 'توزيع حصري للمورد' : 'Supplier Exclusive';
      case 'restricted':
        return isAr ? 'منطقة مقيدة' : 'Restricted Zone';
      case 'governorate':
        return isAr ? 'حدود محافظة' : 'Governorate';
      default:
        return purpose;
    }
  };

  const formatEnforcementLabel = (enf: GeoFenceEnforcement) =>
    enf === 'strict_block'
      ? isAr
        ? 'منع صارم (G3)'
        : 'Strict Block (G3)'
      : isAr
      ? 'تنبيه فقط'
      : 'Warning Only';

  return (
    <div className="space-y-5 pb-12" dir={isAr ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl shadow-2xs border border-[#E5E7EB]">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#221F1F] flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-emerald-50 text-[#00A046] flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </span>
            <span>
              {isAr ? 'إدارة السياقات الجغرافية ومناطق التغطية (G1+G2)' : 'Geofencing & Zoning (G1+G2)'}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            {isAr
              ? 'رسم الدوائر والمضلعات الحرة، الاكتشاف التلقائي للطلبات، ربط الأعضاء، ومواقع المتاجر والموردين.'
              : 'Draw circles and polygons, auto-discover delivery zones, assign members, and manage store/supplier coordinates.'}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#F9FAFB] border border-[#E5E7EB] text-[#221F1F] hover:bg-slate-100 rounded-xl text-xs font-bold cursor-pointer transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isAr ? 'تحديث' : 'Refresh'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setImportError(null);
              setShowImportModal(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#E5E7EB] text-[#221F1F] hover:bg-[#F9FAFB] rounded-xl text-xs font-bold cursor-pointer transition"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{isAr ? 'استيراد GeoJSON' : 'Import GeoJSON'}</span>
          </button>
          <button
            type="button"
            onClick={exportGeoJSONFile}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#221F1F] text-white hover:bg-black rounded-xl text-xs font-bold cursor-pointer transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isAr ? 'تصدير GeoJSON' : 'Export GeoJSON'}</span>
          </button>
          <button
            type="button"
            onClick={startCreateFence}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#00A046] text-white hover:bg-[#008A3C] rounded-xl text-xs font-extrabold cursor-pointer transition shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>{isAr ? 'سياج جغرافي جديد' : 'New Geofence'}</span>
          </button>
        </div>
      </div>

      {/* G3 Outside Coverage Policy Setting Strip */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="text-xs sm:text-sm font-extrabold text-[#221F1F] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#00A046]" />
            <span>
              {isAr
                ? 'سياسة المهام خارج نطاق جميع السياجات (G3)'
                : 'Policy for Jobs Outside All Active Geofences (G3)'}
            </span>
          </div>
          <p className="text-[11px] text-[#6B7280]">
            {outsideCoveragePolicy === 'admin_only'
              ? isAr
                ? 'الوضع الحالي: إسناد إداري بتجاوز فقط (تُخفى المهام خارج السياجات عن بوابة الشركاء).'
                : 'Current: Admin override only (outside-coverage jobs are hidden from Partner Portal).'
              : isAr
              ? 'الوضع الحالي: السماح للشركاء مع تحذير (تظهر المهام خارج السياجات في البوابة مع تنبيه).'
              : 'Current: Allow partners with warning banner.'}
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (outsideCoveragePolicy === 'admin_only') return;
              setDialogAction({
                type: 'policy',
                title: isAr
                  ? 'تغيير سياسة المهام خارج التغطية إلى إسناد إداري فقط'
                  : 'Set Outside-Coverage Policy to Admin Only',
                description: isAr
                  ? 'لن تظهر المهام خارج جميع السياجات النشطة للشركاء، وستتطلب تجاوزاً إدارياً عند التوزيع.'
                  : 'Outside-coverage jobs will require admin override.',
                danger: false,
                payload: { outsideCoveragePolicy: 'admin_only' }
              });
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
              outsideCoveragePolicy === 'admin_only'
                ? 'bg-[#221F1F] text-white'
                : 'text-[#4A4747] hover:bg-white'
            }`}
          >
            {isAr ? 'إسناد إداري فقط' : 'Admin Only'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (outsideCoveragePolicy === 'allow_with_warning') return;
              setDialogAction({
                type: 'policy',
                title: isAr
                  ? 'تغيير سياسة المهام خارج التغطية إلى السماح مع تحذير'
                  : 'Set Outside-Coverage Policy to Allow with Warning',
                description: isAr
                  ? 'ستظهر المهام خارج السياجات النشطة للشركاء والسائقين المؤهلين مع شارة تحذير واضحة.'
                  : 'Partners will see outside-coverage jobs with a warning badge.',
                danger: false,
                payload: { outsideCoveragePolicy: 'allow_with_warning' }
              });
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
              outsideCoveragePolicy === 'allow_with_warning'
                ? 'bg-[#00A046] text-white'
                : 'text-[#4A4747] hover:bg-white'
            }`}
          >
            {isAr ? 'السماح مع تحذير' : 'Allow w/ Warning'}
          </button>
        </div>
      </div>

      {/* Interactive Pick Mode Banner */}
      {pickTarget !== 'none' && (
        <div className="bg-blue-50 border border-blue-200 text-blue-900 px-4 py-3 rounded-xl text-xs font-bold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Crosshair className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              {pickTarget === 'simulator'
                ? isAr
                  ? 'انقر في أي مكان على الخريطة لاختيار نقطة الاختبار في المحاكي.'
                  : 'Click anywhere on the map to pick test coordinates for the simulator.'
                : isAr
                ? `انقر على الخريطة لتحديد الموقع الجديد لـ "${locateDraft?.name || ''}".`
                : `Click anywhere on the map to pick new coordinates for "${locateDraft?.name || ''}".`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setPickTarget('none')}
            className="px-2.5 py-1 bg-white border border-blue-200 rounded-lg text-[11px] font-bold hover:bg-blue-100 cursor-pointer"
          >
            {isAr ? 'إلغاء' : 'Cancel'}
          </button>
        </div>
      )}

      {/* Alerts */}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-bold flex items-center justify-between gap-2">
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-xs font-bold flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            {successMsg}
          </span>
          <button type="button" onClick={() => setSuccessMsg(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-[#E5E7EB] gap-4 sm:gap-6 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('map')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'map'
              ? 'border-[#00A046] text-[#00A046]'
              : 'border-transparent text-[#6B7280] hover:text-[#221F1F]'
          }`}
        >
          <MapIcon className="w-4 h-4" />
          <span>{isAr ? 'محرر الخريطة الجغرافية' : 'Geofence Map Editor'}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('list')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'list'
              ? 'border-[#00A046] text-[#00A046]'
              : 'border-transparent text-[#6B7280] hover:text-[#221F1F]'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>{isAr ? `قائمة السياقات (${fences.length})` : `Geofences (${fences.length})`}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('locations')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'locations'
              ? 'border-[#00A046] text-[#00A046]'
              : 'border-transparent text-[#6B7280] hover:text-[#221F1F]'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>{isAr ? 'مواقع المتاجر والموردين' : 'Stores & Suppliers'}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('simulator')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'simulator'
              ? 'border-[#00A046] text-[#00A046]'
              : 'border-transparent text-[#6B7280] hover:text-[#221F1F]'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>{isAr ? 'محاكي السياقات' : 'Coverage Simulator'}</span>
        </button>
      </div>

      {/* TAB 1: MAP EDITOR */}
      {activeTab === 'map' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {/* Map Canvas */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-2xs border border-[#E5E7EB] overflow-hidden flex flex-col h-[560px]">
            <div className="px-4 py-3 border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2 bg-[#F9FAFB]">
              <span className="text-xs sm:text-sm font-extrabold text-[#221F1F]">
                {isAr ? 'خريطة العراق التفاعلية (Google Maps)' : 'Interactive Iraq Map'}
              </span>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-[11px] font-bold text-[#4A4747] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showEntityPins}
                    onChange={(e) => setShowEntityPins(e.target.checked)}
                    className="rounded border-slate-300 text-[#00A046]"
                  />
                  <span>{isAr ? 'إظهار المتاجر والموردين' : 'Show Stores & Suppliers'}</span>
                </label>
                <span className="text-[11px] font-bold text-[#6B7280]">
                  {fences.filter((f) => f.status === 'active').length}{' '}
                  {isAr ? 'سياج نشط' : 'active'}
                </span>
              </div>
            </div>

            <div className="flex-1 relative">
              {!apiKey ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-[#F9FAFB] text-center">
                  <MapPin className="w-12 h-12 text-slate-400 mb-3" />
                  <h3 className="text-base font-bold text-[#221F1F] mb-1">
                    {isAr ? 'مفتاح Google Maps غير متوفر' : 'Google Maps API Key Missing'}
                  </h3>
                  <p className="text-xs text-[#6B7280] max-w-md">
                    {isAr
                      ? 'العرض التفاعلي للخريطة معطل لعدم توفر المفتاح، ولكن جميع أدوات الإنشاء بالإحداثيات، القائمة، المحاكي، وإدارة المواقع تعمل بالكامل.'
                      : 'Map preview is disabled without an API key, while coordinate creation, lists, simulator, and locations remain fully functional.'}
                  </p>
                </div>
              ) : (
                <ErrorBoundary
                  language={language}
                  compact
                  fallbackTitle={isAr ? 'تعذر تشغيل عرض الخريطة' : 'Map display error'}
                >
                  <APIProvider
                    apiKey={apiKey}
                    libraries={MAPS_LIBRARIES}
                    language={isAr ? 'ar' : 'en'}
                    region="IQ"
                    onError={handleMapsApiError}
                  >
                    <GeofenceMapSurface
                      isAr={isAr}
                      mapsLoadError={mapsLoadError}
                      fences={fences}
                      selectedFence={selectedFence}
                      editMode={editMode}
                      formData={formData}
                      showEntityPins={showEntityPins}
                      locations={locations}
                      pickTarget={pickTarget}
                      onSelectFence={(f) => setSelectedFence(f)}
                      onMapPickPoint={handleMapPickPoint}
                      onUpdateDraftVertex={handleUpdateDraftVertex}
                      onUpdateDraftCenter={handleUpdateDraftCenter}
                    />
                  </APIProvider>
                </ErrorBoundary>
              )}
            </div>
          </div>

          {/* Right Sidebar: Create/Edit Form OR Selected Fence + Overlap Analytics */}
          <div className="space-y-4">
            {editMode !== 'none' ? (
              <div className="bg-white p-5 rounded-2xl shadow-2xs border border-[#00A046]/30 space-y-4">
                <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
                  <h3 className="text-sm font-extrabold text-[#221F1F]">
                    {editMode === 'create'
                      ? isAr
                        ? 'إنشاء سياج جغرافي جديد'
                        : 'Create New Geofence'
                      : isAr
                      ? 'تعديل السياج الجغرافي'
                      : 'Edit Geofence'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setEditMode('none');
                      setFormValidationError(null);
                    }}
                    className="p-1 text-[#6B7280] hover:text-[#221F1F] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-[#221F1F] mb-1">
                      {isAr ? 'الاسم بالعربية *' : 'Arabic Name *'}
                    </label>
                    <input
                      type="text"
                      value={formData.nameAr}
                      onChange={(e) => setFormData((p) => ({ ...p, nameAr: e.target.value }))}
                      placeholder={isAr ? 'مثال: نطاق الكرخ الشمالي' : 'e.g. North Karkh Zone'}
                      className="w-full px-3 py-2 rounded-xl border border-[#D1D5DB] focus:outline-none focus:border-[#00A046]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#221F1F] mb-1">
                      {isAr ? 'الاسم بالإنجليزية *' : 'English Name *'}
                    </label>
                    <input
                      type="text"
                      value={formData.nameEn}
                      onChange={(e) => setFormData((p) => ({ ...p, nameEn: e.target.value }))}
                      placeholder="North Karkh Delivery Zone"
                      className="w-full px-3 py-2 rounded-xl border border-[#D1D5DB] focus:outline-none focus:border-[#00A046]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-bold text-[#221F1F] mb-1">
                        {isAr ? 'الشكل' : 'Shape'}
                      </label>
                      <select
                        value={formData.shape}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, shape: e.target.value as GeoFenceShape }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-[#D1D5DB] bg-white font-bold"
                      >
                        <option value="circle">{isAr ? 'دائرة (Circle)' : 'Circle'}</option>
                        <option value="polygon">{isAr ? 'مضلع حر (Polygon)' : 'Polygon'}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-[#221F1F] mb-1">
                        {isAr ? 'المحافظة' : 'Governorate'}
                      </label>
                      <select
                        value={formData.governorateId}
                        onChange={(e) => {
                          const gov = IRAQ_GOVERNORATE_PRESETS.find((g) => g.id === e.target.value);
                          setFormData((p) => ({
                            ...p,
                            governorateId: e.target.value,
                            centerLat: gov ? gov.lat : p.centerLat,
                            centerLng: gov ? gov.lng : p.centerLng
                          }));
                        }}
                        className="w-full px-2.5 py-2 rounded-xl border border-[#D1D5DB] bg-white font-bold"
                      >
                        {IRAQ_GOVERNORATE_PRESETS.map((g) => (
                          <option key={g.id} value={g.id}>
                            {isAr ? g.nameAr : g.nameEn}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-bold text-[#221F1F] mb-1">
                        {isAr ? 'الغرض' : 'Purpose'}
                      </label>
                      <select
                        value={formData.purpose}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, purpose: e.target.value as GeoFencePurpose }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-[#D1D5DB] bg-white font-bold"
                      >
                        <option value="delivery_zone">{isAr ? 'نطاق توصيل' : 'Delivery Zone'}</option>
                        <option value="supplier_exclusive">
                          {isAr ? 'توزيع حصري' : 'Supplier Exclusive'}
                        </option>
                        <option value="restricted">{isAr ? 'منطقة مقيدة' : 'Restricted'}</option>
                        <option value="governorate">{isAr ? 'محافظة' : 'Governorate'}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-[#221F1F] mb-1">
                        {isAr ? 'سياسة التطبيق' : 'Enforcement'}
                      </label>
                      <select
                        value={formData.enforcement}
                        onChange={(e) =>
                          setFormData((p) => ({
                            ...p,
                            enforcement: e.target.value as GeoFenceEnforcement
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-[#D1D5DB] bg-white font-bold"
                      >
                        <option value="warning_only">{isAr ? 'تنبيه فقط' : 'Warning Only'}</option>
                        <option value="strict_block">{isAr ? 'منع صارم (G3)' : 'Strict Block (G3)'}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-[#221F1F] mb-1">
                      {isAr ? 'نقطة المطابقة (matchBy)' : 'Match By Coordinates'}
                    </label>
                    <select
                      value={formData.matchBy}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, matchBy: e.target.value as GeoFenceMatchBy }))
                      }
                      className="w-full px-2.5 py-2 rounded-xl border border-[#D1D5DB] bg-white font-bold"
                    >
                      <option value="store_location">
                        {isAr ? 'موقع المتجر / التسليم (dropoff_location)' : 'Store / Dropoff Location'}
                      </option>
                      <option value="pickup_location">
                        {isAr ? 'موقع المستودع / الاستلام (pickup_location)' : 'Warehouse / Pickup Location'}
                      </option>
                      <option value="both">
                        {isAr ? 'نقطة الاستلام والتسليم معاً (both)' : 'Both Pickup & Dropoff'}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-[#221F1F] mb-1.5">
                      {isAr ? 'لون السياج' : 'Color'}
                    </label>
                    <div className="flex items-center gap-2">
                      {COLOR_SWATCHES.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setFormData((p) => ({ ...p, color: c }))}
                          className={`w-6 h-6 rounded-full cursor-pointer border-2 transition ${
                            formData.color === c ? 'border-[#111827] scale-110' : 'border-transparent'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>

                  {formData.shape === 'circle' ? (
                    <div className="p-3 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] space-y-2.5">
                      <div className="text-[11px] font-bold text-[#4A4747]">
                        {isAr
                          ? 'انقر على الخريطة أو اسحب العلامة لتحديد المركز:'
                          : 'Click map or drag marker to position center:'}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-[#6B7280]">Lat</label>
                          <input
                            type="number"
                            step="0.0001"
                            value={formData.centerLat}
                            onChange={(e) =>
                              setFormData((p) => ({
                                ...p,
                                centerLat: parseFloat(e.target.value) || 0
                              }))
                            }
                            className="w-full px-2.5 py-1.5 border border-[#D1D5DB] rounded-lg font-mono text-xs bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-[#6B7280]">Lng</label>
                          <input
                            type="number"
                            step="0.0001"
                            value={formData.centerLng}
                            onChange={(e) =>
                              setFormData((p) => ({
                                ...p,
                                centerLng: parseFloat(e.target.value) || 0
                              }))
                            }
                            className="w-full px-2.5 py-1.5 border border-[#D1D5DB] rounded-lg font-mono text-xs bg-white"
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                          <span>{isAr ? 'نصف القطر (متر)' : 'Radius (meters)'}</span>
                          <span className="font-mono text-[#00A046]">
                            {(formData.radiusMeters / 1000).toFixed(1)} {isAr ? 'كم' : 'km'}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={500}
                          max={100000}
                          step={500}
                          value={Math.min(100000, Math.max(500, formData.radiusMeters || 500))}
                          onChange={(e) =>
                            setFormData((p) => ({
                              ...p,
                              radiusMeters: parseInt(e.target.value, 10) || 1000
                            }))
                          }
                          className="w-full accent-[#00A046]"
                        />
                        <input
                          type="number"
                          min={500}
                          max={100000}
                          value={formData.radiusMeters}
                          onChange={(e) =>
                            setFormData((p) => ({
                              ...p,
                              radiusMeters: parseInt(e.target.value, 10) || 0
                            }))
                          }
                          className="w-full mt-1 px-2.5 py-1.5 border border-[#D1D5DB] rounded-lg font-mono text-xs bg-white"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#4A4747]">
                          {isAr
                            ? `نقاط المضلع (${formData.polygonPoints.length} / 3+ مطلوب)`
                            : `Vertices (${formData.polygonPoints.length} / 3+ required)`}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((p) => ({
                                ...p,
                                polygonPoints: p.polygonPoints.slice(0, -1)
                              }))
                            }
                            disabled={formData.polygonPoints.length === 0}
                            className="p-1.5 rounded-lg bg-white border border-[#E5E7EB] text-[#4A4747] disabled:opacity-40 cursor-pointer"
                            title={isAr ? 'تراجع عن آخر نقطة' : 'Undo last point'}
                          >
                            <Undo2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setFormData((p) => ({ ...p, polygonPoints: [] }))}
                            disabled={formData.polygonPoints.length === 0}
                            className="px-2 py-1 rounded-lg bg-white border border-[#E5E7EB] text-[10px] font-bold text-red-600 disabled:opacity-40 cursor-pointer"
                          >
                            {isAr ? 'مسح' : 'Clear'}
                          </button>
                        </div>
                      </div>
                      <p className="text-[11px] text-[#6B7280]">
                        {isAr
                          ? 'انقر على الخريطة لإضافة زوايا المضلع، أو أضف مربعاً حول المركز الحالي:'
                          : 'Click map directly to plot vertices, or insert a quick bounding box:'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          const cLat = formData.centerLat;
                          const cLng = formData.centerLng;
                          setFormData((p) => ({
                            ...p,
                            polygonPoints: [
                              { lat: Number((cLat + 0.03).toFixed(5)), lng: Number((cLng - 0.03).toFixed(5)) },
                              { lat: Number((cLat + 0.03).toFixed(5)), lng: Number((cLng + 0.03).toFixed(5)) },
                              { lat: Number((cLat - 0.03).toFixed(5)), lng: Number((cLng + 0.03).toFixed(5)) },
                              { lat: Number((cLat - 0.03).toFixed(5)), lng: Number((cLng - 0.03).toFixed(5)) }
                            ]
                          }));
                        }}
                        className="w-full py-1.5 px-2.5 rounded-lg bg-white border border-[#D1D5DB] hover:border-[#00A046] text-[11px] font-bold text-[#221F1F] cursor-pointer"
                      >
                        {isAr ? '+ توليد مضلع مبدئي حول المحافظة' : '+ Generate Starter Polygon'}
                      </button>

                      {formData.polygonPoints.length > 0 && (
                        <div className="max-h-28 overflow-y-auto space-y-1 text-[10px] font-mono bg-white p-2 rounded-lg border border-[#E5E7EB]">
                          {formData.polygonPoints.map((pt, i) => (
                            <div key={i} className="flex items-center justify-between">
                              <span>
                                #{i + 1}: {pt.lat}, {pt.lng}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setFormData((p) => ({
                                    ...p,
                                    polygonPoints: p.polygonPoints.filter((_, idx) => idx !== i)
                                  }))
                                }
                                className="text-red-500 hover:text-red-700 cursor-pointer"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                    <span className="font-bold text-emerald-900">
                      {isAr ? 'المساحة التقديرية' : 'Estimated Area'}
                    </span>
                    <span className="font-mono font-extrabold text-emerald-700">
                      {draftAreaKm2} {isAr ? 'كم²' : 'km²'}
                    </span>
                  </div>

                  {(formValidationError || (liveValidation && !liveValidation.valid)) && (
                    <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-red-700 font-bold text-[11px]">
                      {formValidationError ||
                        (isAr ? liveValidation?.errorAr : liveValidation?.errorEn)}
                    </div>
                  )}

                  {liveValidation?.warnings && liveValidation.warnings.length > 0 && (
                    <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 font-bold text-[11px]">
                      {liveValidation.warnings.join(' • ')}
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleRequestSaveFence}
                      className="flex-1 py-2.5 bg-[#00A046] hover:bg-[#008A3C] text-white font-extrabold rounded-xl cursor-pointer transition"
                    >
                      {editMode === 'create'
                        ? isAr
                          ? 'حفظ السياج الجديد'
                          : 'Save New Geofence'
                        : isAr
                        ? 'حفظ التعديلات'
                        : 'Save Changes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditMode('none')}
                      className="px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] text-[#4A4747] font-bold rounded-xl cursor-pointer"
                    >
                      {isAr ? 'إلغاء' : 'Cancel'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              selectedFence && (
                <div className="bg-white p-5 rounded-2xl shadow-2xs border border-[#E5E7EB] space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: selectedFence.color }}
                        />
                        <h3 className="text-sm font-extrabold text-[#221F1F]">
                          {isAr ? selectedFence.nameAr : selectedFence.nameEn}
                        </h3>
                      </div>
                      <div className="text-[11px] font-mono text-[#6B7280] mt-0.5">
                        {selectedFence.id}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedFence(null)}
                      className="text-[#6B7280] hover:text-[#221F1F] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-[#F9FAFB] p-3 rounded-xl border border-[#E5E7EB]">
                    <div>
                      <div className="text-[10px] text-[#6B7280]">{isAr ? 'الشكل' : 'Shape'}</div>
                      <div className="font-bold">
                        {selectedFence.shape === 'circle'
                          ? isAr
                            ? 'دائرة'
                            : 'Circle'
                          : isAr
                          ? 'مضلع'
                          : 'Polygon'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#6B7280]">{isAr ? 'المساحة' : 'Area'}</div>
                      <div className="font-bold font-mono">{selectedFence.areaKm2} km²</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#6B7280]">{isAr ? 'الغرض' : 'Purpose'}</div>
                      <div className="font-bold">{formatPurposeLabel(selectedFence.purpose)}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#6B7280]">{isAr ? 'التطبيق' : 'Policy'}</div>
                      <div className="font-bold">
                        {formatEnforcementLabel(selectedFence.enforcement)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#6B7280]">
                        {isAr ? 'المهام المفتوحة بالداخل' : 'Open Jobs Inside'}
                      </div>
                      <div className="font-extrabold text-[#00A046] font-mono">
                        {selectedFenceStats ? selectedFenceStats.openJobsInsideCount : '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#6B7280]">
                        {isAr ? 'الأعضاء المؤهلون' : 'Eligible Members'}
                      </div>
                      <div className="font-extrabold text-[#221F1F] font-mono">
                        {selectedFenceStats ? selectedFenceStats.eligibleMembersCount : '—'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => startEditFence(selectedFence)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#00A046] hover:bg-[#008A3C] text-white text-xs font-bold cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{isAr ? 'تعديل' : 'Edit'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openMembersModal(selectedFence)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] hover:bg-slate-100 text-[#221F1F] text-xs font-bold cursor-pointer"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>
                        {isAr ? `الأعضاء (${selectedFence.members?.length || 0})` : `Members (${selectedFence.members?.length || 0})`}
                      </span>
                    </button>
                  </div>
                </div>
              )
            )}

            {/* Overlaps Card */}
            <div className="bg-white p-5 rounded-2xl shadow-2xs border border-[#E5E7EB]">
              <h3 className="text-sm font-extrabold text-[#221F1F] mb-3 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#00A046]" />
                <span>{isAr ? 'تحليل التداخلات الجغرافية' : 'Overlap Analytics'}</span>
              </h3>
              {overlaps.length === 0 ? (
                <p className="text-xs text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 p-3 rounded-xl">
                  {isAr
                    ? 'لا توجد تداخلات حرجة بين السياقات النشطة حالياً.'
                    : 'No critical overlaps between active fences.'}
                </p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {overlaps.map((ov, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center justify-between gap-2"
                    >
                      <span className="font-semibold truncate">
                        {ov.fenceAName} ↔ {ov.fenceBName}
                      </span>
                      <span className="font-mono font-extrabold shrink-0">{ov.overlapPercent}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Legend & G3 Rules Documentation */}
            <div className="bg-white p-5 rounded-2xl shadow-2xs border border-[#E5E7EB] space-y-3">
              <h3 className="text-sm font-extrabold text-[#221F1F]">
                {isAr ? 'دليل الأغراض وقواعد التوزيع (G3)' : 'Fence Purposes & G3 Rules'}
              </h3>
              <div className="space-y-2.5 text-[11px] text-[#4A4747] leading-relaxed">
                <div className="flex items-start gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-600 shrink-0 mt-1" />
                  <div>
                    <strong className="text-[#221F1F]">
                      {isAr ? 'نطاق توصيل / حدود محافظة:' : 'delivery_zone & governorate:'}
                    </strong>{' '}
                    {isAr
                      ? 'منطقة يُسمح فيها للأعضاء المضافين (شريك/سائق/مركبة) بالعمل؛ غير الأعضاء يُمنعون أو يُحذَّرون حسب سياسة التطبيق.'
                      : 'Region where assigned members are permitted to operate.'}
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-600 shrink-0 mt-1" />
                  <div>
                    <strong className="text-[#221F1F]">
                      {isAr ? 'توزيع حصري للمورد (supplier_exclusive):' : 'supplier_exclusive:'}
                    </strong>{' '}
                    {isAr
                      ? 'منطقة محجوزة لأسطول الموردين الأعضاء؛ لا يُسمح لأعضاء توصيل المنصة غير المنتمين إليها بمهامها.'
                      : 'Reserved for member supplier fleets; non-member platform carriers are blocked or warned.'}
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-600 shrink-0 mt-1" />
                  <div>
                    <strong className="text-[#221F1F]">
                      {isAr ? 'منطقة مقيدة / محظورة (restricted):' : 'restricted:'}
                    </strong>{' '}
                    {isAr
                      ? 'لا توزيع تلقائي ولا ظهور في بوابة الشركاء؛ متاح فقط بإسناد إداري مع تجاوز وسبب موثق (أو تحذير إذا كان warning_only).'
                      : 'Blocked for automatic dispatch; admin override required when strict_block.'}
                  </div>
                </div>
                <div className="pt-2 border-t border-[#F3F4F6] text-[10px] text-[#6B7280] space-y-1">
                  <div>
                    <strong>{isAr ? 'سياسة التطبيق:' : 'Enforcement:'}</strong>{' '}
                    {isAr
                      ? 'strict_block يمنع غير المؤهلين، وwarning_only يسمح مع تحذير وخفض الأولوية.'
                      : 'strict_block blocks; warning_only allows with warning and lower rank.'}
                  </div>
                  <div>
                    <strong>{isAr ? 'المطابقة (matchBy):' : 'Match By:'}</strong>{' '}
                    {isAr
                      ? 'نقطة التسليم (store_location)، الاستلام (pickup_location)، أو كلاهما (both). عند غياب أي سياج نشط يعمل التوزيع التقليدي بلا تغيير.'
                      : 'Dropoff, pickup, or both. When 0 active fences exist, legacy zone matching applies.'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GEOFENCES LIST (Mobile cards + Desktop table) */}
      {activeTab === 'list' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-[#E5E7EB] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={isAr ? 'ابحث باسم السياج أو المعرف...' : 'Search by name or ID...'}
              className="flex-1 px-3.5 py-2 rounded-xl border border-[#D1D5DB] text-xs sm:text-sm focus:outline-none focus:border-[#00A046]"
            />
            <div className="flex items-center gap-1.5">
              {(['active', 'archived', 'all'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
                    statusFilter === st
                      ? 'bg-[#00A046] text-white'
                      : 'bg-[#F9FAFB] border border-[#E5E7EB] text-[#4A4747]'
                  }`}
                >
                  {st === 'active'
                    ? isAr
                      ? 'النشطة'
                      : 'Active'
                    : st === 'archived'
                    ? isAr
                      ? 'المؤرشفة'
                      : 'Archived'
                    : isAr
                    ? 'الكل'
                    : 'All'}
                </button>
              ))}
            </div>
          </div>

          {filteredFences.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-10 text-center text-xs font-bold text-[#6B7280]">
              {isAr ? 'لا توجد سياجات مطابقة للبحث الحالي.' : 'No geofences match the current filter.'}
            </div>
          ) : (
            <>
              {/* Mobile Cards */}
              <div className="grid grid-cols-1 gap-3 md:hidden">
                {filteredFences.map((f) => (
                  <div
                    key={f.id}
                    className="bg-white rounded-2xl border border-[#E5E7EB] p-4 space-y-3 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-extrabold text-sm text-[#221F1F] flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: f.color }}
                          />
                          <span>{isAr ? f.nameAr : f.nameEn}</span>
                        </div>
                        <div className="text-[11px] font-mono text-[#6B7280] mt-0.5">{f.id}</div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          f.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {f.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                      <span className="px-2 py-1 bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg">
                        {f.shape === 'circle' ? (isAr ? 'دائرة' : 'Circle') : isAr ? 'مضلع' : 'Polygon'} •{' '}
                        {f.areaKm2} km²
                      </span>
                      <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-lg">
                        {formatPurposeLabel(f.purpose)}
                      </span>
                      <span className="px-2 py-1 bg-amber-50 text-amber-800 rounded-lg">
                        {formatEnforcementLabel(f.enforcement)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t border-[#F3F4F6] flex-wrap">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFence(f);
                          setActiveTab('map');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isAr ? 'الخريطة' : 'Map'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditFence(f)}
                        className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{isAr ? 'تعديل' : 'Edit'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openMembersModal(f)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>{f.members?.length || 0}</span>
                      </button>
                      {f.status !== 'archived' && (
                        <button
                          type="button"
                          onClick={() =>
                            setDialogAction({
                              type: 'archive',
                              title: isAr ? 'أرشفة السياج الجغرافي' : 'Archive Geofence',
                              danger: true,
                              payload: { id: f.id }
                            })
                          }
                          className="ms-auto px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{isAr ? 'أرشفة' : 'Archive'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block bg-white rounded-2xl shadow-2xs border border-[#E5E7EB] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-start border-collapse">
                    <thead>
                      <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-xs font-extrabold text-[#4A4747]">
                        <th className="p-4 text-start">{isAr ? 'اسم السياج' : 'Fence Name'}</th>
                        <th className="p-4 text-start">{isAr ? 'الشكل والمساحة' : 'Shape & Area'}</th>
                        <th className="p-4 text-start">{isAr ? 'الغرض والسياسة' : 'Purpose & Policy'}</th>
                        <th className="p-4 text-start">{isAr ? 'الأعضاء والملاحظات' : 'Members & Notes'}</th>
                        <th className="p-4 text-start">{isAr ? 'الحالة' : 'Status'}</th>
                        <th className="p-4 text-center">{isAr ? 'الإجراءات' : 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F3F4F6] text-xs sm:text-sm text-[#221F1F]">
                      {filteredFences.map((f) => (
                        <tr key={f.id} className="hover:bg-[#F9FAFB] transition">
                          <td className="p-4">
                            <div className="font-extrabold flex items-center gap-2">
                              <span
                                className="w-3 h-3 rounded-full shrink-0"
                                style={{ backgroundColor: f.color }}
                              />
                              <span>{isAr ? f.nameAr : f.nameEn}</span>
                            </div>
                            <div className="text-[11px] text-[#6B7280] font-mono mt-0.5">{f.id}</div>
                          </td>
                          <td className="p-4">
                            <span className="px-2.5 py-1 bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-xs font-bold">
                              {f.shape === 'circle'
                                ? isAr
                                  ? 'دائرة'
                                  : 'Circle'
                                : isAr
                                ? 'مضلع'
                                : 'Polygon'}
                            </span>
                            <div className="text-xs font-mono text-[#6B7280] mt-1">
                              {f.areaKm2} {isAr ? 'كم²' : 'km²'}
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-bold">
                              {formatPurposeLabel(f.purpose)}
                            </span>
                            <div className="text-xs text-[#6B7280] mt-1 font-semibold">
                              {formatEnforcementLabel(f.enforcement)}
                            </div>
                          </td>
                          <td className="p-4">
                            <button
                              type="button"
                              onClick={() => openMembersModal(f)}
                              className="text-xs font-bold text-[#00A046] hover:underline flex items-center gap-1.5 cursor-pointer"
                            >
                              <Users className="w-3.5 h-3.5" />
                              <span>
                                {f.members?.length || 0} {isAr ? 'عضو' : 'members'} •{' '}
                                {f.notes?.length || 0} {isAr ? 'ملاحظات' : 'notes'}
                              </span>
                            </button>
                          </td>
                          <td className="p-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                f.status === 'active'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {f.status}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedFence(f);
                                  setActiveTab('map');
                                }}
                                className="p-2 text-[#4A4747] hover:bg-slate-100 rounded-xl transition cursor-pointer"
                                title={isAr ? 'عرض على الخريطة' : 'View on Map'}
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => startEditFence(f)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition cursor-pointer"
                                title={isAr ? 'تعديل' : 'Edit'}
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openMembersModal(f)}
                                className="p-2 text-emerald-700 hover:bg-emerald-50 rounded-xl transition cursor-pointer"
                                title={isAr ? 'الأعضاء والملاحظات' : 'Members & Notes'}
                              >
                                <FileText className="w-4 h-4" />
                              </button>
                              {f.status !== 'archived' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDialogAction({
                                      type: 'archive',
                                      title: isAr ? 'أرشفة السياج الجغرافي' : 'Archive Geofence',
                                      danger: true,
                                      payload: { id: f.id }
                                    })
                                  }
                                  className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition cursor-pointer"
                                  title={isAr ? 'أرشفة السياج' : 'Archive'}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3: LOCATIONS MANAGER */}
      {activeTab === 'locations' && (
        <div className="space-y-5">
          {locateDraft && (
            <div className="bg-white rounded-2xl border border-[#00A046]/40 p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#221F1F]">
                  {isAr ? `تحديث إحداثيات: ${locateDraft.name}` : `Edit Location: ${locateDraft.name}`}
                </h3>
                <button
                  type="button"
                  onClick={() => setLocateDraft(null)}
                  className="text-[#6B7280] hover:text-[#221F1F] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-[#4A4747] mb-1">Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={locateDraft.lat}
                    onChange={(e) =>
                      setLocateDraft((p) => (p ? { ...p, lat: parseFloat(e.target.value) || 0 } : null))
                    }
                    className="w-full px-3 py-2 border border-[#D1D5DB] rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#4A4747] mb-1">Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={locateDraft.lng}
                    onChange={(e) =>
                      setLocateDraft((p) => (p ? { ...p, lng: parseFloat(e.target.value) || 0 } : null))
                    }
                    className="w-full px-3 py-2 border border-[#D1D5DB] rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#4A4747] mb-1">
                    {isAr ? 'وصف العنوان' : 'Address'}
                  </label>
                  <input
                    type="text"
                    value={locateDraft.address}
                    onChange={(e) =>
                      setLocateDraft((p) => (p ? { ...p, address: e.target.value } : null))
                    }
                    className="w-full px-3 py-2 border border-[#D1D5DB] rounded-xl"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setPickTarget('locate');
                    setActiveTab('map');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>{isAr ? 'التقاط من الخريطة' : 'Pick on Map'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDialogAction({
                      type: 'locate',
                      title: isAr ? 'تأكيد حفظ الموقع الجغرافي' : 'Confirm Save Coordinates',
                      danger: false,
                      payload: {
                        type: locateDraft.type,
                        id: locateDraft.id,
                        location: {
                          lat: locateDraft.lat,
                          lng: locateDraft.lng,
                          address: locateDraft.address
                        }
                      }
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-[#00A046] hover:bg-[#008A3C] text-white text-xs font-extrabold cursor-pointer"
                >
                  {isAr ? 'حفظ الموقع وتحديث التغطية' : 'Save & Recalculate Fences'}
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Stores */}
            <div className="bg-white rounded-2xl shadow-2xs border border-[#E5E7EB] p-5 space-y-3">
              <h3 className="text-sm sm:text-base font-extrabold text-[#221F1F] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#00A046]" />
                <span>{isAr ? 'مواقع المتاجر المسجلة' : 'Registered Stores'}</span>
              </h3>
              <div className="space-y-2.5">
                {locations.stores.map((st) => (
                  <div
                    key={st.id}
                    className="p-3.5 border border-[#E5E7EB] rounded-xl flex items-start justify-between gap-3 bg-[#F9FAFB]"
                  >
                    <div className="min-w-0 space-y-1">
                      <h4 className="font-extrabold text-[#221F1F] text-xs sm:text-sm truncate">
                        {st.name}
                      </h4>
                      <p className="text-[11px] text-[#6B7280] truncate">
                        {st.city} {st.district ? `— ${st.district}` : ''}
                      </p>
                      <p className="text-[11px] text-blue-700 font-mono" dir="ltr">
                        {st.location?.lat}, {st.location?.lng}
                      </p>
                      {st.matchingFences && st.matchingFences.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {st.matchingFences.map((mf) => (
                            <span
                              key={mf.id}
                              className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800"
                            >
                              {isAr ? mf.nameAr : mf.nameEn}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setLocateDraft({
                          type: 'store',
                          id: st.id,
                          name: st.name,
                          lat: st.location?.lat ?? 33.3152,
                          lng: st.location?.lng ?? 44.3661,
                          address: st.location?.address || st.address || ''
                        })
                      }
                      className="px-3 py-1.5 bg-white border border-[#E5E7EB] hover:border-[#00A046] rounded-lg text-xs font-bold text-[#221F1F] shrink-0 cursor-pointer"
                    >
                      {isAr ? 'تعديل' : 'Edit'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Suppliers */}
            <div className="bg-white rounded-2xl shadow-2xs border border-[#E5E7EB] p-5 space-y-3">
              <h3 className="text-sm sm:text-base font-extrabold text-[#221F1F] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span>{isAr ? 'مواقع استلام الموردين' : 'Supplier Pickup Locations'}</span>
              </h3>
              <div className="space-y-2.5">
                {locations.suppliers.map((sup) => (
                  <div
                    key={sup.id}
                    className="p-3.5 border border-[#E5E7EB] rounded-xl flex items-start justify-between gap-3 bg-[#F9FAFB]"
                  >
                    <div className="min-w-0 space-y-1">
                      <h4 className="font-extrabold text-[#221F1F] text-xs sm:text-sm truncate">
                        {sup.name}
                      </h4>
                      <p className="text-[11px] text-[#6B7280] truncate">
                        {sup.city} — {sup.address}
                      </p>
                      <p className="text-[11px] text-emerald-700 font-mono" dir="ltr">
                        {sup.pickupLocation?.lat}, {sup.pickupLocation?.lng}
                      </p>
                      {sup.matchingFences && sup.matchingFences.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {sup.matchingFences.map((mf) => (
                            <span
                              key={mf.id}
                              className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 text-blue-800"
                            >
                              {isAr ? mf.nameAr : mf.nameEn}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setLocateDraft({
                          type: 'supplier',
                          id: sup.id,
                          name: sup.name,
                          lat: sup.pickupLocation?.lat ?? 33.3152,
                          lng: sup.pickupLocation?.lng ?? 44.3661,
                          address: sup.pickupLocation?.address || sup.address || ''
                        })
                      }
                      className="px-3 py-1.5 bg-white border border-[#E5E7EB] hover:border-[#00A046] rounded-lg text-xs font-bold text-[#221F1F] shrink-0 cursor-pointer"
                    >
                      {isAr ? 'تعديل' : 'Edit'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SIMULATOR */}
      {activeTab === 'simulator' && (
        <div className="bg-white rounded-2xl shadow-2xs border border-[#E5E7EB] p-6 max-w-2xl mx-auto space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#221F1F] flex items-center gap-2">
                <Sliders className="w-5 h-5 text-[#00A046]" />
                <span>{isAr ? 'محاكي نقاط الاستعلام الجغرافي' : 'Geofence Point Simulator'}</span>
              </h3>
              <p className="text-xs text-[#6B7280] mt-1">
                {isAr
                  ? 'اختبر مطابقة أي نقطة إحداثيات مع جميع الدوائر والمضلعات الجغرافية النشطة.'
                  : 'Test GPS coordinates against all active circle and polygon geofences.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setPickTarget('simulator');
                setActiveTab('map');
              }}
              className="px-3 py-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>{isAr ? 'التقاط من الخريطة' : 'Pick on Map'}</span>
            </button>
          </div>

          {/* Quick city/zone presets */}
          <div className="flex flex-wrap gap-1.5">
            {IRAQ_GOVERNORATE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setSimLat(preset.lat);
                  setSimLng(preset.lng);
                  setSimResult(findFencesForPoint({ lat: preset.lat, lng: preset.lng }, fences));
                }}
                className="px-2.5 py-1 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] hover:border-[#00A046] text-[11px] font-bold text-[#221F1F] cursor-pointer"
              >
                {isAr ? preset.nameAr : preset.nameEn}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#221F1F] mb-1">
                {isAr ? 'خط العرض (Latitude)' : 'Latitude'}
              </label>
              <input
                type="number"
                step="0.0001"
                value={simLat}
                onChange={(e) => setSimLat(parseFloat(e.target.value) || 0)}
                className="w-full px-3.5 py-2 border border-[#D1D5DB] rounded-xl text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#221F1F] mb-1">
                {isAr ? 'خط الطول (Longitude)' : 'Longitude'}
              </label>
              <input
                type="number"
                step="0.0001"
                value={simLng}
                onChange={(e) => setSimLng(parseFloat(e.target.value) || 0)}
                className="w-full px-3.5 py-2 border border-[#D1D5DB] rounded-xl text-sm font-mono"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={runSimulator}
            className="w-full py-3 bg-[#00A046] text-white hover:bg-[#008A3C] font-extrabold rounded-xl shadow-xs cursor-pointer transition text-xs sm:text-sm"
          >
            {isAr ? 'تشغيل المحاكاة الفورية' : 'Run Instant Simulation'}
          </button>

          {simResult !== null && (
            <div className="p-4 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] space-y-3">
              <h4 className="text-xs sm:text-sm font-extrabold text-[#221F1F]">
                {isAr
                  ? `نتائج المطابقة (${simResult.length} سياج مطابق):`
                  : `Matching Results (${simResult.length} fences):`}
              </h4>
              {simResult.length === 0 ? (
                <p className="text-xs text-[#6B7280] font-semibold">
                  {isAr
                    ? 'النقطة خارج جميع السياقات الجغرافية النشطة حالياً.'
                    : 'These coordinates fall outside all active geofences.'}
                </p>
              ) : (
                <div className="space-y-2">
                  {simResult.map((f) => (
                    <div
                      key={f.id}
                      className="p-3 bg-white border border-[#E5E7EB] rounded-xl flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: f.color }}
                        />
                        <span className="font-extrabold text-[#221F1F] truncate">
                          {isAr ? f.nameAr : f.nameEn}
                        </span>
                        <span className="px-2 py-0.5 bg-slate-100 text-[#4A4747] rounded font-bold shrink-0">
                          {f.shape === 'circle'
                            ? isAr
                              ? 'دائرة'
                              : 'Circle'
                            : isAr
                            ? 'مضلع'
                            : 'Polygon'}
                        </span>
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded font-bold shrink-0">
                          {formatPurposeLabel(f.purpose)}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded font-extrabold shrink-0 ${
                          f.enforcement === 'strict_block'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {formatEnforcementLabel(f.enforcement)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Members & Notes Modal */}
      {detailFence && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          dir={isAr ? 'rtl' : 'ltr'}
        >
          <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-2xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between bg-[#F9FAFB]">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-[#221F1F]">
                  {isAr ? detailFence.nameAr : detailFence.nameEn}
                </h3>
                <p className="text-[11px] text-[#6B7280]">
                  {isAr ? 'إسناد الأعضاء والملاحظات الإدارية' : 'Member Assignment & Internal Notes'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailFence(null)}
                className="p-1.5 rounded-lg text-[#6B7280] hover:bg-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5 flex-1 text-xs">
              {/* Members Picker */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-[#221F1F] text-sm">
                    {isAr
                      ? `الأعضاء المسندون (${draftMembers.length})`
                      : `Assigned Members (${draftMembers.length})`}
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      setDialogAction({
                        type: 'members',
                        title: isAr ? 'حفظ أعضاء السياج' : 'Save Geofence Members',
                        danger: false,
                        payload: { id: detailFence.id, members: draftMembers }
                      })
                    }
                    className="px-3.5 py-1.5 rounded-xl bg-[#00A046] hover:bg-[#008A3C] text-white font-extrabold cursor-pointer"
                  >
                    {isAr ? 'حفظ إسناد الأعضاء' : 'Save Members'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {/* Stores */}
                  <div className="p-3 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] space-y-2 max-h-48 overflow-y-auto">
                    <div className="font-extrabold text-[#00A046]">
                      {isAr ? 'المتاجر' : 'Stores'}
                    </div>
                    {locations.stores.map((st) => {
                      const checked = draftMembers.some((m) => m.type === 'store' && m.id === st.id);
                      return (
                        <label key={st.id} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleMember({ type: 'store', id: st.id, name: st.name })}
                          />
                          <span className="truncate">{st.name}</span>
                        </label>
                      );
                    })}
                  </div>

                  {/* Suppliers */}
                  <div className="p-3 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] space-y-2 max-h-48 overflow-y-auto">
                    <div className="font-extrabold text-blue-700">
                      {isAr ? 'الموردون' : 'Suppliers'}
                    </div>
                    {locations.suppliers.map((sup) => {
                      const checked = draftMembers.some(
                        (m) => m.type === 'supplier' && m.id === sup.id
                      );
                      return (
                        <label key={sup.id} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              toggleMember({ type: 'supplier', id: sup.id, name: sup.name })
                            }
                          />
                          <span className="truncate">{sup.name}</span>
                        </label>
                      );
                    })}
                  </div>

                  {/* Delivery Partners */}
                  <div className="p-3 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] space-y-2 max-h-48 overflow-y-auto">
                    <div className="font-extrabold text-purple-700">
                      {isAr ? 'شركاء التوصيل' : 'Delivery Partners'}
                    </div>
                    {(locations.deliveryPartners || []).map((prt) => {
                      const checked = draftMembers.some(
                        (m) => m.type === 'delivery_partner' && m.id === prt.id
                      );
                      return (
                        <label key={prt.id} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              toggleMember({ type: 'delivery_partner', id: prt.id, name: prt.name })
                            }
                          />
                          <span className="truncate">{prt.name}</span>
                        </label>
                      );
                    })}
                  </div>

                  {/* Drivers */}
                  <div className="p-3 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] space-y-2 max-h-48 overflow-y-auto">
                    <div className="font-extrabold text-amber-800">
                      {isAr ? 'سائقو المنصة والشركاء' : 'Delivery Drivers'}
                    </div>
                    {locations.drivers.map((drv) => {
                      const checked = draftMembers.some(
                        (m) => (m.type === 'delivery_driver' || m.type === 'driver') && m.id === drv.id
                      );
                      return (
                        <label key={drv.id} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              toggleMember({ type: 'delivery_driver', id: drv.id, name: drv.name })
                            }
                          />
                          <span className="truncate">{drv.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-3 pt-4 border-t border-[#E5E7EB]">
                <h4 className="font-extrabold text-[#221F1F] text-sm">
                  {isAr ? 'الملاحظات الإدارية' : 'Internal Notes'}
                </h4>
                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder={isAr ? 'أضف ملاحظة تشغيلية...' : 'Add an internal note...'}
                    className="flex-1 px-3 py-2 rounded-xl border border-[#D1D5DB] focus:outline-none focus:border-[#00A046]"
                  />
                  <button
                    type="submit"
                    disabled={savingNote || !noteInput.trim()}
                    className="px-4 py-2 rounded-xl bg-[#221F1F] text-white font-bold disabled:opacity-50 cursor-pointer"
                  >
                    {isAr ? 'إضافة' : 'Add'}
                  </button>
                </form>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {(detailFence.notes || []).length === 0 ? (
                    <p className="text-[#6B7280]">{isAr ? 'لا توجد ملاحظات بعد.' : 'No notes yet.'}</p>
                  ) : (
                    detailFence.notes.map((n) => (
                      <div key={n.id} className="p-3 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB]">
                        <div className="font-bold text-[#221F1F]">{n.text}</div>
                        <div className="text-[10px] text-[#6B7280] mt-1">
                          {n.author} • {new Date(n.createdAt).toLocaleString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GeoJSON Import Modal */}
      {showImportModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          dir={isAr ? 'rtl' : 'ltr'}
        >
          <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between bg-[#F9FAFB]">
              <h3 className="text-sm sm:text-base font-extrabold text-[#221F1F]">
                {isAr ? 'استيراد سياجات GeoJSON' : 'Import GeoJSON Geofences'}
              </h3>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="text-[#6B7280] hover:text-[#221F1F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#221F1F] mb-1">
                  {isAr ? 'اختر ملف GeoJSON / JSON:' : 'Choose .geojson / .json file:'}
                </label>
                <input
                  type="file"
                  accept=".geojson,.json,application/json"
                  onChange={handleGeoJSONFileUpload}
                  className="block w-full text-xs text-[#4A4747]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#221F1F] mb-1">
                  {isAr ? 'أو الصق محتوى GeoJSON FeatureCollection:' : 'Or paste GeoJSON FeatureCollection:'}
                </label>
                <textarea
                  rows={6}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder='{"type":"FeatureCollection","features":[...]}'
                  className="w-full p-3 rounded-xl border border-[#D1D5DB] font-mono text-[11px]"
                  dir="ltr"
                />
              </div>
              {importError && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-red-700 font-bold">
                  {importError}
                </div>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#E5E7EB] font-bold text-[#4A4747] cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmImportGeoJSON}
                  disabled={!importText.trim()}
                  className="px-4 py-2 rounded-xl bg-[#00A046] hover:bg-[#008A3C] text-white font-extrabold disabled:opacity-50 cursor-pointer"
                >
                  {isAr ? 'استيراد وتوثيق' : 'Import & Audit'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm With Reason Dialog */}
      {dialogAction && (
        <ConfirmWithReasonDialog
          isOpen={Boolean(dialogAction)}
          title={dialogAction.title}
          description={
            dialogAction.description ||
            (isAr
              ? 'يرجى إدخال سبب إلزامي (5 أحرف على الأقل) لتسجيل التغيير في سجل التدقيق.'
              : 'Please enter a mandatory reason (at least 5 characters) for auditing.')
          }
          confirmLabel={isAr ? 'تأكيد التنفيذ' : 'Confirm'}
          danger={dialogAction.danger ?? true}
          loading={submitting}
          onConfirm={(reason) => {
            const actionCopy = dialogAction;
            setDialogAction(null);
            executeAction({
              type: actionCopy.type,
              payload: actionCopy.payload,
              reason
            });
          }}
          onCancel={() => setDialogAction(null)}
          language={language}
        />
      )}
    </div>
  );
};
