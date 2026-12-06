import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, ShieldAlert, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { StorefrontLayout } from '../../components/StorefrontLayout';
import { Address, PaymentMethod } from '../../types';
import { formatINR } from '../../utils/format';

export function CheckoutPage() {
  const { db, auth, cart, loginDemo, validateCoupon, placeOrder } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const initialCoupon = (location.state as { couponCode?: string } | null)?.couponCode || '';

  const currentCustomer = db.customers.find((c) => c.id === auth?.userId);
  const defaultAddr = currentCustomer?.addresses.find((a) => a.isDefault) || currentCustomer?.addresses[0];

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [fullName, setFullName] = useState(currentCustomer?.fullName || auth?.name || '');
  const [email, setEmail] = useState(currentCustomer?.email || auth?.email || '');
  const [phone, setPhone] = useState(currentCustomer?.phone || '');
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddr?.id || 'new');
  const [line1, setLine1] = useState(defaultAddr?.line1 || '');
  const [line2, setLine2] = useState(defaultAddr?.line2 || '');
  const [city, setCity] = useState(defaultAddr?.city || 'Mumbai');
  const [stateName, setStateName] = useState(defaultAddr?.state || 'Maharashtra');
  const [pincode, setPincode] = useState(defaultAddr?.pincode || '400050');
  const [sameBilling, setSameBilling] = useState(true);
  const [billingLine1, setBillingLine1] = useState('');
  const [billingCity, setBillingCity] = useState('');
  const [billingState, setBillingState] = useState('');
  const [billingPin, setBillingPin] = useState('');
  const [shippingMethod, setShippingMethod] = useState<'Standard' | 'Express'>('Standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [couponCode, setCouponCode] = useState(initialCoupon);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [idempotencyKey] = useState(() => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);

  const detailedItems = useMemo(
    () =>
      cart
        .map((ci) => {
          const product = db.products.find((p) => p.id === ci.productId);
          const variant = product?.variants.find((v) => v.id === ci.variantId);
          if (!product || !variant) return null;
          return { ...ci, product, variant, lineTotal: variant.price * ci.quantity };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [cart, db.products]
  );

  const subtotal = detailedItems.reduce((s, i) => s + i.lineTotal, 0);
  const couponResult = couponCode ? validateCoupon(couponCode, subtotal) : { valid: false, discount: 0, message: '' };
  const discount = couponResult.valid ? couponResult.discount : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shippingCharge =
    shippingMethod === 'Express'
      ? db.business.expressShippingCharge
      : afterDiscount >= db.business.freeShippingThreshold
      ? 0
      : db.business.standardShippingCharge;
  const taxAmount = db.business.gstEnabled ? Math.round((afterDiscount * db.business.gstRatePercent) / 100) : 0;
  const totalAmount = afterDiscount + shippingCharge + taxAmount;

  const handleSelectSavedAddress = (addr: Address) => {
    setSelectedAddressId(addr.id);
    setLine1(addr.line1);
    setLine2(addr.line2 || '');
    setCity(addr.city);
    setStateName(addr.state);
    setPincode(addr.pincode);
    setFullName(addr.fullName);
    setPhone(addr.phone);
  };

  if (cart.length === 0) {
    return (
      <StorefrontLayout>
        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-display text-3xl font-semibold">Your Cart is Empty</h1>
          <p className="text-sm text-[#737373]">Add items to your cart before proceeding to checkout.</p>
          <Link to="/shop" className="inline-flex px-5 py-2.5 rounded-md bg-[#E50012] text-white text-xs font-semibold">
            Explore Catalogue
          </Link>
        </div>
      </StorefrontLayout>
    );
  }

  if (!auth || auth.role !== 'customer') {
    return (
      <StorefrontLayout>
        <div className="max-w-lg mx-auto px-4 py-16">
          <div className="bg-white border border-[#E8E4DC] rounded-lg p-8 text-center space-y-5">
            <ShieldAlert className="w-10 h-10 text-[#C9A34E] mx-auto" />
            <h1 className="font-display text-2xl font-semibold text-[#171717]">
              Customer Sign-In Required for Order Placement
            </h1>
            <p className="text-sm text-[#737373]">
              Guests can browse products and manage carts freely. Please sign in with a customer account before completing checkout.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/login"
                state={{ from: '/checkout' }}
                className="px-5 py-2.5 rounded-md bg-[#E50012] text-white text-xs font-semibold hover:bg-[#C80010]"
              >
                Sign In / Register
              </Link>
              <button
                type="button"
                onClick={() => {
                  const s = loginDemo('customer');
                  setFullName(s.name);
                  setEmail(s.email);
                  setPhone('9800000001');
                }}
                className="px-5 py-2.5 rounded-md border border-[#171717] text-xs font-semibold text-[#171717] hover:bg-[#FAF8F3]"
              >
                One-Click Demo Customer Login
              </button>
            </div>
          </div>
        </div>
      </StorefrontLayout>
    );
  }

  const validateStep1 = () => {
    if (!fullName.trim() || !/^\S+@\S+\.\S+$/.test(email) || !/^[0-9]{10}$/.test(phone.replace(/\D/g, ''))) {
      setCheckoutError('Please enter a valid full name, email address, and 10-digit mobile number.');
      return false;
    }
    setCheckoutError('');
    return true;
  };

  const validateStep2 = () => {
    if (!line1.trim() || !city.trim() || !stateName.trim() || !/^[0-9]{6}$/.test(pincode.trim())) {
      setCheckoutError('Please complete street address, city, state, and 6-digit PIN code.');
      return false;
    }
    setCheckoutError('');
    return true;
  };

  const executePaymentSimulation = (outcome: 'success' | 'failed' | 'cancelled') => {
    const shippingAddress: Address = {
      id: selectedAddressId,
      label: 'Checkout Delivery',
      fullName: fullName.trim(),
      phone: phone.trim(),
      line1: line1.trim(),
      line2: line2.trim() || undefined,
      city: city.trim(),
      state: stateName.trim(),
      pincode: pincode.trim(),
      country: 'India',
      isDefault: false,
    };
    const billingAddress: Address = sameBilling
      ? shippingAddress
      : {
          ...shippingAddress,
          line1: billingLine1.trim() || shippingAddress.line1,
          city: billingCity.trim() || shippingAddress.city,
          state: billingState.trim() || shippingAddress.state,
          pincode: billingPin.trim() || shippingAddress.pincode,
        };

    const res = placeOrder({
      customerName: fullName.trim(),
      customerEmail: email.trim(),
      customerPhone: phone.trim(),
      shippingAddress,
      billingAddress,
      shippingMethod,
      paymentMethod,
      couponCode: couponResult.valid ? couponCode : undefined,
      simulateOutcome: outcome,
      idempotencyKey,
    });

    setPaymentDialogOpen(false);
    if (!res.ok || !res.order) {
      setCheckoutError(res.error || 'Order placement failed.');
      return;
    }
    navigate(`/order-success/${res.order.id}`);
  };

  const stepLabels = ['1. Customer Info', '2. Delivery Address', '3. Shipping', '4. Payment', '5. Review'];

  return (
    <StorefrontLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-wider text-[#A38139] font-semibold">Simulated Retail Checkout</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#171717] mt-1">
            Complete Your Order
          </h1>
          <div className="mt-5 flex flex-wrap gap-2">
            {stepLabels.map((lbl, idx) => {
              const sNum = (idx + 1) as 1 | 2 | 3 | 4 | 5;
              return (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => sNum < step && setStep(sNum)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                    step === sNum
                      ? 'bg-[#171717] text-white border-[#171717]'
                      : sNum < step
                      ? 'bg-white text-[#15803D] border-[#15803D]/40'
                      : 'bg-white text-[#737373] border-[#E8E4DC]'
                  }`}
                >
                  {lbl}
                </button>
              );
            })}
          </div>
        </div>

        {checkoutError && (
          <div className="mb-6 p-4 rounded-md bg-[#DC2626]/5 border border-[#DC2626]/30 text-xs text-[#DC2626] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{checkoutError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white border border-[#E8E4DC] rounded-lg p-6 sm:p-8 space-y-6">
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-semibold">Step 1: Customer Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="sm:col-span-2">
                    <label className="block font-medium text-[#171717] mb-1">Full Name *</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-[#171717] mb-1">Email Address *</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-[#171717] mb-1">10-Digit Mobile Number *</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => validateStep1() && setStep(2)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#E50012] text-white text-xs font-semibold hover:bg-[#C80010]"
                >
                  Continue to Delivery Address <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <h2 className="font-display text-xl font-semibold">Step 2: Delivery & Billing Address</h2>
                {currentCustomer && currentCustomer.addresses.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#737373]">Saved Demo Addresses:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {currentCustomer.addresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => handleSelectSavedAddress(addr)}
                          className={`text-left p-3 rounded-md border text-xs ${
                            selectedAddressId === addr.id
                              ? 'border-[#C9A34E] bg-[#FAF8F3]'
                              : 'border-[#E8E4DC] hover:border-[#C9A34E]'
                          }`}
                        >
                          <p className="font-semibold text-[#171717]">{addr.label}</p>
                          <p className="text-[#737373] mt-0.5">{addr.line1}, {addr.city} - {addr.pincode}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="sm:col-span-2">
                    <label className="block font-medium text-[#171717] mb-1">Address Line 1 *</label>
                    <input
                      type="text"
                      value={line1}
                      onChange={(e) => setLine1(e.target.value)}
                      className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-medium text-[#171717] mb-1">Address Line 2 (Optional)</label>
                    <input
                      type="text"
                      value={line2}
                      onChange={(e) => setLine2(e.target.value)}
                      className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-[#171717] mb-1">City *</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-[#171717] mb-1">State *</label>
                    <input
                      type="text"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-[#171717] mb-1">6-Digit PIN Code *</label>
                    <input
                      type="text"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-[#171717] mb-1">Country</label>
                    <input
                      type="text"
                      value="India"
                      readOnly
                      className="w-full px-3 py-2.5 border border-[#E8E4DC] rounded-md bg-[#FAF8F3] text-[#737373]"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-[#171717]">
                  <input
                    type="checkbox"
                    checked={sameBilling}
                    onChange={(e) => setSameBilling(e.target.checked)}
                    className="accent-[#E50012]"
                  />
                  Billing address same as delivery address
                </label>

                {!sameBilling && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs p-4 rounded-md bg-[#FAF8F3] border border-[#E8E4DC]">
                    <input
                      type="text"
                      placeholder="Billing Street Address"
                      value={billingLine1}
                      onChange={(e) => setBillingLine1(e.target.value)}
                      className="sm:col-span-2 px-3 py-2 border border-[#E8E4DC] rounded-md bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Billing City"
                      value={billingCity}
                      onChange={(e) => setBillingCity(e.target.value)}
                      className="px-3 py-2 border border-[#E8E4DC] rounded-md bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Billing State"
                      value={billingState}
                      onChange={(e) => setBillingState(e.target.value)}
                      className="px-3 py-2 border border-[#E8E4DC] rounded-md bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Billing PIN Code"
                      value={billingPin}
                      onChange={(e) => setBillingPin(e.target.value)}
                      className="px-3 py-2 border border-[#E8E4DC] rounded-md bg-white"
                    />
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2.5 rounded-md border border-[#E8E4DC] text-xs font-semibold"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => validateStep2() && setStep(3)}
                    className="px-5 py-2.5 rounded-md bg-[#E50012] text-white text-xs font-semibold hover:bg-[#C80010]"
                  >
                    Continue to Shipping Method
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-semibold">Step 3: Shipping Method</h2>
                <div className="space-y-3 text-xs">
                  <label
                    className={`flex items-center justify-between p-4 rounded-md border cursor-pointer ${
                      shippingMethod === 'Standard' ? 'border-[#C9A34E] bg-[#FAF8F3]' : 'border-[#E8E4DC]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="ship"
                        checked={shippingMethod === 'Standard'}
                        onChange={() => setShippingMethod('Standard')}
                        className="accent-[#E50012]"
                      />
                      <div>
                        <p className="font-semibold text-[#171717]">Standard Delivery (Demo Estimate: 4–6 Days)</p>
                        <p className="text-[#737373]">
                          Complimentary on orders ₹{db.business.freeShippingThreshold}+
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold tabular-nums">
                      {afterDiscount >= db.business.freeShippingThreshold
                        ? 'Complimentary'
                        : formatINR(db.business.standardShippingCharge)}
                    </span>
                  </label>

                  <label
                    className={`flex items-center justify-between p-4 rounded-md border cursor-pointer ${
                      shippingMethod === 'Express' ? 'border-[#C9A34E] bg-[#FAF8F3]' : 'border-[#E8E4DC]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="ship"
                        checked={shippingMethod === 'Express'}
                        onChange={() => setShippingMethod('Express')}
                        className="accent-[#E50012]"
                      />
                      <div>
                        <p className="font-semibold text-[#171717]">Express Delivery (Demo Estimate: 1–2 Days)</p>
                        <p className="text-[#737373]">Priority dispatch handling</p>
                      </div>
                    </div>
                    <span className="font-semibold tabular-nums">{formatINR(db.business.expressShippingCharge)}</span>
                  </label>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setStep(2)} className="px-4 py-2.5 rounded-md border border-[#E8E4DC] text-xs font-semibold">
                    Back
                  </button>
                  <button type="button" onClick={() => setStep(4)} className="px-5 py-2.5 rounded-md bg-[#E50012] text-white text-xs font-semibold">
                    Continue to Payment
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-semibold">Step 4: Simulated Payment Method</h2>
                <div className="p-3 rounded-md bg-[#FAF8F3] border border-[#E8E4DC] text-xs text-[#737373]">
                  All payment methods below are simulated for demonstration. Do not enter real card numbers, CVV, banking credentials, or UPI PINs.
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {(
                    [
                      { key: 'UPI', label: 'UPI (Simulated)', enabled: db.business.upiEnabled },
                      { key: 'Card', label: 'Credit / Debit Card (Simulated)', enabled: db.business.cardEnabled },
                      { key: 'NetBanking', label: 'Net Banking (Simulated)', enabled: db.business.netBankingEnabled },
                      { key: 'COD', label: 'Cash on Delivery (COD Demo)', enabled: db.business.codEnabled },
                    ] as const
                  )
                    .filter((m) => m.enabled)
                    .map((m) => (
                      <label
                        key={m.key}
                        className={`flex items-center gap-3 p-4 rounded-md border cursor-pointer ${
                          paymentMethod === m.key ? 'border-[#C9A34E] bg-[#FAF8F3]' : 'border-[#E8E4DC]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="pay"
                          checked={paymentMethod === m.key}
                          onChange={() => setPaymentMethod(m.key)}
                          className="accent-[#E50012]"
                        />
                        <span className="font-semibold text-[#171717]">{m.label}</span>
                      </label>
                    ))}
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setStep(3)} className="px-4 py-2.5 rounded-md border border-[#E8E4DC] text-xs font-semibold">
                    Back
                  </button>
                  <button type="button" onClick={() => setStep(5)} className="px-5 py-2.5 rounded-md bg-[#E50012] text-white text-xs font-semibold">
                    Review Order
                  </button>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-5">
                <h2 className="font-display text-xl font-semibold">Step 5: Review & Place Order</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#FAF8F3] p-4 rounded-md border border-[#E8E4DC]">
                  <div>
                    <p className="font-semibold text-[#171717]">Deliver To</p>
                    <p className="text-[#737373] mt-1">
                      {fullName} · {phone}
                      <br />
                      {line1}, {city}, {stateName} — {pincode}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#171717]">Shipping & Payment</p>
                    <p className="text-[#737373] mt-1">
                      Shipping: {shippingMethod}
                      <br />
                      Payment: {paymentMethod} (Simulated)
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-[#E8E4DC] border border-[#E8E4DC] rounded-md text-xs">
                  {detailedItems.map((item) => (
                    <div key={`${item.productId}-${item.variantId}`} className="p-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img src={item.product.image} alt={item.product.name} className="w-12 h-10 object-contain bg-white border border-[#E8E4DC] rounded p-1" />
                        <div>
                          <p className="font-semibold text-[#171717]">{item.product.name}</p>
                          <p className="text-[#737373]">{item.product.code} · {item.variant.label} × {item.quantity}</p>
                        </div>
                      </div>
                      <span className="font-semibold tabular-nums">{formatINR(item.lineTotal)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(4)} className="px-4 py-2.5 rounded-md border border-[#E8E4DC] text-xs font-semibold">
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentDialogOpen(true)}
                    className="flex-1 px-6 py-3 rounded-md bg-[#E50012] hover:bg-[#C80010] text-white text-sm font-semibold"
                  >
                    Place Simulated Order ({formatINR(totalAmount)})
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-4 bg-white border border-[#E8E4DC] rounded-lg p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#171717]">Order Summary</h3>
            <div className="space-y-2 text-xs">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Coupon (e.g. DEMO10)"
                  className="flex-1 px-3 py-2 border border-[#E8E4DC] rounded-md"
                />
              </div>
              {couponResult.message && (
                <p className={couponResult.valid ? 'text-[#15803D]' : 'text-[#DC2626]'}>{couponResult.message}</p>
              )}
            </div>
            <div className="space-y-2 text-xs pt-3 border-t border-[#E8E4DC]">
              <div className="flex justify-between text-[#737373]">
                <span>Subtotal ({detailedItems.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span className="tabular-nums text-[#171717]">{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#15803D]">
                  <span>Coupon Discount</span>
                  <span className="tabular-nums">-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#737373]">
                <span>Shipping ({shippingMethod})</span>
                <span className="tabular-nums text-[#171717]">
                  {shippingCharge === 0 ? 'Complimentary' : formatINR(shippingCharge)}
                </span>
              </div>
              <div className="flex justify-between text-[#737373]">
                <span>Configured Tax</span>
                <span className="tabular-nums text-[#171717]">{formatINR(taxAmount)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#171717] pt-3 border-t border-[#E8E4DC]">
                <span>Payable Total</span>
                <span className="tabular-nums">{formatINR(totalAmount)}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Simulated Payment Dialog */}
      {paymentDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-lg max-w-md w-full border border-[#E8E4DC] p-6 space-y-5 shadow-2xl">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#A38139] font-semibold">
                Simulated Payment Gateway
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#171717] mt-1">
                {paymentMethod} — {formatINR(totalAmount)}
              </h3>
              <p className="text-xs text-[#737373] mt-2">
                Choose a test outcome below to demonstrate how Maahavira Gold handles payment success, gateway failure, or cancellation without touching real credentials.
              </p>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => executePaymentSimulation('success')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold"
              >
                <CheckCircle2 className="w-4 h-4" /> Simulate Payment Success & Create Order
              </button>
              <button
                type="button"
                onClick={() => executePaymentSimulation('failed')}
                className="w-full px-4 py-2.5 rounded-md border border-[#DC2626] text-[#DC2626] hover:bg-[#DC2626]/5 text-xs font-semibold"
              >
                Simulate Payment Failure (No Order Created)
              </button>
              <button
                type="button"
                onClick={() => executePaymentSimulation('cancelled')}
                className="w-full px-4 py-2.5 rounded-md border border-[#E8E4DC] text-[#737373] hover:bg-[#FAF8F3] text-xs font-semibold"
              >
                Cancel Simulated Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </StorefrontLayout>
  );
}
