import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Truck,
  CreditCard,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { fetchAddresses } from '../../services/accountService';
import {
  createRazorpayOrder,
  createServerOrder,
  reportRazorpayFailure,
  verifyRazorpayPayment,
} from '../../services/orderService';
import { INDIAN_STATES, PAYMENT_METHODS } from '../../config/constants';
import { formatINR } from '../../utils/currency';
import { isValidIndianMobile, isValidPincode, normalizeIndianMobile } from '../../utils/validation';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { settings, serviceablePincodes, checkPincodeServiceability, updateSelectedPincode } =
    useStore();
  const { cartItems, summary, clearCart } = useCart();
  const { showToast } = useToast();

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('new');
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    house_number: '',
    area: '',
    city: '',
    state: 'Maharashtra',
    pincode: '',
    landmark: '',
  });
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function load() {
      if (!user) return;
      try {
        const list = await fetchAddresses(user.id);
        setSavedAddresses(list);
        const def = list.find((a) => a.is_default) || list[0];
        if (def) {
          setSelectedAddressId(def.id);
          setForm({
            full_name: def.full_name,
            phone: def.phone,
            house_number: def.house_number,
            area: def.area,
            city: def.city,
            state: def.state,
            pincode: def.pincode,
            landmark: def.landmark || '',
          });
          updateSelectedPincode(def.pincode);
        }
      } catch {
        // Ignore silently; user can fill address manually
      }
    }
    load();
  }, [user, updateSelectedPincode]);

  const handleSelectSavedAddress = (addr) => {
    setSelectedAddressId(addr.id);
    setForm({
      full_name: addr.full_name,
      phone: addr.phone,
      house_number: addr.house_number,
      area: addr.area,
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      landmark: addr.landmark || '',
    });
    updateSelectedPincode(addr.pincode);
  };

  const pincodeStatus = useMemo(() => {
    if (!form.pincode) return null;
    return checkPincodeServiceability(form.pincode);
  }, [form.pincode, checkPincodeServiceability]);

  const checkoutTotals = useMemo(() => {
    const pinRow = serviceablePincodes.find((p) => p.pincode === form.pincode && p.is_active);
    const baseDelivery =
      pinRow?.delivery_charge_override !== null && pinRow?.delivery_charge_override !== undefined
        ? Number(pinRow.delivery_charge_override)
        : Number(settings.delivery_charge || 0);
    const freeAbove = Number(settings.free_delivery_above || 0);
    const deliveryCharge =
      cartItems.length === 0
        ? 0
        : freeAbove > 0 && summary.subtotal >= freeAbove
        ? 0
        : baseDelivery;
    return {
      deliveryCharge,
      totalAmount: summary.subtotal + deliveryCharge,
      estimatedTime: pinRow?.estimated_time || settings.estimated_delivery_text,
    };
  }, [cartItems.length, form.pincode, serviceablePincodes, settings, summary.subtotal]);

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-extrabold text-brand-950">
          No items in your cart
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          to="/search"
          className="mt-5 inline-block rounded-xl bg-brand-700 px-6 py-3 text-sm font-bold text-white"
        >
          Shop Groceries
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!form.full_name.trim()) return setErrorMsg('Please enter customer name.');
    if (!isValidIndianMobile(form.phone)) {
      return setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
    }
    if (!form.house_number.trim() || !form.area.trim() || !form.city.trim() || !form.state.trim()) {
      return setErrorMsg('Please complete all required delivery address fields.');
    }
    if (!isValidPincode(form.pincode)) {
      return setErrorMsg('Please enter a valid 6-digit Indian pincode.');
    }
    if (!pincodeStatus?.serviceable) {
      return setErrorMsg(
        pincodeStatus?.message ||
          `Home delivery is not available for pincode ${form.pincode}.`
      );
    }
    if (!summary.meetsMinimumOrder) {
      return setErrorMsg(`Minimum order amount is ${formatINR(summary.minOrderAmount)}.`);
    }

    setPlacingOrder(true);
    try {
      // 1. Create order on backend (validates pincode, stock, prices, totals)
      const { order } = await createServerOrder({
        items: cartItems.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          quantity: i.quantity,
        })),
        deliveryAddress: {
          ...form,
          phone: normalizeIndianMobile(form.phone),
        },
        paymentMethod,
        deliveryInstructions,
      });

      // 2A. Cash on Delivery completes immediately
      if (paymentMethod === 'COD') {
        await clearCart();
        showToast(`Order ${order.order_number} placed successfully!`, 'success');
        navigate(`/orders/${order.id}`);
        return;
      }

      // 2B. Online Payment via Razorpay (Test Mode initially)
      const rzpLoaded = await loadRazorpayScript();
      if (!rzpLoaded) {
        await reportRazorpayFailure({
          orderId: order.id,
          reason: 'Could not load Razorpay Checkout SDK',
        });
        throw new Error('Could not load Razorpay Checkout. Check your internet connection.');
      }

      const rzpInit = await createRazorpayOrder(order.id);
      const keyId = rzpInit.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID;

      const options = {
        key: keyId,
        amount: rzpInit.amount,
        currency: 'INR',
        name: 'QUICK SUPERMARKET',
        description: `Order ${order.order_number}`,
        order_id: rzpInit.razorpayOrderId,
        prefill: {
          name: form.full_name,
          email: user?.email || '',
          contact: normalizeIndianMobile(form.phone),
        },
        notes: {
          order_number: order.order_number,
          preferred_method: paymentMethod,
        },
        theme: { color: '#047857' },
        modal: {
          ondismiss: async () => {
            await reportRazorpayFailure({
              orderId: order.id,
              reason: 'Payment modal closed by customer before completion',
            });
            showToast('Payment was cancelled. You can retry from My Orders.', 'error');
            setPlacingOrder(false);
            navigate(`/orders/${order.id}`);
          },
        },
        handler: async (response) => {
          try {
            await verifyRazorpayPayment({
              orderId: order.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            await clearCart();
            showToast(`Payment verified! Order ${order.order_number} confirmed.`, 'success');
            navigate(`/orders/${order.id}`);
          } catch (verifyErr) {
            setErrorMsg(verifyErr.message || 'Payment verification failed on server.');
            showToast(verifyErr.message || 'Payment verification failed.', 'error');
            setPlacingOrder(false);
          }
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', async (resp) => {
        await reportRazorpayFailure({
          orderId: order.id,
          reason: resp?.error?.description || 'Razorpay payment failed',
        });
        setErrorMsg(
          resp?.error?.description ||
            'Payment failed. Your order is saved with failed payment status.'
        );
        setPlacingOrder(false);
      });
      razorpay.open();
    } catch (err) {
      setErrorMsg(err.message || 'Could not complete checkout.');
      setPlacingOrder(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-2xl font-extrabold text-brand-950 sm:text-3xl">
        Checkout — Home Delivery Only
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Verify your local delivery address, pincode, and choose your payment method
      </p>

      {errorMsg && (
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Saved Addresses Selector */}
          {savedAddresses.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
              <h2 className="font-display text-base font-bold text-brand-950">
                Choose Saved Delivery Address
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => handleSelectSavedAddress(addr)}
                    className={`rounded-xl border p-3.5 text-left text-xs transition ${
                      selectedAddressId === addr.id
                        ? 'border-brand-700 bg-brand-50 ring-2 ring-brand-600/20'
                        : 'border-slate-200 hover:border-brand-300'
                    }`}
                  >
                    <p className="font-bold text-brand-950">
                      {addr.label} — {addr.full_name}
                    </p>
                    <p className="mt-1 text-slate-600">
                      {addr.house_number}, {addr.area}, {addr.city} - {addr.pincode}
                    </p>
                    <p className="mt-0.5 text-slate-500">Mobile: {addr.phone}</p>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAddressId('new');
                    setForm({
                      full_name: profile?.full_name || '',
                      phone: profile?.phone || '',
                      house_number: '',
                      area: '',
                      city: '',
                      state: 'Maharashtra',
                      pincode: '',
                      landmark: '',
                    });
                  }}
                  className={`rounded-xl border border-dashed p-3.5 text-left text-xs font-bold ${
                    selectedAddressId === 'new'
                      ? 'border-brand-700 bg-brand-50 text-brand-800'
                      : 'border-slate-300 text-slate-600'
                  }`}
                >
                  + Use a different delivery address
                </button>
              </div>
            </div>
          )}

          {/* Delivery Address Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-brand-950">
              <MapPin className="h-5 w-5 text-brand-700" /> Delivery Details
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Customer Name *</label>
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Mobile Number (10 digits) *
                </label>
                <input
                  type="tel"
                  required
                  maxLength={13}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  House / Flat / Building Number *
                </label>
                <input
                  type="text"
                  required
                  value={form.house_number}
                  onChange={(e) => setForm({ ...form, house_number: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Area / Locality / Street *
                </label>
                <input
                  type="text"
                  required
                  value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">City *</label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">State *</label>
                <select
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Pincode (6 digits) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={form.pincode}
                  onChange={(e) => {
                    const pin = e.target.value.replace(/\D/g, '');
                    setForm({ ...form, pincode: pin });
                    if (pin.length === 6) updateSelectedPincode(pin);
                  }}
                  placeholder="6-digit local pincode"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Landmark</label>
                <input
                  type="text"
                  value={form.landmark}
                  onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                  placeholder="Near temple, school, main gate..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>

            {pincodeStatus && (
              <div
                className={`mt-4 flex items-center gap-2 rounded-xl p-3 text-xs font-semibold ${
                  pincodeStatus.serviceable
                    ? 'bg-fresh-50 text-fresh-700'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {pincodeStatus.serviceable ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                )}
                <span>{pincodeStatus.message}</span>
              </div>
            )}

            <div className="mt-4">
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Delivery Instructions (Optional)
              </label>
              <textarea
                rows={2}
                value={deliveryInstructions}
                onChange={(e) => setDeliveryInstructions(e.target.value)}
                placeholder="Ring doorbell, leave with security guard, call on arrival..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Payment Methods */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-brand-950">
              <CreditCard className="h-5 w-5 text-brand-700" /> Payment Method
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Online payments (UPI, Debit Card, Credit Card) run via Razorpay Checkout (Test Mode
              initially). We never store your card number or CVV.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PAYMENT_METHODS.map((m) => (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                    paymentMethod === m.id
                      ? 'border-brand-700 bg-brand-50/70 ring-2 ring-brand-600/20'
                      : 'border-slate-200 hover:border-brand-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === m.id}
                    onChange={() => setPaymentMethod(m.id)}
                    className="mt-1 text-brand-700"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-brand-950">{m.label}</span>
                      <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold text-brand-700 ring-1 ring-brand-200">
                        {m.badge}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{m.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <h2 className="font-display text-lg font-extrabold text-brand-950">Order Summary</h2>

            <div className="mt-4 max-h-60 space-y-2.5 overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <div key={item.variantId} className="flex justify-between gap-2 text-xs">
                  <div className="text-slate-700">
                    <span className="font-bold">{item.quantity}x</span> {item.product.name}{' '}
                    <span className="text-slate-400">({item.variant.label})</span>
                  </div>
                  <span className="shrink-0 font-bold text-slate-900">
                    {formatINR(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatINR(summary.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charge</span>
                <span>
                  {checkoutTotals.deliveryCharge === 0 ? (
                    <span className="font-bold text-fresh-700">FREE</span>
                  ) : (
                    formatINR(checkoutTotals.deliveryCharge)
                  )}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-extrabold text-brand-950">
                <span>Total Payable</span>
                <span>{formatINR(checkoutTotals.totalAmount)}</span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-xl bg-brand-50 p-3 text-xs text-brand-900">
              <Truck className="h-4 w-4 shrink-0 text-brand-700" />
              <span>Estimated: {checkoutTotals.estimatedTime}</span>
            </div>

            <button
              type="submit"
              disabled={placingOrder || !pincodeStatus?.serviceable || !summary.meetsMinimumOrder}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-fresh-600 py-3.5 text-sm font-bold text-white shadow transition hover:bg-fresh-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              {placingOrder ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Processing...
                </>
              ) : paymentMethod === 'COD' ? (
                'Place Order (Cash on Delivery)'
              ) : (
                `Pay ${formatINR(checkoutTotals.totalAmount)} Securely`
              )}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-fresh-600" />
              100% server-verified prices &amp; Razorpay security
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
