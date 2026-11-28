import { DeliveryJob, OutsideCoveragePolicy } from './deliveryRules.ts';
import { GeoFence, pointInFence } from './geofence.ts';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface JobFencePoints {
  pickup?: GeoPoint | null;
  dropoff?: GeoPoint | null;
}

export interface FenceEligibilityActor {
  partnerId?: string;
  driverId?: string;
  vehicleId?: string;
  supplierDriverId?: string;
}

export type FenceEligibilityReasonCode =
  | 'no_active_fences'
  | 'missing_coordinates'
  | 'restricted_strict'
  | 'restricted_warning'
  | 'supplier_exclusive_strict'
  | 'supplier_exclusive_warning'
  | 'outside_member_zone_strict'
  | 'outside_member_zone_warning'
  | 'outside_coverage_admin_only'
  | 'outside_coverage_warning'
  | 'matched_member_fence';

export interface FenceEligibilityReason {
  code: FenceEligibilityReasonCode;
  severity: 'block' | 'warning' | 'info';
  fenceId?: string;
  fenceNameAr?: string;
  fenceNameEn?: string;
  ar: string;
  en: string;
}

export interface FenceEligibilityResult {
  hasActiveFences: boolean;
  allowed: boolean;
  blocked: boolean;
  warnings: string[];
  warningsAr: string[];
  warningsEn: string[];
  reasons: FenceEligibilityReason[];
  matchedFenceIds: string[];
  rank: number;
  outsideCoverage: boolean;
  missingCoordinates: boolean;
}

function isValidGeoPoint(pt?: GeoPoint | null): pt is GeoPoint {
  return (
    Boolean(pt) &&
    typeof pt?.lat === 'number' &&
    typeof pt?.lng === 'number' &&
    Number.isFinite(pt.lat) &&
    Number.isFinite(pt.lng)
  );
}

/**
 * Checks whether a single fence matches the job using ONLY that fence's `matchBy` rule.
 * Never mixes criteria across different fences.
 */
export function evaluateSingleFencePointMatch(
  fence: GeoFence,
  jobPoints: JobFencePoints
): { matched: boolean; missingRequiredCoord: boolean } {
  const matchBy = fence.matchBy || 'store_location';
  const pickup = isValidGeoPoint(jobPoints?.pickup) ? jobPoints.pickup : null;
  const dropoff = isValidGeoPoint(jobPoints?.dropoff) ? jobPoints.dropoff : null;

  if (matchBy === 'pickup_location') {
    if (!pickup) return { matched: false, missingRequiredCoord: true };
    return { matched: pointInFence(pickup, fence), missingRequiredCoord: false };
  }

  if (matchBy === 'both') {
    if (!pickup || !dropoff) return { matched: false, missingRequiredCoord: true };
    return {
      matched: pointInFence(pickup, fence) && pointInFence(dropoff, fence),
      missingRequiredCoord: false
    };
  }

  // 'dropoff_location' | 'store_location'
  if (!dropoff) return { matched: false, missingRequiredCoord: true };
  return { matched: pointInFence(dropoff, fence), missingRequiredCoord: false };
}

export function doesFenceMatchJobPoints(fence: GeoFence, jobPoints: JobFencePoints): boolean {
  return evaluateSingleFencePointMatch(fence, jobPoints).matched;
}

export function isActorMemberOfFence(fence: GeoFence, actor: FenceEligibilityActor): boolean {
  const members = Array.isArray(fence.members) ? fence.members : [];
  if (members.length === 0) return false;

  return members.some((m) => {
    if (m.type === 'delivery_partner' && actor.partnerId && m.id === actor.partnerId) {
      return true;
    }
    if (
      (m.type === 'delivery_driver' || m.type === 'driver') &&
      actor.driverId &&
      m.id === actor.driverId
    ) {
      return true;
    }
    if (m.type === 'delivery_vehicle' && actor.vehicleId && m.id === actor.vehicleId) {
      return true;
    }
    if (
      m.type === 'supplier_driver' &&
      actor.supplierDriverId &&
      m.id === actor.supplierDriverId
    ) {
      return true;
    }
    return false;
  });
}

export function evaluateFenceEligibility(params: {
  job: Pick<DeliveryJob, 'id' | 'governorateId' | 'deliveryZoneId' | 'supplierId' | 'storeId'>;
  jobPoints: JobFencePoints;
  actor: FenceEligibilityActor;
  fences: GeoFence[];
  outsideCoveragePolicy?: OutsideCoveragePolicy;
}): FenceEligibilityResult {
  const activeFences = (params.fences || []).filter((f) => f.status === 'active');

  // If NO active geofences exist, fallback cleanly to legacy dispatch zone behavior
  if (activeFences.length === 0) {
    return {
      hasActiveFences: false,
      allowed: true,
      blocked: false,
      warnings: [],
      warningsAr: [],
      warningsEn: [],
      reasons: [
        {
          code: 'no_active_fences',
          severity: 'info',
          ar: 'لا توجد سياجات جغرافية نشطة — يُطبق التوزيع حسب المناطق التقليدية',
          en: 'No active geofences — standard zone dispatch applies'
        }
      ],
      matchedFenceIds: [],
      rank: 100,
      outsideCoverage: false,
      missingCoordinates: false
    };
  }

  const matchedFences: GeoFence[] = [];
  let evaluableFencesCount = 0;

  for (const fence of activeFences) {
    const check = evaluateSingleFencePointMatch(fence, params.jobPoints || {});
    if (!check.missingRequiredCoord) {
      evaluableFencesCount++;
    }
    if (check.matched) {
      matchedFences.push(fence);
    }
  }

  const matchedFenceIds = matchedFences.map((f) => f.id);

  // Rule (هـ): No usable coordinates for any active fence -> admin override only
  if (evaluableFencesCount === 0) {
    const reason: FenceEligibilityReason = {
      code: 'missing_coordinates',
      severity: 'block',
      ar: 'المهمة بلا إحداثيات جغرافية صالحة — متاحة للإدارة فقط بتجاوز السياج',
      en: 'Job has no valid GPS coordinates — admin override required'
    };
    return {
      hasActiveFences: true,
      allowed: false,
      blocked: true,
      warnings: [],
      warningsAr: [],
      warningsEn: [],
      reasons: [reason],
      matchedFenceIds: [],
      rank: 0,
      outsideCoverage: true,
      missingCoordinates: true
    };
  }

  const reasons: FenceEligibilityReason[] = [];
  let blocked = false;
  let hasWarning = false;

  // Rule (د): Outside all active fences
  if (matchedFences.length === 0) {
    const policy: OutsideCoveragePolicy = params.outsideCoveragePolicy || 'admin_only';
    if (policy === 'admin_only') {
      blocked = true;
      reasons.push({
        code: 'outside_coverage_admin_only',
        severity: 'block',
        ar: 'المهمة خارج نطاق جميع السياجات النشطة — الإسناد للإدارة فقط بتجاوز',
        en: 'Job is outside all active geofences — admin assignment with override required'
      });
    } else {
      hasWarning = true;
      reasons.push({
        code: 'outside_coverage_warning',
        severity: 'warning',
        ar: 'تنبيه: المهمة خارج نطاق تغطية السياجات الجغرافية النشطة',
        en: 'Warning: Job is outside active geofence coverage'
      });
    }

    const warningsAr = reasons.filter((r) => r.severity === 'warning').map((r) => r.ar);
    const warningsEn = reasons.filter((r) => r.severity === 'warning').map((r) => r.en);
    return {
      hasActiveFences: true,
      allowed: !blocked,
      blocked,
      warnings: warningsAr,
      warningsAr,
      warningsEn,
      reasons,
      matchedFenceIds: [],
      rank: blocked ? 0 : 40,
      outsideCoverage: true,
      missingCoordinates: false
    };
  }

  // Rule (أ): Restricted fences
  const restrictedFences = matchedFences.filter((f) => f.purpose === 'restricted');
  for (const rf of restrictedFences) {
    if (rf.enforcement === 'strict_block') {
      blocked = true;
      reasons.push({
        code: 'restricted_strict',
        severity: 'block',
        fenceId: rf.id,
        fenceNameAr: rf.nameAr,
        fenceNameEn: rf.nameEn,
        ar: `منطقة محظورة (${rf.nameAr}) — لا توزيع للمنصة إلا بتجاوز إداري`,
        en: `Restricted zone (${rf.nameEn}) — blocked unless overridden by admin`
      });
    } else {
      hasWarning = true;
      reasons.push({
        code: 'restricted_warning',
        severity: 'warning',
        fenceId: rf.id,
        fenceNameAr: rf.nameAr,
        fenceNameEn: rf.nameEn,
        ar: `تنبيه: المهمة داخل منطقة مقيدة (${rf.nameAr})`,
        en: `Warning: Job is inside restricted zone (${rf.nameEn})`
      });
    }
  }

  // Rule (ب): Supplier-exclusive fences
  const exclusiveFences = matchedFences.filter((f) => f.purpose === 'supplier_exclusive');
  for (const ef of exclusiveFences) {
    const isMember = isActorMemberOfFence(ef, params.actor);
    if (!isMember) {
      if (ef.enforcement === 'strict_block') {
        blocked = true;
        reasons.push({
          code: 'supplier_exclusive_strict',
          severity: 'block',
          fenceId: ef.id,
          fenceNameAr: ef.nameAr,
          fenceNameEn: ef.nameEn,
          ar: `منطقة حصرية لأسطول الموردين (${ef.nameAr}) — غير مسموحة لغير الأعضاء`,
          en: `Supplier-exclusive zone (${ef.nameEn}) — non-members blocked`
        });
      } else {
        hasWarning = true;
        reasons.push({
          code: 'supplier_exclusive_warning',
          severity: 'warning',
          fenceId: ef.id,
          fenceNameAr: ef.nameAr,
          fenceNameEn: ef.nameEn,
          ar: `تنبيه: منطقة توزيع حصري للموردين (${ef.nameAr}) — لست ضمن أعضائها`,
          en: `Warning: Supplier-exclusive zone (${ef.nameEn}) — not a listed member`
        });
      }
    } else {
      reasons.push({
        code: 'matched_member_fence',
        severity: 'info',
        fenceId: ef.id,
        fenceNameAr: ef.nameAr,
        fenceNameEn: ef.nameEn,
        ar: `عضو مصرح له في السياج الحصري (${ef.nameAr})`,
        en: `Authorized member of exclusive fence (${ef.nameEn})`
      });
    }
  }

  // Rule (ج) & (ز): Delivery Zone / Governorate fences (member of ANY overlapping coverage fence qualifies)
  const coverageFences = matchedFences.filter(
    (f) => f.purpose === 'delivery_zone' || f.purpose === 'governorate'
  );
  let hasCoverageMemberMatch = false;
  if (coverageFences.length > 0) {
    const memberFences = coverageFences.filter((f) => isActorMemberOfFence(f, params.actor));
    if (memberFences.length > 0) {
      hasCoverageMemberMatch = true;
      for (const mf of memberFences) {
        reasons.push({
          code: 'matched_member_fence',
          severity: 'info',
          fenceId: mf.id,
          fenceNameAr: mf.nameAr,
          fenceNameEn: mf.nameEn,
          ar: `داخل السياج المسند لك (${mf.nameAr})`,
          en: `Inside your assigned geofence (${mf.nameEn})`
        });
      }
    } else {
      const strictCov = coverageFences.filter((f) => f.enforcement === 'strict_block');
      const namesAr = coverageFences.map((f) => f.nameAr).join('، ');
      const namesEn = coverageFences.map((f) => f.nameEn).join(', ');
      if (strictCov.length > 0) {
        blocked = true;
        reasons.push({
          code: 'outside_member_zone_strict',
          severity: 'block',
          fenceId: strictCov[0].id,
          fenceNameAr: strictCov[0].nameAr,
          fenceNameEn: strictCov[0].nameEn,
          ar: `خارج منطقتك — لست عضواً في السياج الصارم (${namesAr})`,
          en: `Outside your region — not a member of strict geofence (${namesEn})`
        });
      } else {
        hasWarning = true;
        reasons.push({
          code: 'outside_member_zone_warning',
          severity: 'warning',
          fenceId: coverageFences[0].id,
          fenceNameAr: coverageFences[0].nameAr,
          fenceNameEn: coverageFences[0].nameEn,
          ar: `تنبيه: لست عضواً في سياج (${namesAr}) — مسموح بأولوية أقل`,
          en: `Warning: Not a member of (${namesEn}) — allowed with lower rank`
        });
      }
    }
  }

  const allowed = !blocked;
  let rank = 0;
  if (allowed) {
    if (hasWarning) {
      rank = 40;
    } else if (
      hasCoverageMemberMatch ||
      exclusiveFences.some((ef) => isActorMemberOfFence(ef, params.actor))
    ) {
      rank = 100;
    } else {
      rank = 80;
    }
  }

  const warningsAr = reasons.filter((r) => r.severity === 'warning').map((r) => r.ar);
  const warningsEn = reasons.filter((r) => r.severity === 'warning').map((r) => r.en);

  return {
    hasActiveFences: true,
    allowed,
    blocked,
    warnings: warningsAr,
    warningsAr,
    warningsEn,
    reasons,
    matchedFenceIds,
    rank,
    outsideCoverage: false,
    missingCoordinates: false
  };
}

export function computeJobFenceSummary(params: {
  jobPoints: JobFencePoints;
  fences: GeoFence[];
  outsideCoveragePolicy?: OutsideCoveragePolicy;
}): NonNullable<DeliveryJob['fenceMatch']> {
  const activeFences = (params.fences || []).filter((f) => f.status === 'active');
  if (activeFences.length === 0) {
    return {
      fenceId: '',
      fenceName: '',
      status: 'outside',
      matchedFenceIds: [],
      outsideCoverage: false,
      missingCoords: false
    };
  }

  let evaluableCount = 0;
  const matches: GeoFence[] = [];
  for (const f of activeFences) {
    const check = evaluateSingleFencePointMatch(f, params.jobPoints || {});
    if (!check.missingRequiredCoord) evaluableCount++;
    if (check.matched) matches.push(f);
  }

  if (evaluableCount === 0) {
    return {
      fenceId: '',
      fenceName: '',
      status: 'outside',
      matchedFenceIds: [],
      outsideCoverage: true,
      missingCoords: true
    };
  }

  if (matches.length === 0) {
    return {
      fenceId: '',
      fenceName: '',
      status: 'outside',
      matchedFenceIds: [],
      outsideCoverage: true,
      missingCoords: false
    };
  }

  const hasRestricted = matches.some((f) => f.purpose === 'restricted');
  const hasSupplierExclusive = matches.some((f) => f.purpose === 'supplier_exclusive');
  const strictOrSpecial = matches.find(
    (f) => f.purpose === 'restricted' || f.purpose === 'supplier_exclusive'
  );

  if (strictOrSpecial) {
    return {
      fenceId: strictOrSpecial.id,
      fenceName: strictOrSpecial.nameAr,
      status: 'warning',
      matchedFenceIds: matches.map((m) => m.id),
      hasRestricted,
      hasSupplierExclusive,
      outsideCoverage: false,
      missingCoords: false
    };
  }

  const primary = matches[0];
  return {
    fenceId: primary.id,
    fenceName: primary.nameAr,
    status: 'inside',
    matchedFenceIds: matches.map((m) => m.id),
    hasRestricted: false,
    hasSupplierExclusive: false,
    outsideCoverage: false,
    missingCoords: false
  };
}
