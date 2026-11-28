export type GeoFenceShape = 'circle' | 'polygon';
export type GeoFencePurpose = 'delivery_zone' | 'supplier_exclusive' | 'restricted' | 'governorate';
export type GeoFenceEnforcement = 'warning_only' | 'strict_block';
export type GeoFenceMatchBy = 'store_location' | 'dropoff_location';

export interface GeoFenceMember {
  type: 'store' | 'supplier' | 'driver';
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

// Haversine distance in meters
export function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const toRad = (val: number) => (val * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Ray-casting algorithm for polygon containment
export function pointInPolygon(point: { lat: number; lng: number }, polygon: { lat: number; lng: number }[]): boolean {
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

export function pointInCircle(point: { lat: number; lng: number }, center?: { lat: number; lng: number }, radiusMeters?: number): boolean {
  if (!center || !radiusMeters) return false;
  const dist = haversineMeters(point.lat, point.lng, center.lat, center.lng);
  return dist <= radiusMeters;
}

export function pointInFence(point: { lat: number; lng: number }, fence: GeoFence): boolean {
  if (fence.status !== 'active') return false;
  if (fence.shape === 'circle') {
    return pointInCircle(point, fence.center, fence.radiusMeters);
  } else if (fence.shape === 'polygon' && fence.polygon) {
    return pointInPolygon(point, fence.polygon);
  }
  return false;
}

export function circleToPolygon(center: { lat: number; lng: number }, radiusMeters: number, segments = 36): { lat: number; lng: number }[] {
  const poly: { lat: number; lng: number }[] = [];
  const R = 6371000; // meters
  for (let i = 0; i < segments; i++) {
    const theta = (i * 2 * Math.PI) / segments;
    const dLat = (radiusMeters * Math.cos(theta)) / R;
    const dLng = (radiusMeters * Math.sin(theta)) / (R * Math.cos((center.lat * Math.PI) / 180));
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
  const points = polygon.map(p => ({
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

export function validatePolygon(polygon: { lat: number; lng: number }[]): { valid: boolean; errorAr?: string; errorEn?: string } {
  if (!polygon || polygon.length < 3) {
    return { valid: false, errorAr: 'يجب أن يتكون المضلع من 3 نقاط على الأقل', errorEn: 'Polygon must have at least 3 points' };
  }
  return { valid: true };
}

export function validateCircle(center?: { lat: number; lng: number }, radiusMeters?: number): { valid: boolean; errorAr?: string; errorEn?: string } {
  if (!center || typeof center.lat !== 'number' || typeof center.lng !== 'number') {
    return { valid: false, errorAr: 'مركز الدائرة غير صالح', errorEn: 'Invalid circle center coordinates' };
  }
  if (!radiusMeters || radiusMeters < 100 || radiusMeters > 200000) {
    return { valid: false, errorAr: 'نصف القطر يجب أن بين 100 متر و 200 كم', errorEn: 'Radius must be between 100m and 200km' };
  }
  return { valid: true };
}

export function estimateOverlapPercent(fenceA: GeoFence, fenceB: GeoFence): number {
  const ptsA = fenceA.shape === 'circle' && fenceA.center && fenceA.radiusMeters 
    ? circleToPolygon(fenceA.center, fenceA.radiusMeters, 16) 
    : fenceA.polygon || [];
  const ptsB = fenceB.shape === 'circle' && fenceB.center && fenceB.radiusMeters 
    ? circleToPolygon(fenceB.center, fenceB.radiusMeters, 16) 
    : fenceB.polygon || [];
  if (ptsA.length === 0 || ptsB.length === 0) return 0;

  let insideCount = 0;
  for (const p of ptsA) {
    if (fenceB.shape === 'circle' ? pointInCircle(p, fenceB.center, fenceB.radiusMeters) : pointInPolygon(p, ptsB)) {
      insideCount++;
    }
  }
  const pct = (insideCount / ptsA.length) * 100;
  return Math.min(100, Math.round(pct));
}

export function findFencesForPoint(point: { lat: number; lng: number }, fences: GeoFence[]): GeoFence[] {
  return fences.filter(f => pointInFence(point, f));
}

export function fencesToGeoJSON(fences: GeoFence[]): any {
  return {
    type: 'FeatureCollection',
    features: fences.map(f => {
      const coords = f.shape === 'circle' && f.center && f.radiusMeters
        ? circleToPolygon(f.center, f.radiusMeters, 36).map(p => [p.lng, p.lat])
        : (f.polygon || []).map(p => [p.lng, p.lat]);
      if (coords.length > 0 && (coords[0][0] !== coords[coords.length - 1][0] || coords[0][1] !== coords[coords.length - 1][1])) {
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
          purpose: f.purpose,
          enforcement: f.enforcement,
          status: f.status,
          areaKm2: f.areaKm2
        }
      };
    })
  };
}

export function parseGeoJSONFences(geojson: any): GeoFence[] {
  if (!geojson || geojson.type !== 'FeatureCollection' || !Array.isArray(geojson.features)) {
    throw new Error('Invalid GeoJSON FeatureCollection');
  }
  const now = new Date().toISOString();
  return geojson.features.map((feat: any, idx: number) => {
    const props = feat.properties || {};
    const geom = feat.geometry || {};
    let polygon: { lat: number; lng: number }[] = [];
    if (geom.type === 'Polygon' && geom.coordinates && geom.coordinates[0]) {
      polygon = geom.coordinates[0].map((c: number[]) => ({ lat: c[1], lng: c[0] }));
      if (polygon.length > 1 && polygon[0].lat === polygon[polygon.length - 1].lat && polygon[0].lng === polygon[polygon.length - 1].lng) {
        polygon.pop();
      }
    }
    const area = polygon.length >= 3 ? polygonAreaKm2(polygon) : 1.0;
    return {
      id: props.id || `fence_imported_${Date.now()}_${idx}`,
      nameAr: props.nameAr || `سياق مستورد ${idx + 1}`,
      nameEn: props.nameEn || `Imported Fence ${idx + 1}`,
      color: props.color || '#3b82f6',
      shape: props.shape === 'circle' ? 'circle' : 'polygon',
      polygon: polygon.length >= 3 ? polygon : undefined,
      center: props.shape === 'circle' && polygon.length > 0 ? polygon[0] : undefined,
      radiusMeters: props.shape === 'circle' ? 5000 : undefined,
      areaKm2: Number(area.toFixed(3)),
      purpose: props.purpose || 'delivery_zone',
      enforcement: props.enforcement || 'warning_only',
      matchBy: props.matchBy || 'store_location',
      status: props.status || 'active',
      members: [],
      notes: [],
      createdAt: now,
      updatedAt: now
    };
  });
}
