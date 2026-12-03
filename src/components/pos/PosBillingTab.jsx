import React, { useState } from 'react';
import {
  ScanBarcode,
  Camera,
  Trash2,
  Plus,
  Minus,
  Lock,
  Receipt,
  CheckCircle2,
  QrCode,
  Banknote,
  Share2,
  X,
  Tag,
  Edit3,
} from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { CATALOG_PRODUCTS } from '../../data/catalogData';
import { POS_LABELS } from '../../data/i18nLabels';

export function PosBillingTab() {
  const {
    posBasket,
    addPosLine,
    removePosLine,
    updatePosLineQty,
    overridePosLinePrice,
    completePosSale,
    staffRole,
    setPosTab,
    posLang,
    showToast,
    isOffline,
  } = usePrototype();

  const L = POS_LABELS[posLang];
  const [scannerOpen, setScannerOpen] = useState(false);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState(null);
  const [editingLine, setEditingLine] = useState(null);
  const [overrideVal, setOverrideVal] = useState('');

  const packagedItems = CATALOG_PRODUCTS.filter((p) => !p.isLoose);

  const subtotal = posBasket.reduce((acc, l) => acc + l.unitPrice * l.qty, 0);
  const markdownTotal = posBasket.reduce(
    (acc, l) => acc + Math.round((l.unitPrice * l.qty * (l.discountPct || 0)) / 100),
    0
  );
  const net = subtotal - markdownTotal;
  const tax = Math.round(net * 0.08);
  const grandTotal = net + tax;

  const handleBarcodeTap = (product) => {
    addPosLine({
      name: product.name,
      meta: `${product.unitLabel} • ${product.barcode}`,
      qty: 1,
      unitPrice: product.pricePerUnit,
      discountPct: 0,
      grade: null,
    });
    setScannerOpen(false);
    showToast(`Scanned ${product.name} (<0.4s)`, 'success');
  };

  const handleVoidAttempt = (lineId) => {
    if (staffRole !== 'manager') {
      showToast('Blocked (RBAC): Voiding items requires Store Manager role', 'warning');
      return;
    }
    removePosLine(lineId);
    showToast('Manager voided basket line', 'neutral');
  };

  const handleOverrideAttempt = (line) => {
    if (staffRole !== 'manager') {
      showToast('Blocked (RBAC): Manual price override requires Store Manager role', 'warning');
      return;
    }
    setEditingLine(line);
    setOverrideVal(String(line.unitPrice));
  };

  const handleCheckout = (method) => {
    const sale = completePosSale(method);
    setPayModalOpen(false);
    if (sale) setActiveReceipt(sale);
  };

  return (
    <div className="relative flex h-full flex-col bg-[#FAF9F6]">
      {/* Quick Action Bar — Designed for <= 3 taps (NFR-5) */}
      <div className="grid grid-cols-2 gap-2 bg-white px-3 py-2.5 border-b border-slate-200">
        <button
          onClick={() => setScannerOpen(true)}
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white shadow-xs transition active:scale-[0.98] cursor-pointer"
        >
          <ScanBarcode className="h-4 w-4 text-emerald-400" />
          <span className="truncate">{L.scanBarcode}</span>
        </button>
        <button
          onClick={() => setPosTab('grade')}
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white shadow-xs transition active:scale-[0.98] cursor-pointer"
        >
          <Camera className="h-4 w-4 text-amber-300" />
          <span className="truncate">{L.gradeProduce}</span>
        </button>
      </div>

      {/* Quick-Tap Packaged Shelf */}
      <div className="border-b border-slate-200 bg-white px-3 py-2">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Quick Barcode Items (Local SQLite)
          </span>
          <span className="text-[10px] text-slate-400">Tap to add</span>
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1 thin-scroll">
          {packagedItems.slice(0, 5).map((item) => (
            <button
              key={item.id}
              onClick={() => handleBarcodeTap(item)}
              className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left transition hover:border-slate-400 cursor-pointer"
            >
              <div className="max-w-[105px] truncate text-[11px] font-semibold text-slate-800">
                {item.name}
              </div>
              <div className="font-mono-num text-[10px] font-bold text-[#C8102E]">
                Rs. {item.pricePerUnit}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Active Basket List */}
      <div className="flex-1 overflow-y-auto px-3 py-2.5 space-y-2 thin-scroll">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-600">
            Active Basket ({posBasket.length} {posBasket.length === 1 ? 'line' : 'lines'})
          </span>
          {staffRole === 'cashier' ? (
            <span className="inline-flex items-center gap-1 rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
              <Lock className="h-2.5 w-2.5" /> Void / Price Override Locked
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
              Manager Controls Unlocked
            </span>
          )}
        </div>

        {posBasket.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
            <ScanBarcode className="mx-auto h-7 w-7 text-slate-300" />
            <p className="mt-2 text-xs font-semibold text-slate-700">Basket is empty</p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Scan a barcode or grade loose produce with AI to start billing.
            </p>
          </div>
        ) : (
          posBasket.map((line) => {
            const orig = line.unitPrice * line.qty;
            const disc = Math.round((orig * (line.discountPct || 0)) / 100);
            const finalAmt = orig - disc;
            return (
              <div
                key={line.lineId}
                className="rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-xs font-bold text-slate-900">{line.name}</span>
                      {line.grade === 'B' && (
                        <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                          Grade B −{line.discountPct}%
                        </span>
                      )}
                      {line.grade === 'A' && (
                        <span className="shrink-0 rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800">
                          Grade A
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[10px] text-slate-500">{line.meta}</p>
                  </div>
                  <div className="text-right shrink-0">
                    {disc > 0 && (
                      <div className="font-mono-num text-[10px] text-slate-400 line-through">
                        Rs. {orig}
                      </div>
                    )}
                    <div className="font-mono-num text-xs font-bold text-slate-900">
                      Rs. {finalAmt}
                    </div>
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => updatePosLineQty(line.lineId, -1)}
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-700 cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-5 text-center font-mono-num text-xs font-bold">{line.qty}</span>
                    <button
                      onClick={() => updatePosLineQty(line.lineId, 1)}
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-700 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Role-gated Void & Manual Price Override */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOverrideAttempt(line)}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold cursor-pointer ${
                        staffRole === 'manager'
                          ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-300'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {staffRole === 'manager' ? <Edit3 className="h-2.5 w-2.5" /> : <Lock className="h-2.5 w-2.5" />}
                      Price
                    </button>
                    <button
                      onClick={() => handleVoidAttempt(line.lineId)}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold cursor-pointer ${
                        staffRole === 'manager'
                          ? 'bg-red-50 text-red-700 ring-1 ring-red-200'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {staffRole === 'manager' ? <Trash2 className="h-2.5 w-2.5" /> : <Lock className="h-2.5 w-2.5" />}
                      Void
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Sticky Totals & Checkout Button */}
      <div className="border-t border-slate-200 bg-white px-3.5 py-2.5 shadow-[0_-4px_12px_rgba(15,23,42,0.04)]">
        <div className="space-y-1 text-[11px]">
          <div className="flex justify-between text-slate-500">
            <span>{L.subtotal}</span>
            <span className="font-mono-num">Rs. {subtotal.toLocaleString()}</span>
          </div>
          {markdownTotal > 0 && (
            <div className="flex justify-between font-medium text-amber-700">
              <span className="flex items-center gap-1">
                <Tag className="h-3 w-3" /> {L.markdownSaved}
              </span>
              <span className="font-mono-num">− Rs. {markdownTotal.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-500">
            <span>VAT (8%)</span>
            <span className="font-mono-num">Rs. {tax.toLocaleString()}</span>
          </div>
          <div className="flex justify-between border-t border-slate-100 pt-1.5 text-sm font-extrabold text-slate-900">
            <span>{L.total}</span>
            <span className="font-mono-num text-[#C8102E]">Rs. {grandTotal.toLocaleString()}</span>
          </div>
        </div>

        <button
          disabled={posBasket.length === 0}
          onClick={() => setPayModalOpen(true)}
          className="mt-2.5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#C8102E] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#A60D26] disabled:cursor-not-allowed disabled:bg-slate-300 cursor-pointer"
        >
          <Receipt className="h-4 w-4" />
          <span>{L.chargeReceipt}</span>
        </button>
      </div>

      {/* Barcode Scanner Simulation Overlay */}
      {scannerOpen && (
        <div className="absolute inset-0 z-30 flex flex-col bg-slate-950/95 p-4 text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">Camera Barcode Scanner (EAN-13)</span>
            <button onClick={() => setScannerOpen(false)} className="rounded-lg bg-slate-800 p-1.5 cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="relative my-4 flex h-36 items-center justify-center overflow-hidden rounded-2xl border-2 border-emerald-400/70 bg-slate-900">
            <div className="absolute inset-x-4 top-0 h-0.5 bg-red-500 shadow-[0_0_12px_#ef4444] animate-scanline" />
            <div className="text-center">
              <ScanBarcode className="mx-auto h-10 w-10 text-emerald-400/80" />
              <p className="mt-1 text-[11px] text-slate-300">Point rear camera at product barcode</p>
            </div>
          </div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Tap an item to simulate instant camera scan:
          </p>
          <div className="flex-1 space-y-1.5 overflow-y-auto thin-scroll">
            {packagedItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleBarcodeTap(item)}
                className="flex w-full items-center justify-between rounded-xl bg-slate-900 px-3 py-2.5 text-left ring-1 ring-slate-800 hover:bg-slate-800 cursor-pointer"
              >
                <div>
                  <div className="text-xs font-semibold text-white">{item.name}</div>
                  <div className="font-mono-num text-[10px] text-slate-400">{item.barcode}</div>
                </div>
                <span className="font-mono-num text-xs font-bold text-emerald-400">Rs. {item.pricePerUnit}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Manager Price Override Sheet */}
      {editingLine && (
        <div className="absolute inset-0 z-30 flex items-end bg-slate-950/60 p-3">
          <div className="w-full rounded-2xl bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900">Manager Price Override</h4>
              <button onClick={() => setEditingLine(null)} className="text-slate-400 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">{editingLine.name}</p>
            <input
              type="number"
              value={overrideVal}
              onChange={(e) => setOverrideVal(e.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono-num text-sm font-bold"
            />
            <button
              onClick={() => {
                overridePosLinePrice(editingLine.lineId, overrideVal);
                setEditingLine(null);
              }}
              className="mt-3 w-full rounded-xl bg-amber-600 py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              Confirm Override (Rs.)
            </button>
          </div>
        </div>
      )}

      {/* Payment Confirmation Sheet */}
      {payModalOpen && (
        <div className="absolute inset-0 z-30 flex items-end bg-slate-950/65 p-3">
          <div className="w-full rounded-2xl bg-white p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900">Confirm Payment</h3>
              <button onClick={() => setPayModalOpen(false)} className="text-slate-400 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="my-3 rounded-xl bg-slate-50 p-3 text-center">
              <div className="text-[11px] text-slate-500">Total Payable</div>
              <div className="font-mono-num text-2xl font-extrabold text-[#C8102E]">
                Rs. {grandTotal.toLocaleString()}
              </div>
              <div className="mt-1 text-[10px] text-slate-500">
                {isOffline ? 'Will commit atomically to Local SQLite (Offline)' : 'Will commit locally & sync idempotently'}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleCheckout('Cash')}
                className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 bg-emerald-700 py-3 text-xs font-bold text-white cursor-pointer"
              >
                <Banknote className="h-5 w-5" />
                Cash Paid
              </button>
              <button
                onClick={() => handleCheckout('Simulated LankaQR')}
                className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 bg-slate-900 py-3 text-xs font-bold text-white cursor-pointer"
              >
                <QrCode className="h-5 w-5 text-amber-400" />
                Sim. LankaQR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Digital Receipt Modal (<= 2s NFR-1) */}
      {activeReceipt && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-3">
          <div className="max-h-[92%] w-full overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl thin-scroll">
            <div className="text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
              <h3 className="mt-1 font-display text-sm font-extrabold text-slate-900">FOOD CITY • DIGITAL RECEIPT</h3>
              <p className="text-[10px] text-slate-500">Colombo 07 Prototype • {activeReceipt.timestamp}</p>
            </div>

            <div className="my-3 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-2.5 font-mono-num text-[10px]">
              <div className="flex justify-between">
                <span className="text-slate-500">Bill ID:</span>
                <span className="font-bold">{activeReceipt.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Idempotency Key:</span>
                <span className="font-semibold text-slate-700">{activeReceipt.idempotencyKey}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Storage Status:</span>
                <span className={activeReceipt.syncStatus === 'Synced' ? 'font-bold text-emerald-700' : 'font-bold text-amber-700'}>
                  {activeReceipt.syncStatus}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 border-y border-dashed border-slate-300 py-2.5 text-[11px]">
              {activeReceipt.lines.map((l, i) => (
                <div key={i} className="flex justify-between gap-2">
                  <div>
                    <div className="font-semibold text-slate-800">{l.name}</div>
                    <div className="text-[10px] text-slate-500">
                      {l.meta}
                      {l.grade === 'B' && (
                        <span className="ml-1 font-bold text-amber-700">(Grade B −{l.discountPct}% Markdown)</span>
                      )}
                    </div>
                  </div>
                  <div className="font-mono-num font-bold text-slate-900">Rs. {l.finalPrice}</div>
                </div>
              ))}
            </div>

            <div className="mt-2.5 space-y-1 text-[11px]">
              {activeReceipt.markdownTotal > 0 && (
                <div className="flex justify-between font-semibold text-amber-700">
                  <span>Total Grade B Markdown Saved</span>
                  <span className="font-mono-num">− Rs. {activeReceipt.markdownTotal}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500">
                <span>VAT (8%)</span>
                <span className="font-mono-num">Rs. {activeReceipt.tax}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-slate-900">
                <span>PAID ({activeReceipt.paymentMethod})</span>
                <span className="font-mono-num">Rs. {activeReceipt.total}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                onClick={() => showToast('Digital receipt shared / PDF exported (simulated printer)', 'success')}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 py-2.5 text-xs font-bold text-slate-800 cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5" /> Share / Print
              </button>
              <button
                onClick={() => setActiveReceipt(null)}
                className="rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
