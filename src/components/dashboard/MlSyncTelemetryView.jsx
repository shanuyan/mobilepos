import React, { useState } from 'react';
import { Cpu, Users, CheckCircle2, Lock, Plus, X, Power } from 'lucide-react';
import { VISION_BENCHMARKS } from '../../data/forecastData';
import { usePrototype } from '../../context/PrototypeContext';

const RBAC_MATRIX = [
  { cap: 'Offline POS Checkout, Barcode Scan & Digital Receipts', cashier: true, manager: true },
  { cap: 'On-Device Produce Grading & Logged Grade Override', cashier: true, manager: true },
  { cap: 'Verify & Mark Web Portal Orders Ready for Dispatch', cashier: true, manager: true },
  { cap: 'Void Completed Bills & Manual Counter Price Override', cashier: false, manager: true },
  { cap: 'Manage Master Catalogue, Prices & Stock Restocking', cashier: false, manager: true },
  { cap: 'Edit Dynamic Grade B Markdown % & Probability Thresholds', cashier: false, manager: true },
  { cap: 'View 7-Day Weather Forecasts, Reorder Points & Audit Log', cashier: false, manager: true },
];

export function MlSyncTelemetryView() {
  const { staffAccounts, addStaffAccount, toggleStaffActive } = usePrototype();
  const [addOpen, setAddOpen] = useState(false);
  const [staffForm, setStaffForm] = useState({ name: '', email: '', role: 'cashier', counter: 'Counter #3 (Android POS)' });

  const handleAddStaff = (e) => {
    e.preventDefault();
    if (!staffForm.name.trim() || !staffForm.email.trim()) return;
    addStaffAccount(staffForm);
    setAddOpen(false);
    setStaffForm({ name: '', email: '', role: 'cashier', counter: 'Counter #3 (Android POS)' });
  };

  return (
    <div className="space-y-6">
      {/* Staff Accounts Management */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-slate-900 p-2 text-amber-400">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-extrabold text-slate-900">
                Staff Accounts &amp; Shift Access (FR-1.1 / NFR-4)
              </h3>
              <p className="text-xs text-slate-500">
                Manage Cashier and Store Manager logins (salted Argon2id hashes + offline-cached JWT)
              </p>
            </div>
          </div>
          <button
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Staff Account
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5">Staff Member</th>
                <th className="px-3 py-2.5">Email</th>
                <th className="px-3 py-2.5">Role</th>
                <th className="px-3 py-2.5">Assigned Station</th>
                <th className="px-3 py-2.5 text-center">Shift Status</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staffAccounts.map((st) => (
                <tr key={st.id} className="hover:bg-slate-50/70">
                  <td className="px-3 py-2.5 font-bold text-slate-900">{st.name}</td>
                  <td className="px-3 py-2.5 font-mono-num text-[11px] text-slate-600">{st.email}</td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                        st.role === 'manager' ? 'bg-slate-900 text-amber-300' : 'bg-red-50 text-[#C8102E]'
                      }`}
                    >
                      {st.role}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">{st.counter}</td>
                  <td className="px-3 py-2.5 text-center">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        st.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" /> {st.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <button
                      onClick={() => toggleStaffActive(st.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[10.5px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <Power className="h-3 w-3" /> {st.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* RBAC Matrix */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <h3 className="mb-3 font-display text-sm font-extrabold text-slate-900">
          Role-Based Access Control (RBAC) Permissions Matrix
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5">System Capability</th>
                <th className="px-3 py-2.5 text-center">Cashier</th>
                <th className="px-3 py-2.5 text-center">Store Manager</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {RBAC_MATRIX.map((r) => (
                <tr key={r.cap}>
                  <td className="px-3 py-2.5 font-medium text-slate-800">{r.cap}</td>
                  <td className="px-3 py-2.5 text-center">
                    {r.cashier ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                        <CheckCircle2 className="h-3 w-3" /> Allowed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-500">
                        <Lock className="h-3 w-3" /> Blocked (403)
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      <CheckCircle2 className="h-3 w-3" /> Allowed
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* RQ1 Vision Quantisation & Domain-Shift Benchmarks */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-emerald-100 p-2 text-emerald-800">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-extrabold text-slate-900">
                RQ1 • On-Device Vision Quantisation &amp; Domain-Shift Benchmarks (E1–E4)
              </h3>
              <p className="text-xs text-slate-500">
                Public Kaggle splits vs self-collected in-store photos (200 repeated runs on Android 10+, 3 GB RAM)
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 font-mono-num text-xs font-bold text-emerald-800">
            Target: ≤ 150 ms median • ≤ 2 pt INT8 drop
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5">Model Architecture</th>
                <th className="px-3 py-2.5 text-right">Size</th>
                <th className="px-3 py-2.5 text-right">Public F1</th>
                <th className="px-3 py-2.5 text-right">In-Store (Pre)</th>
                <th className="px-3 py-2.5 text-right">In-Store (Post)</th>
                <th className="px-3 py-2.5 text-right">Median ms</th>
                <th className="px-3 py-2.5 text-right">p95 ms</th>
                <th className="px-3 py-2.5 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {VISION_BENCHMARKS.map((m) => (
                <tr key={m.variant} className={m.status === 'Deployed on POS' ? 'bg-emerald-50/50 font-semibold' : ''}>
                  <td className="px-3 py-2.5 font-bold text-slate-900">{m.variant}</td>
                  <td className="px-3 py-2.5 text-right font-mono-num">{m.sizeMb}</td>
                  <td className="px-3 py-2.5 text-right font-mono-num">{m.publicF1}</td>
                  <td className="px-3 py-2.5 text-right font-mono-num text-amber-800">{m.inStorePre}</td>
                  <td className="px-3 py-2.5 text-right font-mono-num font-bold text-emerald-700">{m.inStorePost}</td>
                  <td className="px-3 py-2.5 text-right font-mono-num font-bold">{m.medMs}</td>
                  <td className="px-3 py-2.5 text-right font-mono-num text-slate-600">{m.p95Ms}</td>
                  <td className="px-3 py-2.5 text-center">
                    <span
                      className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        m.status === 'Deployed on POS' ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Staff Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <form onSubmit={handleAddStaff} className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-extrabold text-slate-900">Create Staff Account</h3>
              <button type="button" onClick={() => setAddOpen(false)} className="text-slate-400 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">Full Name</label>
              <input
                required
                value={staffForm.name}
                onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                placeholder="e.g., Dilshan Jayawardena"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">Work Email</label>
              <input
                type="email"
                required
                value={staffForm.email}
                onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                placeholder="dilshan.pos@foodcity-demo.lk"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700">Role</label>
                <select
                  value={staffForm.role}
                  onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                >
                  <option value="cashier">Cashier</option>
                  <option value="manager">Store Manager</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Counter / Station</label>
                <input
                  value={staffForm.counter}
                  onChange={(e) => setStaffForm({ ...staffForm, counter: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setAddOpen(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white cursor-pointer">
                Create Staff Account
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
