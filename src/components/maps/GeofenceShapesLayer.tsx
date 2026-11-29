/// <reference types="google.maps" />
import React, { useEffect, useRef } from 'react';
import { useMap } from '@vis.gl/react-google-maps';
import { GeoFenceShape } from '../../../shared/geofence.ts';

export interface RenderableFenceShape {
  id: string;
  nameAr: string;
  nameEn: string;
  color: string;
  shape: GeoFenceShape;
  center?: { lat: number; lng: number };
  radiusMeters?: number;
  polygon?: { lat: number; lng: number }[];
  status?: 'active' | 'inactive' | 'archived';
}

export interface DraftFenceShapePreview {
  shape: GeoFenceShape;
  color: string;
  centerLat: number;
  centerLng: number;
  radiusMeters: number;
  polygonPoints: Array<{ lat: number; lng: number }>;
}

export function getFenceAnchor(
  fence: Pick<RenderableFenceShape, 'shape' | 'center' | 'polygon'>
): { lat: number; lng: number } | null {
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

interface GeofenceShapesLayerProps<T extends RenderableFenceShape> {
  fences: T[];
  selectedFenceId?: string | null;
  skipFenceId?: string | null;
  clickable?: boolean;
  panToSelected?: boolean;
  draftShape?: DraftFenceShapePreview | null;
  onSelectFence?: (fence: T) => void;
  onMapClick?: (lat: number, lng: number) => void;
}

/**
 * Shared Google Maps Circle/Polygon/Polyline renderer using core Maps primitives directly.
 */
export function GeofenceShapesLayer<T extends RenderableFenceShape>({
  fences,
  selectedFenceId = null,
  skipFenceId = null,
  clickable = true,
  panToSelected = true,
  draftShape = null,
  onSelectFence,
  onMapClick
}: GeofenceShapesLayerProps<T>) {
  const map = useMap();
  const overlaysRef = useRef<Array<{ setMap: (m: null) => void }>>([]);

  useEffect(() => {
    if (!map || !onMapClick || typeof google === 'undefined' || !google.maps?.event) return;

    const listener = map.addListener('click', (ev: google.maps.MapMouseEvent) => {
      if (!ev.latLng) return;
      const lat = Number(ev.latLng.lat().toFixed(6));
      const lng = Number(ev.latLng.lng().toFixed(6));
      onMapClick(lat, lng);
    });

    return () => {
      google.maps.event.removeListener(listener);
    };
  }, [map, onMapClick]);

  useEffect(() => {
    if (!map || !panToSelected || !selectedFenceId) return;
    const target = fences.find((f) => f.id === selectedFenceId);
    const anchor = target ? getFenceAnchor(target) : null;
    if (anchor) {
      map.panTo(anchor);
    }
  }, [map, panToSelected, selectedFenceId, fences]);

  useEffect(() => {
    if (!map || typeof google === 'undefined' || !google.maps) return;

    overlaysRef.current.forEach((ov) => ov.setMap(null));
    overlaysRef.current = [];

    const created: Array<{ setMap: (m: null) => void }> = [];

    for (const fence of fences) {
      if (fence.status === 'archived') continue;
      if (skipFenceId && skipFenceId === fence.id) continue;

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
          clickable: Boolean(clickable && onSelectFence)
        });
        if (clickable && onSelectFence) {
          circle.addListener('click', () => onSelectFence(fence));
        }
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
          clickable: Boolean(clickable && onSelectFence)
        });
        if (clickable && onSelectFence) {
          polygon.addListener('click', () => onSelectFence(fence));
        }
        created.push(polygon);
      }
    }

    if (draftShape) {
      if (draftShape.shape === 'circle' && google.maps.Circle) {
        const draftCircle = new google.maps.Circle({
          map,
          center: { lat: draftShape.centerLat, lng: draftShape.centerLng },
          radius: Math.max(100, draftShape.radiusMeters || 5000),
          fillColor: draftShape.color || '#3b82f6',
          fillOpacity: 0.3,
          strokeColor: draftShape.color || '#3b82f6',
          strokeOpacity: 1,
          strokeWeight: 3,
          clickable: false
        });
        created.push(draftCircle);
      } else if (draftShape.shape === 'polygon') {
        if (draftShape.polygonPoints.length >= 3 && google.maps.Polygon) {
          const draftPolygon = new google.maps.Polygon({
            map,
            paths: draftShape.polygonPoints,
            fillColor: draftShape.color || '#3b82f6',
            fillOpacity: 0.3,
            strokeColor: draftShape.color || '#3b82f6',
            strokeOpacity: 1,
            strokeWeight: 3,
            clickable: false
          });
          created.push(draftPolygon);
        } else if (draftShape.polygonPoints.length >= 2 && google.maps.Polyline) {
          const draftLine = new google.maps.Polyline({
            map,
            path: draftShape.polygonPoints,
            strokeColor: draftShape.color || '#3b82f6',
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
  }, [map, fences, selectedFenceId, skipFenceId, clickable, draftShape, onSelectFence]);

  return null;
}
