import React, { useState } from 'react';
import { ShieldCheck, Lock, UserCheck, KeyRound, AlertTriangle, ArrowLeft } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';

export function PosLoginScreen() {
  const { staffAccounts, loginStaff, loginStaffOfflinePin, isOffline, logout } = usePrototype();
  const [selectedEmail, setSelectedEmail] = useState('nimali.pos@foodcity-demo.lk');
  const [secret, setSecret] = useState(isOffline ? '1234' : 'pos123');
  const [error, setError] = useState(null);

  const selectedAccount = staffAccounts.find((s) => s.email === selectedEmail) || staffAccounts[1];

  const handleSelectAccount = (acc) => {
    setSelectedEmail(acc.email);
    setSecret(isOffline ? acc.pin : acc.password);
    setError(null);
  };

  const handleUnlock = (e) => {
    e.preventDefault();
    setError(null);
    if (isOffline) {
      const res = loginStaffOfflinePin({ pin: secret, selectedCounter: selectedAccount?.counter });
      if (!res.ok) setError(res.message);
      return;
    }
    const res = loginStaff({
      email: selectedEmail,
      password: secret,
      selectedCounter: selectedAccount?.counter,
      managerDestination: 'pos',
    });
    if (!res.ok) setError(res.message);
  };

  return (
    <div className="flex h-full flex-col justify-between bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 p-4 text-white overflow-y-auto">
      <div className="pt-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C8102E] font-display text-lg font-extrabold shadow-lg shadow-red-900/40">
          FC
        </div>
        <h2 className="mt-2.5 font-display text-base font-bold">POS Shift Lock</h2>
        <p className="mt-0.5 text-[11px] text-slate-400">
          {isOffline ? 'Offline Mode • 24h Cached JWT PIN' : 'Colombo 07 Branch • Staff RBAC Terminal'}
        </p>
      </div>

      <form onSubmit={handleUnlock} className="my-3 space-y-3 rounded-2xl bg-white/95 p-4 text-slate-900 shadow-xl">
        <div>
          <label className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
            Select Staff Account
          </label>
          <div className="mt-1.5 space-y-1.5">
            {staffAccounts.slice(0, 3).map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => handleSelectAccount(acc)}
                className={`flex w-full items-center justify-between rounded-xl border px-2.5 py-2 text-left transition cursor-pointer ${
                  selectedEmail === acc.email
                    ? 'border-[#C8102E] bg-red-50/70 ring-1 ring-[#C8102E]'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-slate-900">{acc.name}</div>
                  <div className="text-[10px] text-slate-500">{acc.email}</div>
                </div>
                <span
                  className={`rounded px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase ${
                    !acc.active
                      ? 'bg-red-100 text-red-700'
                      : acc.role === 'manager'
                        ? 'bg-slate-900 text-amber-300'
                        : 'bg-red-50 text-[#C8102E]'
                  }`}
                >
                  {!acc.active ? 'Disabled' : acc.role}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[11px] font-semibold text-slate-600">
            {isOffline ? '4-Digit Offline Shift PIN' : 'Staff Password'}
          </label>
          <div className="relative mt-1">
            <KeyRound className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="password"
              value={secret}
              onChange={(e) => {
                setSecret(e.target.value);
                setError(null);
              }}
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs font-semibold"
            />
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-1.5 rounded-lg border border-red-200 bg-red-50 p-2 text-[10.5px] font-semibold text-red-800">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C8102E] py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#A60D26] cursor-pointer"
        >
          <UserCheck className="h-4 w-4" />
          Unlock Terminal ({selectedAccount?.role === 'manager' ? 'Manager' : 'Cashier'})
        </button>

        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Exit to Main Login Portal
        </button>

        <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          <span>Argon2id hash • Cached JWT for 24h offline shifts</span>
        </div>
      </form>

      <div className="flex items-center justify-center gap-1.5 pb-1 text-[10px] text-slate-400">
        <Lock className="h-3 w-3" />
        <span>NFR-4 Security • Zero customer photos stored</span>
      </div>
    </div>
  );
}
