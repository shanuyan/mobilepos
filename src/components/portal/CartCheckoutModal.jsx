import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  QrCode,
  Banknote,
  CheckCircle2,
  ShoppingBag,
  Truck,
  Store,
  AlertCircle,
} from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';

const FREE_DELIVERY_THRESHOLD = 3000;
const BASE_DELIVERY_FEE = 250;

export function CartCheckoutModal({ open, onClose, onOrderPlaced }) {
  const { portalCart, updatePortalCartQty, placeOnlineOrder, customerProfile } = usePrototype();
  const [step, setStep] = useState('cart'); // 'cart' | 'checkout' | 'lankaqr'
  const [fulfillmentMode, setFulfillmentMode] = useState('delivery'); // 'delivery' | 'pickup'
  const [customerName, setCustomerName] = useState(customerProfile?.name || 'Dinesh Fernando');
  const [phone, setPhone] = useState(customerProfile?.phone || '077-612-4409');
  const [address, setAddress] = useState(customerProfile?.address || '24 Horton Place, Colombo 07');
  const [paymentMethod, setPaymentMethod] = useState('Simulated LankaQR');
  const [formError, setFormError] = useState('');

  if (!open) return null;

  const subtotal = portalCart.reduce((acc, item) => acc + item.unitPrice * item.qty, 0);
  const qualifiesFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee = fulfillmentMode === 'pickup' || qualifiesFreeDelivery ? 0 : BASE_DELIVERY_FEE;
  const grandTotal = subtotal + deliveryFee;
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  const handleConfirmCheckout = () => {
    setFormError('');
    if (!customerName.trim() || !phone.trim()) {
      setFormError('Please enter your name and mobile number.');
      return;
    }
    if (fulfillmentMode === 'delivery' && !address.trim()) {
      setFormError('Please enter a Colombo delivery address, or switch to Free Counter Pickup.');
      return;
    }
    if (paymentMethod === 'Simulated LankaQR') {
      setStep('lankaqr');
      return;
    }
    const order = placeOnlineOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      paymentMethod: 'Cash on Delivery',
      fulfillmentMode,
      deliveryFee,
    });
    if (order) {
      setStep('cart');
      onClose();
      onOrderPlaced(order);
    }
  };

  const handleSimulateQrPaid = () => {
    const order = placeOnlineOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      paymentMethod: 'Simulated LankaQR',
      fulfillmentMode,
      deliveryFee,
    });
    if (order) {
      setStep('cart');
      onClose();
      onOrderPlaced(order);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-[#C8102E]">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-900">
                {step === 'cart'
                  ? `Your Basket (${portalCart.reduce((a, b) => a + b.qty, 0)})`
                  : step === 'checkout'
                    ? 'Delivery & Payment'
                    : 'Simulated LankaQR'}
              </h2>
              <p className="text-[11px] text-slate-500">Food City Online • {customerProfile?.branch || 'Colombo 07'}</p>
            </div>
          </div>
          <button
            onClick={() => {
              setStep('cart');
              setFormError('');
              onClose();
            }}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Delivery Progress Bar (when items in cart) */}
        {step === 'cart' && portalCart.length > 0 && (
          <div className="border-b border-slate-100 bg-slate-50 px-5 py-2.5">
            <div className="flex items-center justify-between text-[11px] font-bold">
              {qualifiesFreeDelivery ? (
                <span className="text-emerald-700">✓ You unlocked FREE Colombo 07 Home Delivery!</span>
              ) : (
                <span className="text-slate-600">
                  Add <strong className="text-[#C8102E]">Rs. {remainingForFree.toLocaleString()}</strong> for FREE delivery
                </span>
              )}
              <span className="font-mono-num text-slate-400">
                {Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100))}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full transition-all ${
                  qualifiesFreeDelivery ? 'bg-emerald-600' : 'bg-[#C8102E]'
                }`}
                style={{ width: `${Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100))}%` }}
              />
            </div>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 thin-scroll">
          {step === 'cart' && (
            <>
              {portalCart.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBag className="mx-auto h-11 w-11 text-slate-300" />
                  <p className="mt-3 text-sm font-extrabold text-slate-800">Your basket is empty</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Add fresh weighed produce, Grade B deals, or 1-click Sri Lankan recipe kits.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {portalCart.map((item) => (
                    <div
                      key={item.cartId}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-extrabold text-slate-900">{item.name}</div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                          <span>{item.weightLabel}</span>
                          {item.grade === 'B' && (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-800">
                              Grade B Deal
                            </span>
                          )}
                          {item.isBundle && (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                              1-Click Bundle
                            </span>
                          )}
                        </div>
                        <div className="mt-1 font-mono-num text-xs font-extrabold text-[#C8102E]">
                          Rs. {(item.unitPrice * item.qty).toLocaleString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => updatePortalCartQty(item.cartId, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 bg-white hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center font-mono-num text-xs font-extrabold">{item.qty}</span>
                        <button
                          onClick={() => updatePortalCartQty(item.cartId, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 bg-white hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <div className="space-y-4">
              {/* Fulfillment Mode Toggle */}
              <div>
                <label className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                  Fulfillment Option
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setFulfillmentMode('delivery')}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs font-extrabold transition cursor-pointer ${
                      fulfillmentMode === 'delivery'
                        ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Truck className="h-4 w-4" />
                    <span>Home Delivery</span>
                    <span className={`text-[10px] font-semibold ${fulfillmentMode === 'delivery' ? 'text-emerald-300' : 'text-slate-400'}`}>
                      {qualifiesFreeDelivery ? 'FREE' : `Rs. ${BASE_DELIVERY_FEE}`}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillmentMode('pickup')}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs font-extrabold transition cursor-pointer ${
                      fulfillmentMode === 'pickup'
                        ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Store className="h-4 w-4" />
                    <span>Counter Pickup</span>
                    <span className={`text-[10px] font-semibold ${fulfillmentMode === 'pickup' ? 'text-emerald-300' : 'text-slate-400'}`}>
                      FREE • 30 min
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Customer Name</label>
                <input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#C8102E]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Contact Phone</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono-num text-sm outline-none focus:border-[#C8102E]"
                />
              </div>
              {fulfillmentMode === 'delivery' ? (
                <div>
                  <label className="text-xs font-bold text-slate-700">Delivery Address</label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#C8102E]"
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                  <div className="font-extrabold">Pickup at Counter #3 — Online Pickup Desk</div>
                  <div className="mt-0.5 text-[11px] text-emerald-700">
                    {customerProfile?.branch || 'Colombo 07 — Cinnamon Gardens'} • Ready in ~30 minutes
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-700">Payment Method</label>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('Simulated LankaQR')}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-extrabold cursor-pointer ${
                      paymentMethod === 'Simulated LankaQR'
                        ? 'border-[#C8102E] bg-red-50 text-[#C8102E] ring-1 ring-[#C8102E]'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <QrCode className="h-5 w-5" />
                    Simulated LankaQR
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('Cash on Delivery')}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-extrabold cursor-pointer ${
                      paymentMethod === 'Cash on Delivery'
                        ? 'border-[#C8102E] bg-red-50 text-[#C8102E] ring-1 ring-[#C8102E]'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <Banknote className="h-5 w-5" />
                    {fulfillmentMode === 'pickup' ? 'Pay at Counter' : 'Cash on Delivery'}
                  </button>
                </div>
              </div>

              {formError && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}
            </div>
          )}

          {step === 'lankaqr' && (
            <div className="space-y-4 text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-extrabold text-amber-900">
                Simulated CBSL LankaQR Payment
              </div>
              <div className="mx-auto w-60 rounded-2xl border-2 border-slate-900 bg-white p-4 shadow-md">
                <div className="mb-2 flex items-center justify-between text-[11px] font-extrabold">
                  <span className="text-[#C8102E]">LANKAQR</span>
                  <span className="text-slate-500">FOOD CITY CMB07</span>
                </div>
                <svg viewBox="0 0 120 120" className="mx-auto h-40 w-40">
                  <rect width="120" height="120" fill="#fff" />
                  <rect x="6" y="6" width="30" height="30" fill="none" stroke="#0f172a" strokeWidth="5" />
                  <rect x="14" y="14" width="14" height="14" fill="#0f172a" />
                  <rect x="84" y="6" width="30" height="30" fill="none" stroke="#0f172a" strokeWidth="5" />
                  <rect x="92" y="14" width="14" height="14" fill="#0f172a" />
                  <rect x="6" y="84" width="30" height="30" fill="none" stroke="#0f172a" strokeWidth="5" />
                  <rect x="14" y="92" width="14" height="14" fill="#0f172a" />
                  {[
                    [44, 10], [56, 10], [68, 10], [44, 22], [68, 22], [50, 34], [62, 34],
                    [10, 48], [22, 48], [44, 48], [56, 48], [76, 48], [94, 48], [106, 48],
                    [16, 60], [34, 60], [50, 60], [66, 60], [84, 60], [100, 60],
                    [10, 72], [28, 72], [44, 72], [62, 72], [78, 72], [96, 72],
                    [46, 86], [58, 86], [74, 86], [90, 86], [104, 86],
                    [46, 100], [64, 100], [80, 100], [98, 100],
                  ].map(([x, y], i) => (
                    <rect key={i} x={x} y={y} width="8" height="8" rx="1" fill="#0f172a" />
                  ))}
                  <rect x="47" y="47" width="26" height="26" rx="5" fill="#C8102E" />
                  <text x="60" y="64" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">FC</text>
                </svg>
                <div className="mt-2 font-mono-num text-base font-extrabold text-slate-900">
                  Rs. {grandTotal.toLocaleString()}
                </div>
              </div>
              <p className="text-xs text-slate-500">
                Scan with any Sri Lankan banking app or tap below to simulate an instant LankaQR confirmation.
              </p>
              <button
                onClick={handleSimulateQrPaid}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-800 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Confirm LankaQR Payment (Rs. {grandTotal.toLocaleString()})
              </button>
              <button
                onClick={() => setStep('checkout')}
                className="w-full py-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                ← Change Payment Method
              </button>
            </div>
          )}
        </div>

        {/* Footer Totals & Action Buttons */}
        {step !== 'lankaqr' && (
          <div className="border-t border-slate-200 bg-slate-50 p-5 space-y-3">
            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Items Subtotal</span>
                <span className="font-mono-num font-bold text-slate-800">Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>{fulfillmentMode === 'pickup' ? 'Counter Pickup' : 'Delivery Fee'}</span>
                <span className={`font-mono-num font-bold ${deliveryFee === 0 ? 'text-emerald-700' : 'text-slate-800'}`}>
                  {deliveryFee === 0 ? 'FREE' : `Rs. ${deliveryFee}`}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-2">
                <span className="text-xs font-extrabold uppercase text-slate-700">Total Payable</span>
                <span className="font-mono-num text-lg font-extrabold text-slate-900">
                  Rs. {grandTotal.toLocaleString()}
                </span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                disabled={portalCart.length === 0}
                onClick={() => setStep('checkout')}
                className="w-full rounded-xl bg-[#C8102E] py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#A60D26] disabled:cursor-not-allowed disabled:bg-slate-300 cursor-pointer"
              >
                Proceed to Checkout →
              </button>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setStep('cart')}
                  className="rounded-xl border border-slate-300 bg-white py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Back
                </button>
                <button
                  onClick={handleConfirmCheckout}
                  className="col-span-2 rounded-xl bg-[#C8102E] py-3 text-sm font-extrabold text-white shadow-sm hover:bg-[#A60D26] cursor-pointer"
                >
                  {paymentMethod === 'Simulated LankaQR' ? 'Pay via LankaQR →' : 'Place Order →'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
