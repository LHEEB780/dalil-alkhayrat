import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users,
  X
} from 'lucide-react';
import { Language } from '../../types/index.ts';

export type SupplierStaffRoleType = 'sales_manager' | 'accountant' | 'warehouse_supervisor';

export interface SupplierStaffMember {
  id: string;
  supplierId: string;
  supplierName: string;
  name: string;
  role: SupplierStaffRoleType;
  phone: string;
  department: string;
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

interface SupplierTeamTabProps {
  supplierId: string;
  language: Language;
}

export const SupplierTeamTab: React.FC<SupplierTeamTabProps> = ({ supplierId, language }) => {
  const isAr = language === 'ar';

  const [staffList, setStaffList] = useState<SupplierStaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<SupplierStaffRoleType>('sales_manager');
  const [newPhone, setNewPhone] = useState('');
  const [newDepartment, setNewDepartment] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const loadStaff = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/suppliers/${encodeURIComponent(supplierId)}/staff`);
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || (isAr ? 'تعذر تحميل قائمة الفريق' : 'Failed to load team'));
      }
      setStaffList(json.data || []);
    } catch (err: any) {
      setErrorMsg(err?.message || (isAr ? 'تعذر الاتصال بالخادم' : 'Network error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
  }, [supplierId]);

  const roleMetadata: Record<
    SupplierStaffRoleType,
    { labelAr: string; labelEn: string; scopeAr: string; scopeEn: string; toneCls: string }
  > = {
    sales_manager: {
      labelAr: 'مدير مبيعات الجملة',
      labelEn: 'Wholesale Sales Manager',
      scopeAr: 'الكتالوج والأسعار، الطلبيات الواردة، وعروض التصفية',
      scopeEn: 'Catalog pricing, wholesale orders, and clearance offers',
      toneCls: 'bg-[#EFF7F1] text-[#0B5D32] border-[#CBE0D0]'
    },
    accountant: {
      labelAr: 'المحاسب المالي',
      labelEn: 'Financial Accountant',
      scopeAr: 'دفتر الأستاذ، سندات القبض، توصيات السقف، والتقارير',
      scopeEn: 'Append-only ledger, receipts, credit limits, and analytics',
      toneCls: 'bg-slate-100 text-slate-800 border-slate-200'
    },
    warehouse_supervisor: {
      labelAr: 'مشرف المستودع والتجهيز',
      labelEn: 'Warehouse & Fleet Supervisor',
      scopeAr: 'اعتماد تجهيز الفانات، المخزون الميداني، ومطابقة الورديات',
      scopeEn: 'Van load approvals, field stock custody, and shift settlement',
      toneCls: 'bg-amber-50 text-amber-800 border-amber-200'
    }
  };

  const handleCreateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setModalError(null);
    try {
      const res = await fetch(`/api/suppliers/${encodeURIComponent(supplierId)}/staff`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          role: newRole,
          phone: newPhone,
          department: newDepartment,
          password: newPassword
        })
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || (isAr ? 'تعذر إضافة الموظف' : 'Failed to create member'));
      }
      setShowAddModal(false);
      setNewName('');
      setNewPhone('');
      setNewDepartment('');
      setNewPassword('');
      setStatusMsg(isAr ? 'تم إنشاء حساب عضو الفريق بصلاحياته المحددة بنجاح.' : 'Team member added.');
      await loadStaff();
    } catch (err: any) {
      setModalError(err?.message || (isAr ? 'فشل الحفظ' : 'Save failed'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (member: SupplierStaffMember) => {
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/suppliers/${encodeURIComponent(supplierId)}/staff/${encodeURIComponent(member.id)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isActive: !member.isActive })
        }
      );
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || (isAr ? 'تعذر تحديث الحالة' : 'Failed to update status'));
      }
      setStatusMsg(
        json.data.isActive
          ? isAr
            ? `تم تفعيل صلاحية "${member.name}"`
            : `Activated ${member.name}`
          : isAr
          ? `تم تعليق حساب "${member.name}"`
          : `Suspended ${member.name}`
      );
      await loadStaff();
    } catch (err: any) {
      setErrorMsg(err?.message || (isAr ? 'خطأ' : 'Error'));
    }
  };

  const handleDeleteMember = async (member: SupplierStaffMember) => {
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/suppliers/${encodeURIComponent(supplierId)}/staff/${encodeURIComponent(member.id)}`,
        { method: 'DELETE' }
      );
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || (isAr ? 'تعذر حذف الموظف' : 'Failed to delete member'));
      }
      setStatusMsg(isAr ? `تمت إزالة "${member.name}" من فريق الشركة.` : `Removed ${member.name}.`);
      await loadStaff();
    } catch (err: any) {
      setErrorMsg(err?.message || (isAr ? 'خطأ' : 'Error'));
    }
  };

  return (
    <div className="space-y-5">
      {/* Role Permissions Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {(Object.keys(roleMetadata) as SupplierStaffRoleType[]).map((roleKey) => {
          const meta = roleMetadata[roleKey];
          const count = staffList.filter((s) => s.role === roleKey && s.isActive).length;
          return (
            <div key={roleKey} className="bg-white rounded-2xl border border-[#DCE5DC] p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[11px] font-black px-2 py-0.5 rounded-md border ${meta.toneCls}`}>
                  {isAr ? meta.labelAr : meta.labelEn}
                </span>
                <span className="font-mono text-xs font-black text-[#142018] tabular-nums">
                  {count} {isAr ? 'نشط' : 'active'}
                </span>
              </div>
              <p className="text-[11.5px] text-[#5F7164] leading-relaxed">
                {isAr ? meta.scopeAr : meta.scopeEn}
              </p>
            </div>
          );
        })}
      </div>

      {statusMsg && (
        <div className="p-3 bg-[#EFF7F1] border border-[#CBE0D0] text-[#0B5D32] rounded-xl text-xs font-bold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
          <button type="button" onClick={() => setStatusMsg(null)} className="cursor-pointer px-1">
            ✕
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-bold">
          {errorMsg}
        </div>
      )}

      {/* Team Directory */}
      <div className="bg-white rounded-2xl border border-[#DCE5DC] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EAEFEA] pb-3.5">
          <div>
            <h2 className="text-sm sm:text-base font-black text-[#142018] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#0B5D32]" />
              <span>{isAr ? 'كادر الشركة وصلاحيات الوصول' : 'Corporate Team & Access Roles'}</span>
            </h2>
            <p className="text-xs text-[#5F7164] mt-0.5">
              {isAr
                ? 'أضف مسؤولي المبيعات والمحاسبة والمستودعات لإدارة عمليات الشركة بأمان'
                : 'Manage wholesale sales managers, accountants, and warehouse supervisors'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setModalError(null);
              setShowAddModal(true);
            }}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0B5D32] hover:bg-[#084726] text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{isAr ? 'إضافة عضو فريق' : 'Add Team Member'}</span>
          </button>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-[#5F7164]">
            {isAr ? 'جارٍ تحميل كادر الشركة...' : 'Loading team members...'}
          </div>
        ) : staffList.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#5F7164] bg-[#FAFBF6] rounded-xl border border-dashed border-[#DCE5DC]">
            {isAr ? 'لم تتم إضافة أعضاء فريق بعد.' : 'No team members added yet.'}
          </div>
        ) : (
          <div className="divide-y divide-[#EAEFEA]">
            {staffList.map((member) => {
              const meta = roleMetadata[member.role];
              return (
                <div
                  key={member.id}
                  className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-black text-[#142018] text-sm">{member.name}</span>
                      <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold border ${meta.toneCls}`}>
                        {isAr ? meta.labelAr : meta.labelEn}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          member.isActive
                            ? 'bg-[#EFF7F1] text-[#0B5D32]'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {member.isActive ? (isAr ? 'نشط' : 'Active') : (isAr ? 'موقوف' : 'Suspended')}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5F7164] flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                      <span>{member.department}</span>
                      <span aria-hidden="true">·</span>
                      <span dir="ltr" className="font-mono font-bold text-[#142018]">
                        {member.phone}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(member)}
                      className={`min-h-[34px] px-3 py-1.5 rounded-xl border font-bold flex items-center gap-1.5 cursor-pointer transition ${
                        member.isActive
                          ? 'bg-white border-[#DCE5DC] text-[#3D5244] hover:border-amber-400'
                          : 'bg-[#EFF7F1] border-[#CBE0D0] text-[#0B5D32]'
                      }`}
                    >
                      {member.isActive ? (
                        <>
                          <UserX className="w-3.5 h-3.5" />
                          <span>{isAr ? 'تعليق' : 'Suspend'}</span>
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>{isAr ? 'تفعيل' : 'Activate'}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteMember(member)}
                      className="p-2 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600 cursor-pointer transition"
                      title={isAr ? 'حذف الموظف' : 'Remove member'}
                      aria-label={isAr ? 'حذف الموظف' : 'Remove member'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EAEFEA] pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#0B5D32]" />
                <h3 className="font-black text-sm sm:text-base text-[#142018]">
                  {isAr ? 'إضافة موظف جديد لفريق الشركة' : 'Add Corporate Team Member'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-full bg-[#F4F4EA] hover:bg-[#DCE5DC] flex items-center justify-center text-[#142018] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                {modalError}
              </div>
            )}

            <form onSubmit={handleCreateMember} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#3D5244] block">
                  {isAr ? 'الاسم الكامل:' : 'Full Name:'}
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={isAr ? 'مثال: مصطفى رحيم الجبوري' : 'Employee full name'}
                  className="w-full min-h-[40px] bg-[#FAFBF6] border border-[#DCE5DC] rounded-xl px-3 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#3D5244] block">
                  {isAr ? 'الدور والصلاحية:' : 'Role & Permissions:'}
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as SupplierStaffRoleType)}
                  className="w-full min-h-[40px] bg-[#FAFBF6] border border-[#DCE5DC] rounded-xl px-3 font-bold"
                >
                  <option value="sales_manager">{isAr ? 'مدير مبيعات الجملة' : 'Wholesale Sales Manager'}</option>
                  <option value="accountant">{isAr ? 'المحاسب المالي' : 'Financial Accountant'}</option>
                  <option value="warehouse_supervisor">{isAr ? 'مشرف المستودع والتجهيز' : 'Warehouse Supervisor'}</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="font-bold text-[#3D5244] block">
                    {isAr ? 'رقم الهاتف:' : 'Phone:'}
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="0770..."
                    className="w-full min-h-[40px] bg-[#FAFBF6] border border-[#DCE5DC] rounded-xl px-3 font-mono font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#3D5244] block">
                    {isAr ? 'كلمة المرور:' : 'Password:'}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full min-h-[40px] bg-[#FAFBF6] border border-[#DCE5DC] rounded-xl px-3 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#3D5244] block">
                  {isAr ? 'القسم / الفرع (اختياري):' : 'Department / Branch (Optional):'}
                </label>
                <input
                  type="text"
                  value={newDepartment}
                  onChange={(e) => setNewDepartment(e.target.value)}
                  placeholder={isAr ? 'مستودعات الشورجة - القاطع التجاري' : 'Shorja Wholesale Hub'}
                  className="w-full min-h-[40px] bg-[#FAFBF6] border border-[#DCE5DC] rounded-xl px-3 font-bold"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#EAEFEA]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#F4F4EA] text-[#3D5244] font-bold cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#0B5D32] hover:bg-[#084726] disabled:opacity-60 text-white font-black cursor-pointer"
                >
                  {saving ? (isAr ? 'جارٍ الإضافة...' : 'Adding...') : isAr ? 'حفظ وإضافة' : 'Save Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
