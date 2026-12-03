import React, { useState } from 'react';
import { CloudRain, Calendar, TrendingDown, Award, Info } from 'lucide-react';
import {
  PERISHABLE_CATEGORIES,
  FORECAST_SERIES_BY_CATEGORY,
  FORECAST_ABLATION_METRICS,
  SL_FESTIVALS,
} from '../../data/forecastData';

export function ForecastView() {
  const [selectedCat, setSelectedCat] = useState('PRODUCE');
  const [showCalendarBaseline, setShowCalendarBaseline] = useState(true);
  const [showNaiveBaseline, setShowNaiveBaseline] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const series = FORECAST_SERIES_BY_CATEGORY[selectedCat];
  const catMeta = PERISHABLE_CATEGORIES.find((c) => c.id === selectedCat);
  const total7Day = series.reduce((acc, d) => acc + d.weatherLgb, 0);

  // SVG Chart dimensions
  const W = 720;
  const H = 290;
  const padL = 48;
  const padR = 44;
  const padT = 34;
  const padB = 48;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxDemand = Math.max(...series.map((d) => Math.max(d.weatherLgb, d.calendarLgb, d.naive, d.actual || 0))) * 1.15;
  const maxRain = 45;

  const xPos = (i) => padL + 28 + (i * (plotW - 56)) / (series.length - 1);
  const yDemand = (v) => padT + plotH - (v / maxDemand) * plotH;
  const yRainH = (r) => (Math.min(r, maxRain) / maxRain) * (plotH * 0.48);

  const linePath = (key) =>
    series.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yDemand(d[key]).toFixed(1)}`).join(' ');

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="text-xs font-semibold text-slate-500">7-Day Forecast ({selectedCat})</div>
          <div className="mt-1.5 font-mono-num text-2xl font-extrabold text-slate-900">
            {total7Day.toLocaleString()} <span className="text-sm font-semibold text-slate-500">{catMeta.unit}</span>
          </div>
          <div className="mt-1 text-[11px] font-medium text-emerald-700">Weather + Festival LightGBM (F3)</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Forecast Error (WAPE)</span>
            <TrendingDown className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-extrabold text-emerald-700">8.4%</div>
          <div className="mt-1 text-[11px] text-slate-500">
            Down from <span className="font-mono-num font-bold">11.4%</span> calendar-only (p = 0.012)
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Rainy-Day Error Drop</span>
            <CloudRain className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-extrabold text-sky-700">−3.6 pts</div>
          <div className="mt-1 text-[11px] text-slate-500">Open-Meteo precipitation + 3d rain window</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Next Festival Driver</span>
            <Calendar className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-1.5 font-display text-base font-extrabold text-slate-900">Unduvap Poya</div>
          <div className="mt-1 text-[11px] text-amber-800">06 Dec • +24% Produce / −38% Meats</div>
        </div>
      </div>

      {/* Interactive 7-Day Forecast & Open-Meteo Weather Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-extrabold text-slate-900">
              7-Day Perishable Demand Forecast & Open-Meteo Weather Overlay
            </h3>
            <p className="text-xs text-slate-500">
              Batch pipeline output (Favorita proxy methodology + Sri Lankan festival calendar annotation)
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PERISHABLE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCat(cat.id)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  selectedCat === cat.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat.id}
              </button>
            ))}
          </div>
        </div>

        {/* Series toggles */}
        <div className="mt-3 flex flex-wrap items-center gap-4 border-b border-slate-100 pb-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#C8102E]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#C8102E]" /> F3: Weather + Festival LightGBM
          </span>
          <label className="inline-flex items-center gap-1.5 font-semibold text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={showCalendarBaseline}
              onChange={(e) => setShowCalendarBaseline(e.target.checked)}
              className="accent-slate-700"
            />
            <span className="h-2 w-4 border-t-2 border-dashed border-slate-500" /> F1b: Calendar-Only LightGBM
          </label>
          <label className="inline-flex items-center gap-1.5 font-semibold text-slate-500 cursor-pointer">
            <input
              type="checkbox"
              checked={showNaiveBaseline}
              onChange={(e) => setShowNaiveBaseline(e.target.checked)}
              className="accent-slate-500"
            />
            F1a: Seasonal-Naive
          </label>
          <span className="inline-flex items-center gap-1.5 text-sky-700">
            <span className="h-2.5 w-2.5 rounded-xs bg-sky-200 ring-1 ring-sky-400" /> Rainfall (mm)
          </span>
        </div>

        {/* Responsive SVG Chart */}
        <div className="mt-4 overflow-x-auto">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[600px]">
            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
              const y = padT + plotH * (1 - frac);
              const val = Math.round(maxDemand * frac);
              return (
                <g key={idx}>
                  <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                  <text x={padL - 8} y={y + 3} textAnchor="end" fontSize="10" fill="#64748B" className="font-mono-num">
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Right axis rainfall label */}
            <text x={W - 6} y={padT + 10} textAnchor="end" fontSize="9.5" fill="#0284C7" fontWeight="600">
              Rain mm
            </text>

            {/* Rainfall bars + Festival vertical bands */}
            {series.map((d, i) => {
              const cx = xPos(i);
              const rh = yRainH(d.rainMm);
              return (
                <g key={d.day}>
                  {d.festival && (
                    <>
                      <rect
                        x={cx - 28}
                        y={padT}
                        width={56}
                        height={plotH}
                        fill="#FEF3C7"
                        opacity="0.55"
                        rx="6"
                      />
                      <text x={cx} y={padT - 8} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#B45309">
                        ★ {d.festival}
                      </text>
                    </>
                  )}
                  <rect
                    x={cx - 12}
                    y={padT + plotH - rh}
                    width={24}
                    height={rh}
                    rx="4"
                    fill="#BAE6FD"
                    stroke="#38BDF8"
                    strokeWidth="1"
                    opacity="0.75"
                  />
                  {d.rainMm >= 10 && (
                    <text x={cx} y={padT + plotH - rh - 4} textAnchor="middle" fontSize="9" fill="#0369A1" className="font-mono-num">
                      {d.rainMm}mm
                    </text>
                  )}
                </g>
              );
            })}

            {/* Baseline lines */}
            {showNaiveBaseline && (
              <path d={linePath('naive')} fill="none" stroke="#94A3B8" strokeWidth="1.8" strokeDasharray="3 4" />
            )}
            {showCalendarBaseline && (
              <path d={linePath('calendarLgb')} fill="none" stroke="#475569" strokeWidth="2.2" strokeDasharray="6 4" />
            )}

            {/* Main Weather + Festival LightGBM line */}
            <path d={linePath('weatherLgb')} fill="none" stroke="#C8102E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

            {/* Actual dots (first 3 observed days) + Forecast interactive dots */}
            {series.map((d, i) => {
              const cx = xPos(i);
              const cy = yDemand(d.weatherLgb);
              const isHover = hoveredIdx === i;
              return (
                <g
                  key={d.day}
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  {d.actual !== null && (
                    <circle cx={cx} cy={yDemand(d.actual)} r="4" fill="#0F172A" stroke="#fff" strokeWidth="1.5" />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHover ? 6.5 : 4.8}
                    fill="#C8102E"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text x={cx} y={cy - 10} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A" className="font-mono-num">
                    {d.weatherLgb}
                  </text>
                  {/* X-axis day + temp */}
                  <text x={cx} y={H - 22} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1E293B">
                    {d.day}
                  </text>
                  <text x={cx} y={H - 8} textAnchor="middle" fontSize="9.5" fill="#64748B" className="font-mono-num">
                    {d.tempMax}°C
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Hover detail strip */}
        {hoveredIdx !== null && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs text-white">
            <span className="font-bold">{series[hoveredIdx].day} • {selectedCat}</span>
            <span className="font-mono-num">
              Weather LGB: <strong>{series[hoveredIdx].weatherLgb}</strong> | Cal-Only: {series[hoveredIdx].calendarLgb} | Rain: {series[hoveredIdx].rainMm} mm | Temp: {series[hoveredIdx].tempMax}°C
            </span>
          </div>
        )}
      </div>

      {/* Bottom Grid: Walk-Forward Ablation Table + Upcoming Sri Lankan Festivals */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="font-display text-sm font-extrabold text-slate-900">
                Walk-Forward Ablation Study (3 × 28-Day Blocks — RQ2)
              </h3>
              <p className="text-[11px] text-slate-500">
                Evaluating whether Open-Meteo rainfall & temperature reduce error over calendar baselines
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
              <Award className="h-3.5 w-3.5" /> Wilcoxon Paired Test
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-2.5">Model Variant</th>
                  <th className="px-2 py-2.5 text-right">MAE</th>
                  <th className="px-2 py-2.5 text-right">RMSE</th>
                  <th className="px-2 py-2.5 text-right">WAPE</th>
                  <th className="px-2 py-2.5 text-right">Rainy WAPE</th>
                  <th className="px-3 py-2.5 text-right">Significance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {FORECAST_ABLATION_METRICS.map((row) => (
                  <tr key={row.id} className={row.best ? 'bg-emerald-50/60 font-semibold' : ''}>
                    <td className="px-3 py-2.5">
                      <div className="font-bold text-slate-900">{row.model}</div>
                      <div className="text-[10.5px] text-slate-500">{row.features}</div>
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono-num">{row.mae.toFixed(1)}</td>
                    <td className="px-2 py-2.5 text-right font-mono-num">{row.rmse.toFixed(1)}</td>
                    <td className={`px-2 py-2.5 text-right font-mono-num font-bold ${row.best ? 'text-emerald-700' : ''}`}>
                      {row.wape.toFixed(1)}%
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono-num text-sky-800">{row.rainyWape.toFixed(1)}%</td>
                    <td className="px-3 py-2.5 text-right font-mono-num text-[11px] text-slate-600">{row.pValue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="font-display text-sm font-extrabold text-slate-900">Sri Lankan Festival Calendar</h3>
          <p className="mt-0.5 text-[11px] text-slate-500">Demo calendar annotations for perishable planning</p>
          <div className="mt-3 space-y-2.5">
            {SL_FESTIVALS.map((f) => (
              <div key={f.name} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">{f.name}</span>
                  <span className="font-mono-num text-[10px] font-semibold text-[#C8102E]">{f.date}</span>
                </div>
                <div className="mt-1 text-[11px] text-slate-600">{f.impact}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-start gap-1.5 rounded-lg bg-slate-100 p-2.5 text-[10.5px] text-slate-600">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
            <span>Methodological honesty: Walk-forward ablation uses Favorita proxy data (Ecuador) + Open-Meteo; SL festivals annotate the live demo.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
