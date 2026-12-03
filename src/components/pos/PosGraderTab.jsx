import React, { useState } from 'react';
import { Cpu, Check, AlertTriangle, ShieldAlert, Scale, RefreshCw, X } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { GRADER_SCENARIOS, OVERRIDE_REASONS } from '../../data/catalogData';
import { POS_LABELS } from '../../data/i18nLabels';
import { ProduceArt } from '../ProduceArt';

export function PosGraderTab() {
  const {
    activeGraderScenarioId,
    setActiveGraderScenarioId,
    markdownPolicy,
    addPosLine,
    recordGradeEvent,
    setPosTab,
    posLang,
    showToast,
  } = usePrototype();

  const L = POS_LABELS[posLang];
  const [weightGrams, setWeightGrams] = useState(500);
  const [overrideModal, setOverrideModal] = useState(false);
  const [overrideGrade, setOverrideGrade] = useState('A');
  const [overrideReason, setOverrideReason] = useState(OVERRIDE_REASONS[0]);

  const scenario = GRADER_SCENARIOS.find((s) => s.id === activeGraderScenarioId) || GRADER_SCENARIOS[1];

  // Dynamic grade calculation using live Manager-configured thresholds!
  const isLowConf = scenario.confidence < markdownPolicy.minConfidence;
  const computedGrade = isLowConf
    ? 'MANUAL'
    : scenario.staleProb < markdownPolicy.abThreshold
      ? 'A'
      : scenario.staleProb < markdownPolicy.bcThreshold
        ? 'B'
        : 'C';

  const basePrice = Math.round((scenario.pricePerKg * weightGrams) / 1000);
  const gradeBDiscount = markdownPolicy.gradeBDiscountPct;
  const discountedPrice = Math.round(basePrice * (1 - gradeBDiscount / 100));

  const commitGrade = (finalGrade, isOverride = false, reason = null) => {
    const appliedPct = finalGrade === 'B' ? gradeBDiscount : 0;

    if (finalGrade === 'C') {
      recordGradeEvent({
        item: scenario.produceName,
        weightGrams,
        staleProb: scenario.staleProb,
        confidence: scenario.confidence,
        modelGrade: computedGrade,
        finalGrade: 'C',
        markdownPct: 0,
        action: isOverride ? 'Override → Discarded' : 'Blocked & Discarded',
        overrideReason: reason,
      });
      showToast(`${scenario.produceName} blocked & logged as Grade C discard`, 'warning');
      setOverrideModal(false);
      return;
    }

    addPosLine({
      name: scenario.produceName,
      meta: `${weightGrams} g • AI Grade ${finalGrade}${isOverride ? ' (Override)' : ''}`,
      qty: 1,
      unitPrice: basePrice,
      discountPct: appliedPct,
      grade: finalGrade,
    });

    recordGradeEvent({
      item: scenario.produceName,
      weightGrams,
      staleProb: scenario.staleProb,
      confidence: scenario.confidence,
      modelGrade: computedGrade,
      finalGrade,
      markdownPct: appliedPct,
      action: isOverride
        ? `Cashier Override → ${finalGrade}`
        : finalGrade === 'B'
          ? `Auto Markdown (−${appliedPct}%)`
          : 'Full Price (Grade A)',
      overrideReason: reason,
    });

    showToast(
      finalGrade === 'B'
        ? `Added ${scenario.produceName} (${weightGrams} g) with −${appliedPct}% Grade B markdown`
        : `Added ${scenario.produceName} (${weightGrams} g) at Grade A full price`,
      'success'
    );
    setOverrideModal(false);
    setPosTab('bill');
  };

  return (
    <div className="relative flex h-full flex-col overflow-y-auto bg-[#FAF9F6] thin-scroll">
      {/* Camera Viewfinder */}
      <div className="relative h-40 w-full shrink-0 overflow-hidden bg-slate-900">
        <ProduceArt type={scenario.art} className="h-full w-full" />
        {/* Viewfinder corner reticles positioned cleanly clear of telemetry pills */}
        <div className="pointer-events-none absolute inset-x-7 bottom-7 top-9 rounded-xl border border-slate-900/15">
          <div className="absolute -left-0.5 -top-0.5 h-3.5 w-3.5 border-l-2 border-t-2 border-slate-900/75" />
          <div className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 border-r-2 border-t-2 border-slate-900/75" />
          <div className="absolute -bottom-0.5 -left-0.5 h-3.5 w-3.5 border-b-2 border-l-2 border-slate-900/75" />
          <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 border-b-2 border-r-2 border-slate-900/75" />
        </div>
        {/* On-device TFLite badge */}
        <div className="absolute left-2.5 top-2 flex items-center gap-1 rounded-full bg-slate-950/85 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
          <Cpu className="h-3 w-3 text-emerald-400" />
          <span>MobileNetV3 INT8</span>
          <span className="font-mono-num text-emerald-300">• {scenario.inferenceMs} ms</span>
        </div>
        <div className="absolute bottom-1.5 right-2.5 rounded bg-slate-950/80 px-2 py-0.5 text-[9px] font-medium text-slate-200">
          224×224 • On-Device (No Cloud)
        </div>
      </div>

      {/* Quick Scenario Switcher (for demo testing FR-2 cases) */}
      <div className="grid grid-cols-4 gap-1 bg-white px-2.5 py-2 border-b border-slate-200">
        {GRADER_SCENARIOS.map((sc) => {
          const active = sc.id === scenario.id;
          return (
            <button
              key={sc.id}
              onClick={() => setActiveGraderScenarioId(sc.id)}
              className={`rounded-lg px-1.5 py-1.5 text-center text-[10px] font-bold transition cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <div>{sc.shortLabel}</div>
            </button>
          );
        })}
      </div>

      {/* Grading Result & Decision Card */}
      <div className="space-y-3 p-3">
        {/* Status Card */}
        <div
          className={`rounded-2xl border p-3 ${
            computedGrade === 'A'
              ? 'border-emerald-200 bg-emerald-50/70'
              : computedGrade === 'B'
                ? 'border-amber-200 bg-amber-50/80'
                : computedGrade === 'C'
                  ? 'border-red-200 bg-red-50/80'
                  : 'border-indigo-200 bg-indigo-50/80'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Detected Loose Produce
              </div>
              <h3 className="font-display text-sm font-extrabold text-slate-900">
                {scenario.produceName}
              </h3>
            </div>
            <span
              className={`shrink-0 rounded-lg px-2.5 py-1 font-display text-xs font-extrabold ${
                computedGrade === 'A'
                  ? 'bg-emerald-700 text-white'
                  : computedGrade === 'B'
                    ? 'bg-amber-600 text-white'
                    : computedGrade === 'C'
                      ? 'bg-red-700 text-white'
                      : 'bg-indigo-700 text-white'
              }`}
            >
              {computedGrade === 'MANUAL' ? 'MANUAL CHECK' : `GRADE ${computedGrade}`}
            </span>
          </div>

          <p className="mt-1.5 text-[11px] leading-snug text-slate-700">{scenario.notes}</p>

          {/* Calibrated P(stale) meter with live threshold ticks */}
          <div className="mt-3">
            <div className="flex justify-between font-mono-num text-[10px] font-semibold text-slate-600">
              <span>Calibrated P(stale): {(scenario.staleProb * 100).toFixed(0)}%</span>
              <span>Conf: {(scenario.confidence * 100).toFixed(0)}%</span>
            </div>
            <div className="relative mt-1 h-2.5 w-full overflow-hidden rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-red-600">
              {/* Threshold lines */}
              <div
                className="absolute top-0 h-full w-0.5 bg-slate-950/70"
                style={{ left: `${markdownPolicy.abThreshold * 100}%` }}
                title={`T_AB (${markdownPolicy.abThreshold})`}
              />
              <div
                className="absolute top-0 h-full w-0.5 bg-slate-950/70"
                style={{ left: `${markdownPolicy.bcThreshold * 100}%` }}
                title={`T_BC (${markdownPolicy.bcThreshold})`}
              />
              {/* Current value indicator */}
              <div
                className="absolute top-1/2 h-3.5 w-2 -translate-x-1/2 -translate-y-1/2 rounded-sm border border-white bg-slate-950 shadow"
                style={{ left: `${scenario.staleProb * 100}%` }}
              />
            </div>
            <div className="mt-0.5 flex justify-between font-mono-num text-[9px] text-slate-500">
              <span>Grade A (&lt;{markdownPolicy.abThreshold})</span>
              <span>Grade B</span>
              <span>Grade C (≥{markdownPolicy.bcThreshold})</span>
            </div>
          </div>
        </div>

        {/* Manual Weight Picker (Simulated Weighing Scale) */}
        <div className="rounded-xl border border-slate-200 bg-white p-2.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-[11px] font-bold text-slate-700">
              <Scale className="h-3.5 w-3.5 text-slate-400" /> Weight Entry (Simulated Scale)
            </span>
            <span className="font-mono-num text-xs font-bold text-slate-900">{weightGrams} g</span>
          </div>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {[250, 500, 1000, 1500].map((g) => (
              <button
                key={g}
                onClick={() => setWeightGrams(g)}
                className={`rounded-lg py-1.5 font-mono-num text-[11px] font-bold transition cursor-pointer ${
                  weightGrams === g
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {g >= 1000 ? `${g / 1000}kg` : `${g}g`}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Pricing & 1-Second Cashier Decision */}
        {computedGrade === 'C' && markdownPolicy.blockGradeC ? (
          <div className="space-y-2 rounded-xl border border-red-300 bg-red-50 p-3">
            <div className="flex items-center gap-2 text-xs font-extrabold text-red-800">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{L.discardAlert}</span>
            </div>
            <p className="text-[11px] text-red-700">
              Policy blocks Grade C produce from billing. Log discard to audit trail or override with a reason.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => commitGrade('C', false, null)}
                className="min-h-[44px] rounded-xl bg-red-700 px-3 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Log Discard
              </button>
              <button
                onClick={() => {
                  setOverrideGrade('B');
                  setOverrideModal(true);
                }}
                className="min-h-[44px] rounded-xl border border-red-300 bg-white px-3 py-2 text-xs font-bold text-red-800 cursor-pointer"
              >
                {L.override}
              </button>
            </div>
          </div>
        ) : computedGrade === 'MANUAL' ? (
          <div className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50 p-3">
            <div className="flex items-center gap-2 text-xs font-extrabold text-indigo-900">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{L.manualCheck}</span>
            </div>
            <p className="text-[11px] text-indigo-800">
              Confidence ({(scenario.confidence * 100).toFixed(0)}%) is below {(markdownPolicy.minConfidence * 100).toFixed(0)}%. Inspect produce directly and pick grade:
            </p>
            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {['A', 'B', 'C'].map((g) => (
                <button
                  key={g}
                  onClick={() => {
                    setOverrideGrade(g);
                    setOverrideModal(true);
                  }}
                  className="min-h-[44px] rounded-xl bg-indigo-700 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  Grade {g}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">
                {computedGrade === 'B' ? `Auto Markdown (−${gradeBDiscount}%)` : 'Grade A Full Price'}
              </span>
              <div className="text-right">
                {computedGrade === 'B' && (
                  <span className="mr-1.5 font-mono-num text-xs text-slate-400 line-through">
                    Rs. {basePrice}
                  </span>
                )}
                <span className="font-mono-num text-base font-extrabold text-slate-900">
                  Rs. {computedGrade === 'B' ? discountedPrice : basePrice}
                </span>
              </div>
            </div>

            <div className="mt-2.5 grid grid-cols-3 gap-2">
              <button
                onClick={() => commitGrade(computedGrade, false, null)}
                className="col-span-2 flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white shadow-xs cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>{L.acceptAdd}</span>
              </button>
              <button
                onClick={() => {
                  setOverrideGrade(computedGrade === 'A' ? 'B' : 'A');
                  setOverrideModal(true);
                }}
                className="flex min-h-[48px] items-center justify-center gap-1 rounded-xl border border-slate-300 bg-slate-50 px-2 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{L.override}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Override Reason Bottom Sheet (FR-3.3 Audit Log) */}
      {overrideModal && (
        <div className="absolute inset-0 z-30 flex items-end bg-slate-950/65 p-3">
          <div className="w-full rounded-2xl bg-white p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-sm font-bold text-slate-900">Cashier Override (Logged to Audit)</h4>
              <button onClick={() => setOverrideModal(false)} className="text-slate-400 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3">
              <label className="text-[11px] font-semibold text-slate-600">Select Final Grade</label>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {['A', 'B', 'C'].map((g) => (
                  <button
                    key={g}
                    onClick={() => setOverrideGrade(g)}
                    className={`rounded-lg py-2 text-xs font-bold cursor-pointer ${
                      overrideGrade === g
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    Grade {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3">
              <label className="text-[11px] font-semibold text-slate-600">Mandatory Override Reason</label>
              <select
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-800"
              >
                {OVERRIDE_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => commitGrade(overrideGrade, true, overrideReason)}
              className="mt-4 w-full rounded-xl bg-[#C8102E] py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              Confirm Grade {overrideGrade} & Log Reason
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
