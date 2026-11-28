import { Router, Request, Response } from 'express';
import { db } from '../db/store.ts';
import { requireAdmin, requirePermission } from './adminRoutes.ts';
import { fencesToGeoJSON } from '../../shared/geofence.ts';

export const adminGeofencesRouter = Router();

adminGeofencesRouter.use(requireAdmin);

// Static / non-ID sub-routes MUST precede /:id parameterized routes
adminGeofencesRouter.get(
  '/',
  requirePermission('geofence.view'),
  (_req: Request, res: Response) => {
    try {
      const data = db.getAdminGeofences();
      return res.json({ success: true, data });
    } catch (err: any) {
      return res.status(err?.statusCode || 500).json({
        success: false,
        message: err?.message || 'تعذر جلب السياقات الجغرافية'
      });
    }
  }
);

adminGeofencesRouter.post(
  '/',
  requirePermission('geofence.manage'),
  (req: Request, res: Response) => {
    try {
      const reason = String(req.body?.reason || '').trim();
      if (reason.length < 5) {
        return res.status(400).json({
          success: false,
          message: 'سبب التعديل إلزامي ويجب ألا يقل عن 5 أحرف'
        });
      }
      const data = db.createGeofence(req.body, {
        actorId: req.adminActor!.actorId,
        actorName: req.adminActor!.actorName
      });
      return res.status(201).json({
        success: true,
        message: 'تم إنشاء السياق الجغرافي بنجاح',
        warnings: data.warnings,
        data
      });
    } catch (err: any) {
      return res.status(err?.statusCode || 400).json({
        success: false,
        message: err?.message || 'تعذر إنشاء السياق الجغرافي'
      });
    }
  }
);

adminGeofencesRouter.get(
  '/overlaps',
  requirePermission('geofence.view'),
  (_req: Request, res: Response) => {
    try {
      const data = db.getGeofenceOverlaps();
      return res.json({ success: true, data });
    } catch (err: any) {
      return res.status(err?.statusCode || 500).json({
        success: false,
        message: err?.message || 'تعذر حساب تداخلات السياقات'
      });
    }
  }
);

adminGeofencesRouter.post(
  '/locate',
  requirePermission('geofence.manage'),
  (req: Request, res: Response) => {
    try {
      const reason = String(req.body?.reason || '').trim();
      if (reason.length < 5) {
        return res.status(400).json({
          success: false,
          message: 'سبب التحديث إلزامي ويجب ألا يقل عن 5 أحرف'
        });
      }
      const { type, id, location } = req.body || {};
      if (!type || !id || !location) {
        return res.status(400).json({ success: false, message: 'بيانات الموقع أو المعرف مفقودة' });
      }
      const data = db.locateStoreOrSupplier(type, id, location, {
        actorId: req.adminActor!.actorId,
        actorName: req.adminActor!.actorName
      });
      return res.json({
        success: true,
        message: 'تم تحديث الموقع الجغرافي بنجاح',
        data
      });
    } catch (err: any) {
      return res.status(err?.statusCode || 400).json({
        success: false,
        message: err?.message || 'تعذر تحديد الموقع'
      });
    }
  }
);

adminGeofencesRouter.get(
  '/export-geojson',
  requirePermission('geofence.view'),
  (_req: Request, res: Response) => {
    try {
      const fences = db.getAdminGeofences();
      const geojson = fencesToGeoJSON(fences);
      return res.json({ success: true, data: geojson });
    } catch (err: any) {
      return res.status(err?.statusCode || 500).json({
        success: false,
        message: err?.message || 'تعذر تصدير بيانات GeoJSON'
      });
    }
  }
);

adminGeofencesRouter.post(
  '/import-geojson',
  requirePermission('geofence.manage'),
  (req: Request, res: Response) => {
    try {
      const reason = String(req.body?.reason || '').trim();
      if (reason.length < 5) {
        return res.status(400).json({
          success: false,
          message: 'سبب الاستيراد إلزامي ويجب ألا يقل عن 5 أحرف'
        });
      }
      const geojson = req.body?.geojson;
      if (!geojson) {
        return res.status(400).json({ success: false, message: 'ملف أو كائن GeoJSON مفقود' });
      }
      const report = db.importGeoFences(
        geojson,
        {
          actorId: req.adminActor!.actorId,
          actorName: req.adminActor!.actorName
        },
        reason
      );
      return res.json({
        success: true,
        message: `تم استيراد ${report.importedCount} سياق بنجاح${
          report.rejectedCount > 0 ? ` ورُفض ${report.rejectedCount}` : ''
        }`,
        data: report.accepted,
        accepted: report.accepted,
        rejected: report.rejected,
        report
      });
    } catch (err: any) {
      return res.status(err?.statusCode || 400).json({
        success: false,
        message: err?.message || 'تعذر استيراد ملف GeoJSON'
      });
    }
  }
);

adminGeofencesRouter.get(
  '/locations',
  requirePermission('geofence.view'),
  (_req: Request, res: Response) => {
    try {
      const data = db.getLocationsList();
      return res.json({ success: true, data });
    } catch (err: any) {
      return res.status(err?.statusCode || 500).json({
        success: false,
        message: err?.message || 'تعذر جلب قائمة مواقع المتاجر والموردين'
      });
    }
  }
);

// Parameterized routes /:id
adminGeofencesRouter.get(
  '/:id',
  requirePermission('geofence.view'),
  (req: Request, res: Response) => {
    try {
      const data = db.getAdminGeofenceDetailWithStats(req.params.id);
      return res.json({ success: true, data });
    } catch (err: any) {
      return res.status(err?.statusCode || 404).json({
        success: false,
        message: err?.message || 'السياق الجغرافي غير موجود'
      });
    }
  }
);

adminGeofencesRouter.put(
  '/:id',
  requirePermission('geofence.manage'),
  (req: Request, res: Response) => {
    try {
      const reason = String(req.body?.reason || '').trim();
      if (reason.length < 5) {
        return res.status(400).json({
          success: false,
          message: 'سبب التعديل إلزامي ويجب ألا يقل عن 5 أحرف'
        });
      }
      const data = db.updateGeofence(req.params.id, req.body, {
        actorId: req.adminActor!.actorId,
        actorName: req.adminActor!.actorName
      });
      return res.json({
        success: true,
        message: 'تم تحديث السياق الجغرافي بنجاح',
        warnings: data.warnings,
        data
      });
    } catch (err: any) {
      return res.status(err?.statusCode || 400).json({
        success: false,
        message: err?.message || 'تعذر تحديث السياق الجغرافي'
      });
    }
  }
);

adminGeofencesRouter.delete(
  '/:id',
  requirePermission('geofence.manage'),
  (req: Request, res: Response) => {
    try {
      const reason = String(req.body?.reason || '').trim();
      if (reason.length < 5) {
        return res.status(400).json({
          success: false,
          message: 'سبب الأرشفة إلزامي ويجب ألا يقل عن 5 أحرف'
        });
      }
      const data = db.archiveGeofence(req.params.id, reason, {
        actorId: req.adminActor!.actorId,
        actorName: req.adminActor!.actorName
      });
      return res.json({
        success: true,
        message: 'تم أرشفة السياق الجغرافي بنجاح',
        data
      });
    } catch (err: any) {
      return res.status(err?.statusCode || 400).json({
        success: false,
        message: err?.message || 'تعذر أرشفة السياق الجغرافي'
      });
    }
  }
);

adminGeofencesRouter.post(
  '/:id/members',
  requirePermission('geofence.manage'),
  (req: Request, res: Response) => {
    try {
      const reason = String(req.body?.reason || '').trim();
      if (reason.length < 5) {
        return res.status(400).json({
          success: false,
          message: 'سبب تعديل الأعضاء إلزامي ويجب ألا يقل عن 5 أحرف'
        });
      }
      const members = req.body?.members;
      const data = db.updateGeofenceMembers(req.params.id, members, reason, {
        actorId: req.adminActor!.actorId,
        actorName: req.adminActor!.actorName
      });
      return res.json({
        success: true,
        message: 'تم تحديث أعضاء السياق بنجاح',
        data
      });
    } catch (err: any) {
      return res.status(err?.statusCode || 400).json({
        success: false,
        message: err?.message || 'تعذر تحديث الأعضاء',
        invalidMembers: err?.report
      });
    }
  }
);

adminGeofencesRouter.post(
  '/:id/notes',
  requirePermission('geofence.manage'),
  (req: Request, res: Response) => {
    try {
      const text = String(req.body?.text || '').trim();
      if (!text) {
        return res.status(400).json({ success: false, message: 'نص الملاحظة مطلوب' });
      }
      const data = db.addGeofenceNote(req.params.id, text, {
        actorId: req.adminActor!.actorId,
        actorName: req.adminActor!.actorName
      });
      return res.status(201).json({
        success: true,
        message: 'تمت إضافة الملاحظة بنجاح',
        data
      });
    } catch (err: any) {
      return res.status(err?.statusCode || 400).json({
        success: false,
        message: err?.message || 'تعذر إضافة الملاحظة'
      });
    }
  }
);
