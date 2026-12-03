import React, { useState } from 'react';
import { Sliders, ShieldAlert, Search, CheckCircle2, Clock } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';

export function MarkdownAuditView() {
  const { markdownPolicy, updateMarkdownPolicy, gradeEvents } = usePrototype();
  const [discountDraft, setDiscountDraft] = useState(markdownPolicy.gradeBDiscountPct);
  const [abDraft, setAbDraft] = useState(markdownPolicy.abThreshold);
  const [bcDraft, setBcDraft] = useState(markdownPolicy.bcThreshold);
  const [gradeFilter, setGradeFilter] = useState('ALL');
  const [query, setQuery] = useState('');

  const handleSavePolicy = () => {
    updateMarkdownPolicy({
      gradeBDiscountPct: discountDraft,
      abThreshold: abDraft,
      bcThreshold: bcDraft,
    });
  };

  const filteredEvents = gradeEvents.filter((ev) => {
    const matchesSearch =
      ev.item.toLowerCase().includes(query.toLowerCase()) ||
      ev.cashier.toLowerCase().includes(query.toLowerCase()) ||
      (ev.overrideReason || '').toLowerCase().includes(query.toLowerCase());
    if (!matchesSearch) return false;
    if (gradeFilter === 'ALL') return true;
    if (gradeFilter === 'OVERRIDE') return Boolean(ev.overrideReason);
    return ev.finalGrade === gradeFilter;
  });

  return (
    <div className="space-y-6">
      {/* Live Dynamic Markdown Rule Configurator (FR-3.1) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-amber-100 p-2.5 text-amber-800">
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-extrabold text-slate-900">
                Dynamic Markdown Policy Configurator (FR-3.1)
              </h3>
              <p className="text-xs text-slate-500">
                Pushes updated rules to all Mobile POS terminals & Customer Web Portal without reinstalling the APK.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 font-mono-num text-xs font-bold text-slate-700">
            Policy v{markdownPolicy.policyVersion} • Updated {markdownPolicy.lastUpdated}
          </span>
        </div>

        <div className="mt-4 grid gap-6 md:grid-cols-3">
          {/* Grade B Discount Slider */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-950">Grade B Auto Markdown</span>
              <span className="font-mono-num text-lg font-extrabold text-amber-700">−{discountDraft}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={50}
              step={5}
              value={discountDraft}
              onChange={(e) => setDiscountDraft(Number(e.target.value))}
              className="mt-3 w-full accent-amber-600 cursor-pointer"
            />
            <div className="mt-2 flex justify-between gap-1">
              {[10, 15, 20, 25, 30].map((v) => (
                <button
                  key={v}
                  onClick={() => setDiscountDraft(v)}
                  className={`flex-1 rounded py-1 font-mono-num text-[10px] font-bold cursor-pointer ${
                    discountDraft === v ? 'bg-amber-600 text-white' : 'bg-white text-slate-700 ring-1 ring-amber-200'
                  }`}
                >
                  {v}%
                </button>
              ))}
            </div>
          </div>

          {/* Calibrated Thresholds */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Grade A / B Threshold (T_AB)</span>
                <span className="font-mono-num">{abDraft.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={0.5}
                step={0.05}
                value={abDraft}
                onChange={(e) => setAbDraft(Number(e.target.value))}
                className="mt-1.5 w-full accent-emerald-700 cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Grade B / C Threshold (T_BC)</span>
                <span className="font-mono-num">{bcDraft.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.55}
                max={0.85}
                step={0.05}
                value={bcDraft}
                onChange={(e) => setBcDraft(Number(e.target.value))}
                className="mt-1.5 w-full accent-red-700 cursor-pointer"
              />
            </div>
          </div>

          {/* Grade C Blocking + Publish */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-red-800">
                  <ShieldAlert className="h-4 w-4" /> Block Grade C Sales
                </div>
                <p className="mt-1 text-[11px] text-slate-600">
                  Triggers &ldquo;Do Not Sell — Discard Alert&rdquo; unless cashier logs an override reason.
                </p>
              </div>
              <input
                type="checkbox"
                checked={markdownPolicy.blockGradeC}
                onChange={(e) => updateMarkdownPolicy({ blockGradeC: e.target.checked })}
                className="mt-1 h-4 w-4 accent-red-700 cursor-pointer"
              />
            </div>

            <button
              onClick={handleSavePolicy}
              className="mt-4 w-full rounded-xl bg-[#C8102E] py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#A60D26] cursor-pointer"
            >
              Publish Live Rule to POS & Portal
            </button>
          </div>
        </div>
      </div>

      {/* Immutable GradeEvent Audit Log (FR-3.3) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-extrabold text-slate-900">
              GradeEvent & Override Audit Log ({filteredEvents.length} records)
            </h3>
            <p className="text-xs text-slate-500">
              Live-synced with Mobile POS — grade or override an item in POS to see it appear here immediately
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter item, cashier, reason..."
                className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-slate-400"
              />
            </div>
            <div className="flex gap-1">
              {[
                { id: 'ALL', label: 'All' },
                { id: 'A', label: 'Grade A' },
                { id: 'B', label: 'Grade B' },
                { id: 'C', label: 'Grade C' },
                { id: 'OVERRIDE', label: 'Overrides' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setGradeFilter(f.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold cursor-pointer ${
                    gradeFilter === f.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5">Event / Time</th>
                <th className="px-3 py-2.5">Cashier</th>
                <th className="px-3 py-2.5">Produce & Weight</th>
                <th className="px-3 py-2.5">Model Output</th>
                <th className="px-3 py-2.5">Final Action</th>
                <th className="px-3 py-2.5">Override Reason</th>
                <th className="px-3 py-2.5 text-center">Sync</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEvents.map((ev) => (
                <tr key={ev.id} className="hover:bg-slate-50/70">
                  <td className="px-3 py-2.5">
                    <div className="font-mono-num font-bold text-slate-900">{ev.id}</div>
                    <div className="text-[10.5px] text-slate-500">{ev.timestamp}</div>
                  </td>
                  <td className="px-3 py-2.5 font-medium text-slate-800">{ev.cashier}</td>
                  <td className="px-3 py-2.5">
                    <div className="font-bold text-slate-900">{ev.item}</div>
                    <div className="font-mono-num text-[10.5px] text-slate-500">{ev.weightGrams} g</div>
                  </td>
                  <td className="px-3 py-2.5 font-mono-num text-[11px]">
                    <span className="font-bold">{ev.modelGrade}</span>
                    <span className="block text-[10px] text-slate-500">
                      P(stale) {(ev.staleProb * 100).toFixed(0)}% • conf {(ev.confidence * 100).toFixed(0)}%
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-[10.5px] font-bold ${
                        ev.finalGrade === 'A'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ev.finalGrade === 'B'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {ev.action}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-[11px] text-slate-600">
                    {ev.overrideReason || <span className="text-slate-400">—</span>}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        ev.syncStatus === 'Synced'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {ev.syncStatus === 'Synced' ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                      {ev.syncStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
