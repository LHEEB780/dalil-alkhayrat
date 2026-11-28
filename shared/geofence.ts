export type GeoFenceShape = 'circle' | 'polygon';
/**
 * معاني أغراض السياج (GeoFencePurpose):
 * - delivery_zone / governorate: منطقة يُسمح فيها للأعضاء (شريك / سائق / مركبة) بالعمل.
 * - supplier_exclusive: منطقة محجوزة لأسطول الموردين الأعضاء؛ لا يُسمح لأعضاء delivery_* غير المنتمين إليها بمهامها.
 * - restricted: منطقة محظورة؛ لا توزيع للمنصة داخلها إلا بتجاوز إداري.
 */
export type GeoFencePurpose = 'delivery_zone' | 'supplier_exclusive' | 'restricted' | 'governorate';
/**
 * سياسة فرض السياج (GeoFenceEnforcement):
 * - warning_only = مفضّل (يسمح مع تحذير وترتيب أقل بدون منع تلقائي)
 * - strict_block = صارم (يمنع التوزيع/القبول إلا بتجاوز إداري مسبب)
 */
export type GeoFenceEnforcement = 'warning_only' | 'strict_block';
/**
 * معيار مطابقة السياج للطلب (GeoFenceMatchBy):
 * - dropoff_location / store_location: نقطة التسليم (موقع المتجر)
 * - pickup_location: نقطة الاستلام (مستودع المورد)
 * - both: النقطتان معاً (الاستلام والتسليم داخل السياج)
 */
export type GeoFenceMatchBy =
  | 'store_location'
  | 'dropoff_location'
  | 'pickup_location'
  | 'both';

export type GeoFenceMemberType =
  | 'delivery_partner'
  | 'delivery_driver'
  | 'delivery_vehicle'
  | 'supplier_driver'
  | 'store'
  | 'supplier';

export interface GeoFenceMember {
  type: GeoFenceMemberType | 'driver';
  id: string;
  name: string;
}

export interface GeoFenceNote {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

export interface GeoFence {
  id: string;
  nameAr: string;
  nameEn: string;
  color: string;
  shape: GeoFenceShape;
  polygon?: { lat: number; lng: number }[];
  center?: { lat: number; lng: number };
  radiusMeters?: number;
  areaKm2: number;
  purpose: GeoFencePurpose;
  enforcement: GeoFenceEnforcement;
  matchBy: GeoFenceMatchBy;
  status: 'active' | 'inactive' | 'archived';
  members: GeoFenceMember[];
  notes: GeoFenceNote[];
  governorateId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GeoFenceValidationResult {
  valid: boolean;
  errorAr?: string;
  errorEn?: string;
  warnings?: string[];
}

export interface GeoJSONImportRejectedItem {
  index: number;
  id?: string;
  name: string;
  reasonAr: string;
  reasonEn: string;
}

export interface GeoJSONImportReport {
  accepted: Array<GeoFence & { warnings?: string[] }>;
  rejected: GeoJSONImportRejectedItem[];
  importedCount: number;
  rejectedCount: number;
}

const EARTH_RADIUS_M = 6371e3;
const IRAQ_BOUNDS = { minLat: 28, maxLat: 38, minLng: 38, maxLng: 49 };

function isFiniteCoord(p: any): p is { lat: number; lng: number } {
  return (
    Boolean(p) &&
    typeof p.lat === 'number' &&
    typeof p.lng === 'number' &&
    Number.isFinite(p.lat) &&
    Number.isFinite(p.lng) &&
    p.lat >= -90 &&
    p.lat <= 90 &&
    p.lng >= -180 &&
    p.lng <= 180
  );
}

function isOutsideIraq(p: { lat: number; lng: number }): boolean {
  return (
    p.lat < IRAQ_BOUNDS.minLat ||
    p.lat > IRAQ_BOUNDS.maxLat ||
    p.lng < IRAQ_BOUNDS.minLng ||
    p.lng > IRAQ_BOUNDS.maxLng
  );
}

function pointsEqual(a: { lat: number; lng: number }, b: { lat: number; lng: number }): boolean {
  return Math.abs(a.lat - b.lat) < 1e-9 && Math.abs(a.lng - b.lng) < 1e-9;
}

function orient2D(
  p: { lat: number; lng: number },
  q: { lat: number; lng: number },
  r: { lat: number; lng: number }
): number {
  return (q.lng - p.lng) * (r.lat - p.lat) - (q.lat - p.lat) * (r.lng - p.lng);
}

function onSegment2D(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
  p: { lat: number; lng: number },
  eps = 1e-10
): boolean {
  return (
    p.lng <= Math.max(a.lng, b.lng) + eps &&
    p.lng >= Math.min(a.lng, b.lng) - eps &&
    p.lat <= Math.max(a.lat, b.lat) + eps &&
    p.lat >= Math.min(a.lat, b.lat) - eps
  );
}

function segmentsIntersect2D(
  a1: { lat: number; lng: number },
  a2: { lat: number; lng: number },
  b1: { lat: number; lng: number },
  b2: { lat: number; lng: number }
): boolean {
  const eps = 1e-10;
  if (
    Math.max(a1.lng, a2.lng) + eps < Math.min(b1.lng, b2.lng) ||
    Math.max(b1.lng, b2.lng) + eps < Math.min(a1.lng, a2.lng) ||
    Math.max(a1.lat, a2.lat) + eps < Math.min(b1.lat, b2.lat) ||
    Math.max(b1.lat, b2.lat) + eps < Math.min(a1.lat, a2.lat)
  ) {
    return false;
  }

  const d1 = orient2D(a1, a2, b1);
  const d2 = orient2D(a1, a2, b2);
  const d3 = orient2D(b1, b2, a1);
  const d4 = orient2D(b1, b2, a2);

  if (((d1 > eps && d2 < -eps) || (d1 < -eps && d2 > eps)) && ((d3 > eps && d4 < -eps) || (d3 < -eps && d4 > eps))) {
    return true;
  }

  if (Math.abs(d1) <= eps && onSegment2D(a1, a2, b1, eps)) return true;
  if (Math.abs(d2) <= eps && onSegment2D(a1, a2, b2, eps)) return true;
  if (Math.abs(d3) <= eps && onSegment2D(b1, b2, a1, eps)) return true;
  if (Math.abs(d4) <= eps && onSegment2D(b1, b2, a2, eps)) return true;

  return false;
}

// Haversine distance in meters
export function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (val: number) => (val * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_M * c;
}

// Ray-casting algorithm for polygon containment
export function pointInPolygon(
  point: { lat: number; lng: number },
  polygon: { lat: number; lng: number }[]
): boolean {
  if (!polygon || polygon.length < 3) return false;
  let inside = false;
  const { lat, lng } = point;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng;
    const yi = polygon[i].lat;
    const xj = polygon[j].lng;
    const yj = polygon[j].lat;

    const intersect = yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function pointInCircle(
  point: { lat: number; lng: number },
  center?: { lat: number; lng: number },
  radiusMeters?: number
): boolean {
  if (!center || !radiusMeters) return false;
  const dist = haversineMeters(point.lat, point.lng, center.lat, center.lng);
  return dist <= radiusMeters;
}

export function pointInFence(
  point: { lat: number; lng: number },
  fence: GeoFence,
  opts?: { ignoreStatus?: boolean }
): boolean {
  if (!opts?.ignoreStatus && fence.status !== 'active') return false;
  if (fence.shape === 'circle') {
    return pointInCircle(point, fence.center, fence.radiusMeters);
  } else if (fence.shape === 'polygon' && fence.polygon) {
    return pointInPolygon(point, fence.polygon);
  }
  return false;
}

export function circleToPolygon(
  center: { lat: number; lng: number },
  radiusMeters: number,
  segments = 36
): { lat: number; lng: number }[] {
  const poly: { lat: number; lng: number }[] = [];
  for (let i = 0; i < segments; i++) {
    const theta = (i * 2 * Math.PI) / segments;
    const dLat = (radiusMeters * Math.cos(theta)) / EARTH_RADIUS_M;
    const dLng = (radiusMeters * Math.sin(theta)) / (EARTH_RADIUS_M * Math.cos((center.lat * Math.PI) / 180));
    poly.push({
      lat: center.lat + (dLat * 180) / Math.PI,
      lng: center.lng + (dLng * 180) / Math.PI
    });
  }
  return poly;
}

export function polygonAreaKm2(polygon: { lat: number; lng: number }[]): number {
  if (!polygon || polygon.length < 3) return 0;
  const R = 6371; // km
  const toRad = (val: number) => (val * Math.PI) / 180;
  const points = polygon.map((p) => ({
    x: toRad(p.lng) * R * Math.cos(toRad(p.lat)),
    y: toRad(p.lat) * R
  }));

  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    area += points[i].x * points[j].y;
    area -= points[j].x * points[i].y;
  }
  return Math.abs(area / 2);
}

export function circleAreaKm2(radiusMeters: number): number {
  const rKm = radiusMeters / 1000;
  return Math.PI * rKm * rKm;
}

export function calculateFenceArea(fence: GeoFence): number {
  if (fence.shape === 'circle' && fence.radiusMeters) {
    return Number(circleAreaKm2(fence.radiusMeters).toFixed(3));
  } else if (fence.shape === 'polygon' && fence.polygon) {
    return Number(polygonAreaKm2(fence.polygon).toFixed(3));
  }
  return 0;
}

export function validatePolygon(polygon: { lat: number; lng: number }[]): GeoFenceValidationResult {
  if (!Array.isArray(polygon) || polygon.length < 3) {
    return {
      valid: false,
      errorAr: 'يجب أن يتكون المضلع من 3 نقاط مميزة على الأقل',
      errorEn: 'Polygon must have at least 3 distinct points'
    };
  }

  if (polygon.length > 200) {
    return {
      valid: false,
      errorAr: 'يجب ألا يتجاوز المضلع 200 نقطة كحد أقصى',
      errorEn: 'Polygon must not exceed 200 points'
    };
  }

  for (let i = 0; i < polygon.length; i++) {
    if (!isFiniteCoord(polygon[i])) {
      return {
        valid: false,
        errorAr: `إحداثيات النقطة رقم ${i + 1} غير صالحة`,
        errorEn: `Invalid coordinates at point #${i + 1}`
      };
    }
  }

  // Consecutive identical points check (including wrap-around closing edge)
  const n = polygon.length;
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    if (pointsEqual(polygon[i], polygon[next])) {
      return {
        valid: false,
        errorAr: `النقطتان المتتاليتان (${i + 1} و ${next + 1}) متطابقتان — يرجى إزالة النقاط المكررة`,
        errorEn: `Consecutive points (#${i + 1} and #${next + 1}) are identical`
      };
    }
  }

  // Distinct points count check
  const distinctKeys = new Set(polygon.map((p) => `${p.lat.toFixed(7)},${p.lng.toFixed(7)}`));
  if (distinctKeys.size < 3) {
    return {
      valid: false,
      errorAr: 'يجب أن يحتوي المضلع على 3 نقاط مميزة على الأقل',
      errorEn: 'Polygon must contain at least 3 distinct points'
    };
  }

  // Non-adjacent edge self-intersection check
  for (let i = 0; i < n; i++) {
    const a1 = polygon[i];
    const a2 = polygon[(i + 1) % n];
    for (let j = i + 1; j < n; j++) {
      // Skip identical or adjacent edges
      if (j === i + 1 || (i === 0 && j === n - 1)) continue;
      const b1 = polygon[j];
      const b2 = polygon[(j + 1) % n];
      if (segmentsIntersect2D(a1, a2, b1, b2)) {
        return {
          valid: false,
          errorAr: 'المضلع يحتوي على تقاطع ذاتي بين أضلاعه (شكل غير مسموح مثل الفيونكة) — يرجى ترتيب النقاط دون تقاطع',
          errorEn: 'Polygon has self-intersecting edges — please order vertices without crossing'
        };
      }
    }
  }

  const warnings: string[] = [];
  if (polygon.some(isOutsideIraq)) {
    warnings.push(
      'تحذير: بعض نقاط المضلع تقع خارج النطاق الجغرافي التقريبي للعراق (عرض 28-38، طول 38-49) / Warning: some vertices lie outside Iraq approximate bounds (lat 28-38, lng 38-49)'
    );
  }

  return warnings.length > 0 ? { valid: true, warnings } : { valid: true };
}

export function validateCircle(
  center?: { lat: number; lng: number },
  radiusMeters?: number
): GeoFenceValidationResult {
  if (!isFiniteCoord(center)) {
    return {
      valid: false,
      errorAr: 'إحداثيات مركز الدائرة غير صالحة',
      errorEn: 'Invalid circle center coordinates'
    };
  }
  if (typeof radiusMeters !== 'number' || !Number.isFinite(radiusMeters) || radiusMeters < 500 || radiusMeters > 100000) {
    return {
      valid: false,
      errorAr: 'يجب أن يكون نصف قطر الدائرة بين 500 متر و 100 كم',
      errorEn: 'Circle radius must be between 500m and 100km'
    };
  }

  const warnings: string[] = [];
  if (isOutsideIraq(center)) {
    warnings.push(
      'تحذير: مركز الدائرة يقع خارج النطاق الجغرافي التقريبي للعراق (عرض 28-38، طول 38-49) / Warning: circle center lies outside Iraq approximate bounds (lat 28-38, lng 38-49)'
    );
  }

  return warnings.length > 0 ? { valid: true, warnings } : { valid: true };
}

function getFenceBoundingBox(fence: GeoFence): { minLat: number; maxLat: number; minLng: number; maxLng: number } | null {
  if (fence.shape === 'circle' && fence.center && fence.radiusMeters) {
    const dLat = (fence.radiusMeters / EARTH_RADIUS_M) * (180 / Math.PI);
    const cosLat = Math.max(0.01, Math.cos((fence.center.lat * Math.PI) / 180));
    const dLng = (fence.radiusMeters / (EARTH_RADIUS_M * cosLat)) * (180 / Math.PI);
    return {
      minLat: fence.center.lat - dLat,
      maxLat: fence.center.lat + dLat,
      minLng: fence.center.lng - dLng,
      maxLng: fence.center.lng + dLng
    };
  }
  if (fence.shape === 'polygon' && fence.polygon && fence.polygon.length >= 3) {
    let minLat = Infinity;
    let maxLat = -Infinity;
    let minLng = Infinity;
    let maxLng = -Infinity;
    for (const p of fence.polygon) {
      if (p.lat < minLat) minLat = p.lat;
      if (p.lat > maxLat) maxLat = p.lat;
      if (p.lng < minLng) minLng = p.lng;
      if (p.lng > maxLng) maxLng = p.lng;
    }
    return { minLat, maxLat, minLng, maxLng };
  }
  return null;
}

export function estimateOverlapPercent(fenceA: GeoFence, fenceB: GeoFence): number {
  const boxA = getFenceBoundingBox(fenceA);
  const boxB = getFenceBoundingBox(fenceB);
  if (!boxA || !boxB) return 0;

  const iMinLat = Math.max(boxA.minLat, boxB.minLat);
  const iMaxLat = Math.min(boxA.maxLat, boxB.maxLat);
  const iMinLng = Math.max(boxA.minLng, boxB.minLng);
  const iMaxLng = Math.min(boxA.maxLng, boxB.maxLng);

  if (iMinLat >= iMaxLat || iMinLng >= iMaxLng) {
    return 0;
  }

  const GRID = 40;
  const totalSamples = GRID * GRID;
  const latStep = (iMaxLat - iMinLat) / GRID;
  const lngStep = (iMaxLng - iMinLng) / GRID;

  let bothCount = 0;
  for (let r = 0; r < GRID; r++) {
    const lat = iMinLat + (r + 0.5) * latStep;
    for (let c = 0; c < GRID; c++) {
      const lng = iMinLng + (c + 0.5) * lngStep;
      const p = { lat, lng };
      if (pointInFence(p, fenceA, { ignoreStatus: true }) && pointInFence(p, fenceB, { ignoreStatus: true })) {
        bothCount++;
      }
    }
  }

  if (bothCount === 0) return 0;

  const midLatRad = (((iMinLat + iMaxLat) / 2) * Math.PI) / 180;
  const R_KM = 6371;
  const boxHeightKm = (iMaxLat - iMinLat) * (Math.PI / 180) * R_KM;
  const boxWidthKm = (iMaxLng - iMinLng) * (Math.PI / 180) * R_KM * Math.cos(midLatRad);
  const intersectionAreaKm2 = boxHeightKm * boxWidthKm * (bothCount / totalSamples);

  const areaA = calculateFenceArea(fenceA);
  const areaB = calculateFenceArea(fenceB);
  const smallerAreaKm2 = Math.min(areaA, areaB);
  if (smallerAreaKm2 <= 0) return 0;

  const pct = (intersectionAreaKm2 / smallerAreaKm2) * 100;
  return Math.min(100, Math.round(pct));
}

export function findFencesForPoint(point: { lat: number; lng: number }, fences: GeoFence[]): GeoFence[] {
  return fences.filter((f) => pointInFence(point, f));
}

export function fencesToGeoJSON(fences: GeoFence[]): any {
  return {
    type: 'FeatureCollection',
    features: fences.map((f) => {
      const coords =
        f.shape === 'circle' && f.center && f.radiusMeters
          ? circleToPolygon(f.center, f.radiusMeters, 36).map((p) => [p.lng, p.lat])
          : (f.polygon || []).map((p) => [p.lng, p.lat]);
      if (
        coords.length > 0 &&
        (coords[0][0] !== coords[coords.length - 1][0] || coords[0][1] !== coords[coords.length - 1][1])
      ) {
        coords.push([...coords[0]]);
      }
      return {
        type: 'Feature',
        geometry: {
          type: 'Polygon',
          coordinates: [coords]
        },
        properties: {
          id: f.id,
          nameAr: f.nameAr,
          nameEn: f.nameEn,
          color: f.color,
          shape: f.shape,
          center: f.shape === 'circle' ? f.center : undefined,
          radiusMeters: f.shape === 'circle' ? f.radiusMeters : undefined,
          purpose: f.purpose,
          enforcement: f.enforcement,
          matchBy: f.matchBy,
          governorateId: f.governorateId,
          status: f.status,
          areaKm2: f.areaKm2
        }
      };
    })
  };
}

export function parseGeoJSONFencesWithReport(
  geojson: any,
  existingIds: Set<string> = new Set()
): GeoJSONImportReport {
  if (!geojson || geojson.type !== 'FeatureCollection' || !Array.isArray(geojson.features)) {
    throw new Error('Invalid GeoJSON FeatureCollection');
  }
  const now = new Date().toISOString();
  const seenIds = new Set<string>(existingIds);
  const accepted: Array<GeoFence & { warnings?: string[] }> = [];
  const rejected: GeoJSONImportRejectedItem[] = [];

  geojson.features.forEach((feat: any, idx: number) => {
    const props = feat?.properties || {};
    const geom = feat?.geometry || {};
    const displayName = String(props.nameAr || props.nameEn || `Imported Fence ${idx + 1}`);

    let polygon: { lat: number; lng: number }[] = [];
    if (geom.type === 'Polygon' && Array.isArray(geom.coordinates) && Array.isArray(geom.coordinates[0])) {
      polygon = geom.coordinates[0]
        .filter((c: any) => Array.isArray(c) && c.length >= 2)
        .map((c: number[]) => ({ lat: Number(c[1]), lng: Number(c[0]) }));
      if (polygon.length > 1 && pointsEqual(polygon[0], polygon[polygon.length - 1])) {
        polygon.pop();
      }
    }

    const hasValidCircleCenterProp = isFiniteCoord(props.center);
    const hasNumericRadiusProp =
      props.radiusMeters !== undefined &&
      props.radiusMeters !== null &&
      typeof Number(props.radiusMeters) === 'number' &&
      Number.isFinite(Number(props.radiusMeters));

    let shape: GeoFenceShape = 'polygon';
    let center: { lat: number; lng: number } | undefined;
    let radiusMeters: number | undefined;
    let finalPolygon: { lat: number; lng: number }[] | undefined = polygon;

    if (props.shape === 'circle' && hasValidCircleCenterProp && hasNumericRadiusProp) {
      shape = 'circle';
      center = { lat: Number(props.center.lat), lng: Number(props.center.lng) };
      radiusMeters = Number(props.radiusMeters);
      finalPolygon = undefined;
    } else {
      // Treat as polygon (even if shape==='circle' when center/radiusMeters properties are missing/invalid)
      shape = 'polygon';
    }

    const validation =
      shape === 'circle'
        ? validateCircle(center, radiusMeters)
        : validatePolygon(finalPolygon || []);

    if (!validation.valid) {
      rejected.push({
        index: idx,
        id: props.id ? String(props.id) : undefined,
        name: displayName,
        reasonAr: validation.errorAr || 'بيانات السياج غير صالحة',
        reasonEn: validation.errorEn || 'Invalid geofence geometry'
      });
      return;
    }

    let resolvedId =
      typeof props.id === 'string' && props.id.trim() ? props.id.trim() : '';
    if (!resolvedId || seenIds.has(resolvedId)) {
      resolvedId = `fence_imported_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`;
    }
    seenIds.add(resolvedId);

    const fence: GeoFence & { warnings?: string[] } = {
      id: resolvedId,
      nameAr: String(props.nameAr || `سياج مستورد ${idx + 1}`),
      nameEn: String(props.nameEn || `Imported Fence ${idx + 1}`),
      color: String(props.color || '#3b82f6'),
      shape,
      polygon: shape === 'polygon' ? finalPolygon : undefined,
      center: shape === 'circle' ? center : undefined,
      radiusMeters: shape === 'circle' ? radiusMeters : undefined,
      areaKm2: 0,
      purpose: props.purpose || 'delivery_zone',
      enforcement: props.enforcement || 'warning_only',
      matchBy: props.matchBy || 'store_location',
      governorateId: props.governorateId,
      status: props.status || 'active',
      members: [],
      notes: [],
      createdAt: now,
      updatedAt: now
    };
    fence.areaKm2 = calculateFenceArea(fence);
    if (validation.warnings && validation.warnings.length > 0) {
      fence.warnings = validation.warnings;
    }
    accepted.push(fence);
  });

  return {
    accepted,
    rejected,
    importedCount: accepted.length,
    rejectedCount: rejected.length
  };
}

export function parseGeoJSONFences(geojson: any): GeoFence[] {
  return parseGeoJSONFencesWithReport(geojson).accepted;
}
