import React, { useEffect, useState } from 'react';
import {
  Minus,
  Plus,
  Trash2,
  CheckCircle2,
  ArrowRight,
  Gift,
  ShieldCheck,
  Smartphone,
  CreditCard,
  Landmark,
  Banknote,
  AlertCircle,
  Tag,
  MapPin,
  Truck,
  Edit3,
  Star,
  Loader2,
} from 'lucide-react';
import { apiRequest, formatINR } from '../services/api';
import { resolveAssetUrl } from '../utils/assetUrl';
import { useStore } from '../context/StoreContext';
import { BackButton } from '../components/common/BackButton';
import type { Address, Coupon, DeliveryServiceability, FreebieRule, Order } from '../types';

type CheckoutPaymentMethod =
  | 'COD'
  | 'UPI'
  | 'GOOGLE_PAY'
  | 'PHONEPE'
  | 'PAYTM'
  | 'CREDIT_CARD'
  | 'DEBIT_CARD'
  | 'NET_BANKING';

const PAYMENT_METHOD_META: Array<{
  id: CheckoutPaymentMethod;
  group: 'cod' | 'upi' | 'card';
  label: string;
  subtitle: string;
}> = [
  { id: 'COD', group: 'cod', label: 'Cash on Delivery (COD)', subtitle: 'Pay when your order arrives at your doorstep' },
  { id: 'UPI', group: 'upi', label: 'UPI', subtitle: 'Pay via any BHIM / UPI app' },
  { id: 'GOOGLE_PAY', group: 'upi', label: 'Google Pay', subtitle: 'Fast checkout via GPay gateway redirect' },
  { id: 'PHONEPE', group: 'upi', label: 'PhonePe', subtitle: 'Secure checkout via PhonePe UPI' },
  { id: 'PAYTM', group: 'upi', label: 'Paytm', subtitle: 'Paytm UPI or Paytm Wallet gateway' },
  { id: 'CREDIT_CARD', group: 'card', label: 'Credit Card', subtitle: 'Visa, Mastercard, RuPay & Amex via gateway' },
  { id: 'DEBIT_CARD', group: 'card', label: 'Debit Card', subtitle: 'All major bank debit cards via gateway' },
  { id: 'NET_BANKING', group: 'card', label: 'Net Banking', subtitle: 'HDFC, ICICI, SBI, Axis & 50+ Indian banks' },
];

const getPaymentLabel = (method?: string) =>
  PAYMENT_METHOD_META.find((m) => m.id === method)?.label ||
  (method === 'RAZORPAY_SANDBOX' ? 'Online Gateway' : method === 'UPI_SANDBOX' ? 'UPI' : method || 'Cash on Delivery');

interface FreebieResponse {
  rules: FreebieRule[];
  cartSubtotal: number;
  selectedFreebieId: number | null;
  nextUnlock: FreebieRule | null;
}

export const CartCheckoutPage: React.FC = () => {
  const {
    route,
    user,
    setSession,
    cart,
    updateCartItem,
    removeCartItem,
    applyCoupon,
    refreshCart,
    navigate,
    notify,
    activeLocation,
    openLocationModal,
    checkPinAvailability,
    savedAddresses,
    saveAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    selectDeliveryLocation,
  } = useStore();
  const [couponInput, setCouponInput] = useState(cart.couponCode || '');
  const initialCheckout = route.page === 'cart' && Boolean(route.checkout) && cart.items.length > 0;
  const [step, setStep] = useState<'bag' | 'checkout' | 'sandbox' | 'confirmed'>(initialCheckout ? 'checkout' : 'bag');

  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [selectedAddressId, setSelectedAddressId] = useState<number | 'new'>('new');
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);
  const [saveNewAddressFlag, setSaveNewAddressFlag] = useState(true);
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    recipientName: user?.fullName || '',
    phone: user?.phone || '',
    line1: '',
    line2: '',
    area: activeLocation?.area || '',
    city: activeLocation?.city || '',
    state: activeLocation?.state || '',
    postalCode: activeLocation?.postalCode || '',
    country: activeLocation?.country || 'India',
  });
  const [checkoutServiceability, setCheckoutServiceability] = useState<DeliveryServiceability | null>(null);
  const [checkingCheckoutPin, setCheckingCheckoutPin] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>('COD');
  const [placing, setPlacing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [sandboxRef, setSandboxRef] = useState('');
  const [gatewayConfigured, setGatewayConfigured] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([]);
  const [showCouponPicker, setShowCouponPicker] = useState(false);
  const [freebieInfo, setFreebieInfo] = useState<FreebieResponse | null>(null);

  useEffect(() => {
    if (route.page === 'cart' && route.checkout && cart.items.length > 0 && step === 'bag') {
      setStep('checkout');
    }
  }, [route, cart.items.length, step]);

  useEffect(() => {
    setCouponInput(cart.couponCode || '');
  }, [cart.couponCode]);

  useEffect(() => {
    apiRequest<{ coupons: Coupon[] }>('/offers')
      .then((res) => setAvailableCoupons(res.coupons || []))
      .catch(() => {});
  }, []);

  // Sync recipient defaults & saved addresses selection
  useEffect(() => {
    if (!user) return;
    setNewAddress((prev) => ({
      ...prev,
      recipientName: prev.recipientName || user.fullName || '',
      phone: prev.phone || user.phone || '',
    }));
    if (savedAddresses.length > 0) {
      setSelectedAddressId((curr) => {
        if (curr !== 'new' && savedAddresses.some((a) => a.id === curr)) return curr;
        if (activeLocation?.addressId && savedAddresses.some((a) => a.id === activeLocation.addressId)) {
          return activeLocation.addressId;
        }
        return (savedAddresses.find((a) => a.isDefault) || savedAddresses[0]).id;
      });
    } else {
      setSelectedAddressId('new');
    }
  }, [user, savedAddresses, activeLocation?.addressId]);

  // Sync activeLocation fields into newAddress form when user picks a location in LocationModal
  useEffect(() => {
    if (!activeLocation || editingAddressId !== null) return;
    setNewAddress((prev) => ({
      ...prev,
      area: activeLocation.area || prev.area,
      city: activeLocation.city || prev.city,
      state: activeLocation.state || prev.state,
      postalCode: activeLocation.postalCode || prev.postalCode,
      country: activeLocation.country || prev.country,
    }));
  }, [activeLocation, editingAddressId]);

  // Check delivery availability live whenever selected address or PIN changes
  const selectedSavedAddr = savedAddresses.find((a) => a.id === selectedAddressId);
  const activeCheckoutPin =
    selectedAddressId === 'new' ? newAddress.postalCode.trim() : selectedSavedAddr?.postalCode?.trim() || '';
  const activeCheckoutCountry =
    selectedAddressId === 'new' ? newAddress.country.trim() : selectedSavedAddr?.country?.trim() || 'India';

  useEffect(() => {
    if (step !== 'checkout' && step !== 'bag') return;
    const pinToCheck =
      step === 'bag' ? activeLocation?.postalCode?.trim() || '' : activeCheckoutPin;
    const countryToCheck =
      step === 'bag' ? activeLocation?.country?.trim() || 'India' : activeCheckoutCountry;

    if (!pinToCheck || pinToCheck.length < 5) {
      setCheckoutServiceability(null);
      setCheckingCheckoutPin(false);
      return;
    }

    let cancelled = false;
    setCheckingCheckoutPin(true);
    const timer = window.setTimeout(() => {
      checkPinAvailability(pinToCheck, countryToCheck)
        .then((svc) => {
          if (!cancelled) setCheckoutServiceability(svc);
        })
        .finally(() => {
          if (!cancelled) setCheckingCheckoutPin(false);
        });
    }, 260);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [step, activeCheckoutPin, activeCheckoutCountry, activeLocation?.postalCode, activeLocation?.country, checkPinAvailability]);

  useEffect(() => {
    if (!user) {
      setFreebieInfo(null);
      return;
    }
    apiRequest<FreebieResponse>('/freebies')
      .then(setFreebieInfo)
      .catch(() => {});
  }, [user, cart.subtotal, cart.totalQuantity]);

  const handleSelectFreebie = async (ruleId: number) => {
    try {
      const res = await apiRequest<{ selectedFreebieId: number; title: string }>('/freebies/select', {
        method: 'POST',
        body: JSON.stringify({ ruleId }),
      });
      setFreebieInfo((prev) => (prev ? { ...prev, selectedFreebieId: res.selectedFreebieId } : prev));
      notify(`Selected gift: ${res.title}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to select gift.', 'error');
    }
  };

  const handleCheckoutAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    try {
      if (authTab === 'login') {
        const res = await apiRequest<{ token: string; user: import('../types').User }>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email: authEmail, password: authPassword }),
        });
        await setSession(res.token, res.user);
        notify(`Welcome back, ${res.user.fullName.split(' ')[0]}. Your bag is ready for checkout.`);
      } else {
        const res = await apiRequest<{ token: string; user: import('../types').User }>('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ fullName: authName, email: authEmail, phone: authPhone, password: authPassword }),
        });
        await setSession(res.token, res.user);
        notify('Account created! Your bag is synced and ready.');
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Authentication failed.', 'error');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSaveEditedAddress = async () => {
    if (!editingAddressId) return;
    const updated = await updateAddress(editingAddressId, newAddress);
    if (updated) {
      notify('Delivery address updated.');
      setEditingAddressId(null);
      setSelectedAddressId(updated.id);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checkoutServiceability && !checkoutServiceability.serviceable) {
      notify(checkoutServiceability.message, 'error');
      return;
    }
    setPlacing(true);
    try {
      let chosenAddressId: number | undefined = selectedAddressId === 'new' ? undefined : selectedAddressId;

      // Save newly entered address if requested by user
      if (selectedAddressId === 'new' && saveNewAddressFlag) {
        const created = await saveAddress({
          ...newAddress,
          isDefault: savedAddresses.length === 0,
        });
        if (created) {
          chosenAddressId = created.id;
        }
      }

      const payload = chosenAddressId
        ? { addressId: chosenAddressId, paymentMethod }
        : { shippingAddress: newAddress, paymentMethod };

      const res = await apiRequest<{
        order: Order;
        payment: { providerOrderId: string; sandboxMode: boolean; gatewayConfigured?: boolean };
      }>('/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setPlacedOrder(res.order);
      setSandboxRef(res.payment.providerOrderId);
      setGatewayConfigured(Boolean(res.payment.gatewayConfigured));
      await refreshCart();
      if (paymentMethod === 'COD') {
        setStep('confirmed');
        notify(`Order ${res.order.orderNumber} confirmed with Cash on Delivery.`);
      } else {
        setStep('sandbox');
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to place order.', 'error');
    } finally {
      setPlacing(false);
    }
  };

  const handleSandboxDecision = async (action: 'APPROVE_SANDBOX' | 'FAIL') => {
    if (!placedOrder) return;
    setPlacing(true);
    try {
      const res = await apiRequest<{ order: Order; message: string }>(`/orders/${placedOrder.id}/verify-sandbox-payment`, {
        method: 'POST',
        body: JSON.stringify({ action }),
      });
      setPlacedOrder(res.order);
      setStep('confirmed');
      notify(res.message, action === 'FAIL' ? 'error' : 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Verification error.', 'error');
    } finally {
      setPlacing(false);
    }
  };

  if (step === 'sandbox' && placedOrder) {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-14">
        <div className="bg-white border border-[#E8E1DC] rounded-2xl p-8 space-y-5">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#6B243B] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#6B243B]">
                {gatewayConfigured ? 'Awaiting Payment Gateway Confirmation' : 'Payment Gateway Not Connected'}
              </p>
              <h1 className="font-serif text-3xl font-semibold text-[#231C1E]">
                {getPaymentLabel(placedOrder.paymentMethod)}
              </h1>
            </div>
          </div>

          <p className="text-sm text-[#5C5053] leading-relaxed">
            Your order <span className="font-mono text-[#231C1E]">{placedOrder.orderNumber}</span> has been created with payment status{' '}
            <span className="font-semibold text-[#231C1E]">PENDING</span>. Because live payment gateway credentials are not connected in this preview environment,{' '}
            <strong>no real transaction has been processed or confirmed</strong>, and card numbers or UPI PINs are never collected here.
          </p>

          <div className="bg-[#F4F0ED] border border-[#E8E1DC] rounded-xl p-4 space-y-2 text-sm tabular-nums">
            <div className="flex items-center justify-between">
              <span className="text-[#5C5053]">Payment Method</span>
              <span className="font-medium text-[#231C1E]">{getPaymentLabel(placedOrder.paymentMethod)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#5C5053]">Gateway Order Reference</span>
              <span className="font-mono text-xs text-[#231C1E]">{sandboxRef}</span>
            </div>
            <div className="flex items-center justify-between border-t border-[#E8E1DC] pt-2">
              <span className="font-medium text-[#231C1E]">Amount Due</span>
              <span className="font-semibold text-[#231C1E]">{formatINR(placedOrder.totalAmount)}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              disabled={placing}
              onClick={() => navigate({ page: 'profile', tab: 'orders' })}
              className="flex-1 py-3 rounded-lg bg-[#231C1E] text-white text-xs font-medium hover:bg-[#6B243B] transition-colors"
            >
              Keep as Pending Payment
            </button>
            <button
              type="button"
              disabled={placing}
              onClick={() => handleSandboxDecision('FAIL')}
              className="flex-1 py-3 rounded-lg border border-[#E8E1DC] text-[#8B2E3C] text-xs font-medium hover:border-[#8B2E3C] transition-colors"
            >
              Mark Payment Failed &amp; Cancel
            </button>
          </div>
          <p className="text-[11px] text-[#8A7D80]">
            To accept live UPI, GPay, PhonePe, Paytm, Card, and Net Banking transactions, connect your Razorpay/gateway keys (`RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`) in the server environment.
          </p>
        </div>
      </div>
    );
  }

  if (step === 'confirmed' && placedOrder) {
    const failed = placedOrder.orderStatus === 'CANCELLED' || placedOrder.paymentStatus === 'FAILED';
    return (
      <div className="max-w-[640px] mx-auto px-4 py-14">
        <div className="bg-white border border-[#E8E1DC] rounded-2xl p-8 space-y-5 text-center">
          {failed ? (
            <AlertCircle className="w-10 h-10 mx-auto text-[#8B2E3C]" strokeWidth={1.5} />
          ) : (
            <CheckCircle2 className="w-10 h-10 mx-auto text-[#2C6B4E]" strokeWidth={1.5} />
          )}
          <h1 className="font-serif text-3xl font-semibold text-[#231C1E]">
            {failed ? `Payment Failed — Order ${placedOrder.orderNumber} Cancelled` : `Order ${placedOrder.orderNumber} Confirmed`}
          </h1>
          <p className="text-sm text-[#5C5053]">
            Status: <span className="font-medium text-[#231C1E]">{placedOrder.orderStatus}</span>
            {' · '}Payment Method: <span className="font-medium text-[#231C1E]">{getPaymentLabel(placedOrder.paymentMethod)}</span>
            {' · '}Payment: <span className="font-medium text-[#231C1E]">{placedOrder.paymentStatus}</span>
          </p>
          <div className="border-t border-[#E8E1DC] pt-4 text-left space-y-2 text-sm tabular-nums">
            <div className="flex justify-between"><span className="text-[#5C5053]">Subtotal</span><span>{formatINR(placedOrder.subtotal)}</span></div>
            {placedOrder.couponDiscount > 0 && (
              <div className="flex justify-between text-[#6B243B]">
                <span>Coupon Discount ({placedOrder.couponCode})</span>
                <span>-{formatINR(placedOrder.couponDiscount)}</span>
              </div>
            )}
            {placedOrder.membershipDiscount > 0 && (
              <div className="flex justify-between text-[#6B243B]">
                <span>Membership Discount</span>
                <span>-{formatINR(placedOrder.membershipDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#5C5053]">
                GST {placedOrder.isFirstThreeOrders ? '(Waived — First 3 orders)' : `(${placedOrder.gstRate ?? 18}%)`}
              </span>
              <span>{!placedOrder.gstAmount ? '₹0' : formatINR(placedOrder.gstAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C5053]">Delivery</span>
              <span>{placedOrder.deliveryCharge === 0 ? 'Free' : formatINR(placedOrder.deliveryCharge)}</span>
            </div>
            <div className="flex justify-between border-t border-[#E8E1DC] pt-2">
              <span className="font-semibold text-[#231C1E]">{placedOrder.paymentMethod === 'COD' ? 'Payable on Delivery' : 'Total Amount'}</span>
              <span className="font-semibold text-[#231C1E]">{formatINR(placedOrder.totalAmount)}</span>
            </div>
            {placedOrder.freeGiftNote && <p className="text-xs text-[#6B243B] pt-1">{placedOrder.freeGiftNote}</p>}
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate({ page: 'profile', tab: 'orders' })}
              className="px-5 py-2.5 bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D]"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'catalog', category: 'all' })}
              className="px-5 py-2.5 border border-[#E8E1DC] text-xs font-medium text-[#231C1E]"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <BackButton label="Back" currentPageLabel={step === 'bag' ? 'Shopping Bag' : 'Checkout'} />
      <div className="pb-6 border-b border-[#E8E1DC] flex items-center justify-between gap-4">
        <h1 className="font-serif text-4xl font-semibold text-[#231C1E]">
          {step === 'bag' ? 'Shopping Bag' : 'Checkout'}
        </h1>
        {step === 'checkout' && (
          <button type="button" onClick={() => setStep('bag')} className="text-xs text-[#6B243B] hover:underline">
            Back to Bag
          </button>
        )}
      </div>

      {cart.items.length === 0 ? (
        <div className="py-20 text-center bg-white border border-[#E8E1DC] space-y-4">
          <p className="font-serif text-2xl text-[#231C1E]">Your bag is currently empty</p>
          <p className="text-sm text-[#5C5053]">Explore our curated skincare, velvet makeup, and fragrance essentials.</p>
          <button
            type="button"
            onClick={() => navigate({ page: 'catalog', category: 'all' })}
            className="px-6 py-3 bg-[#6B243B] text-white text-sm font-medium hover:bg-[#541B2D]"
          >
            Browse Collection
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Side */}
          <div className="lg:col-span-7 space-y-4">
            {step === 'bag' ? (
              cart.items.map((item) => (
                <div key={item.id} className="bg-white border border-[#E8E1DC] p-4 sm:p-5 flex gap-4 sm:gap-5">
                  <img
                    src={resolveAssetUrl(item.variantImageUrl || item.product.images[0])}
                    alt={`${item.product.name} - ${item.variantLabel}`}
                    referrerPolicy="no-referrer"
                    onClick={() => navigate({ page: 'product', id: item.product.slug })}
                    className="w-24 h-24 sm:w-28 sm:h-24 object-contain bg-[#FAF8F6] cursor-pointer shrink-0 border border-[#E8E1DC]/60"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-[#5C5053]">{item.product.brandName}</p>
                        <button
                          type="button"
                          onClick={() => navigate({ page: 'product', id: item.product.slug })}
                          className="font-serif text-lg font-semibold text-[#231C1E] hover:text-[#6B243B] text-left truncate block w-full"
                        >
                          {item.product.name}
                        </button>
                        <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-[#5C5053]">
                          {item.variantShadeHex && (
                            <span
                              className="w-3 h-3 rounded-full border border-[#231C1E]/20 shrink-0"
                              style={{ backgroundColor: item.variantShadeHex }}
                            />
                          )}
                          <span className="font-medium text-[#231C1E]">{item.variantLabel}</span>
                          {item.variantSku && (
                            <span className="font-mono text-[10px] text-[#8A7D80]">SKU: {item.variantSku}</span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCartItem(item.id)}
                        aria-label="Remove item"
                        className="p-1 text-[#8A7D80] hover:text-[#6B243B]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {item.product.productVariants && item.product.productVariants.length > 0 ? (
                          <select
                            value={item.variantId || ''}
                            onChange={(e) => {
                              const next = item.product.productVariants?.find((v) => v.id === e.target.value);
                              if (next) updateCartItem(item.id, item.quantity, next.label, next.id);
                            }}
                            className="px-2 py-1 text-xs border border-[#E8E1DC] bg-[#FCFBF9] max-w-[200px]"
                          >
                            {item.product.productVariants
                              .filter((v) => v.availability !== 'DISCONTINUED')
                              .map((v) => (
                                <option key={v.id} value={v.id} disabled={v.availability === 'OUT_OF_STOCK' || v.stockQuantity <= 0}>
                                  {v.label}{v.stockQuantity <= 0 ? ' (Out of stock)' : ''}
                                </option>
                              ))}
                          </select>
                        ) : (
                          <select
                            value={item.variantLabel}
                            onChange={(e) => updateCartItem(item.id, item.quantity, e.target.value)}
                            className="px-2 py-1 text-xs border border-[#E8E1DC] bg-[#FCFBF9]"
                          >
                            {item.product.variants.map((v) => (
                              <option key={v} value={v}>{v}</option>
                            ))}
                          </select>
                        )}
                        <div className="inline-flex items-center border border-[#E8E1DC]">
                          <button type="button" onClick={() => updateCartItem(item.id, item.quantity - 1)} className="px-2 py-1 hover:bg-[#F4F0ED]" aria-label="Decrease quantity"><Minus className="w-3 h-3" /></button>
                          <span className="px-3 text-xs font-medium tabular-nums">{item.quantity}</span>
                          <button type="button" onClick={() => updateCartItem(item.id, item.quantity + 1)} className="px-2 py-1 hover:bg-[#F4F0ED]" aria-label="Increase quantity"><Plus className="w-3 h-3" /></button>
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        <span className="text-sm font-semibold text-[#231C1E] block">{formatINR(item.lineTotal)}</span>
                        {item.quantity > 1 && item.unitPrice ? (
                          <span className="text-[11px] text-[#5C5053]">{formatINR(item.unitPrice)} each</span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : !user ? (
              <div className="bg-white border border-[#E8E1DC] rounded-2xl p-6 sm:p-7 space-y-5">
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B78478]">
                    Step 1 of 2 · Express Checkout Access
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#231C1E]">
                    Sign in or create an account to place your order
                  </h2>
                  <p className="text-xs text-[#5C5053]">
                    Your shopping bag and wishlist stay automatically saved and will link to your account immediately.
                  </p>
                </div>

                <div className="inline-flex rounded-full border border-[#E8E1DC] bg-[#FAF8F6] p-1 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => setAuthTab('login')}
                    className={`px-4 py-1.5 rounded-full transition-colors ${
                      authTab === 'login' ? 'bg-[#6B243B] text-white' : 'text-[#5C5053] hover:text-[#231C1E]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthTab('register')}
                    className={`px-4 py-1.5 rounded-full transition-colors ${
                      authTab === 'register' ? 'bg-[#6B243B] text-white' : 'text-[#5C5053] hover:text-[#231C1E]'
                    }`}
                  >
                    New Customer
                  </button>
                </div>

                <form onSubmit={handleCheckoutAuth} className="space-y-3.5 max-w-md">
                  {authTab === 'register' && (
                    <>
                      <input
                        type="text"
                        required
                        placeholder="Full name"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-[#E8E1DC] rounded-lg text-sm focus:border-[#6B243B] focus:outline-none"
                      />
                      <input
                        type="tel"
                        placeholder="Phone number (optional)"
                        value={authPhone}
                        onChange={(e) => setAuthPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-[#E8E1DC] rounded-lg text-sm focus:border-[#6B243B] focus:outline-none"
                      />
                    </>
                  )}
                  <input
                    type="email"
                    required
                    placeholder="Email address"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E8E1DC] rounded-lg text-sm focus:border-[#6B243B] focus:outline-none"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Password (min 6 characters)"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E8E1DC] rounded-lg text-sm focus:border-[#6B243B] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full py-3 rounded-lg bg-[#6B243B] text-white text-sm font-medium hover:bg-[#541B2D] disabled:bg-[#D4C9C2] transition-colors"
                  >
                    {authSubmitting
                      ? 'Syncing Your Bag...'
                      : authTab === 'login'
                        ? 'Sign In & Continue to Delivery'
                        : 'Create Account & Continue to Delivery'}
                  </button>
                </form>
              </div>
            ) : (
              <form id="checkout-form" onSubmit={handlePlaceOrder} className="bg-white border border-[#E8E1DC] p-6 space-y-6">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Delivery Address</h2>
                    <button
                      type="button"
                      onClick={openLocationModal}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#C8A97E] bg-[#FDF5F7]/70 text-xs font-medium text-[#6B243B] hover:border-[#6B243B]"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Use Current Location / Search</span>
                    </button>
                  </div>

                  {savedAddresses.length > 0 && (
                    <div className="space-y-2">
                      {savedAddresses.map((addr) => (
                        <div
                          key={addr.id}
                          className={`flex items-start justify-between gap-3 p-3.5 rounded-xl border transition-colors ${
                            selectedAddressId === addr.id
                              ? 'border-[#6B243B] bg-[#FDF5F7]/60'
                              : 'border-[#E8E1DC] hover:border-[#C8A97E]'
                          }`}
                        >
                          <label className="flex items-start gap-3 flex-1 min-w-0 cursor-pointer">
                            <input
                              type="radio"
                              name="address"
                              checked={selectedAddressId === addr.id}
                              onChange={() => {
                                setEditingAddressId(null);
                                setSelectedAddressId(addr.id);
                                selectDeliveryLocation({
                                  label: addr.label,
                                  area: addr.area || addr.line2 || '',
                                  city: addr.city,
                                  state: addr.state,
                                  postalCode: addr.postalCode,
                                  country: addr.country || 'India',
                                  addressId: addr.id,
                                  source: 'saved_address',
                                });
                              }}
                              className="mt-1 accent-[#6B243B]"
                            />
                            <div className="text-xs text-[#5C5053] space-y-0.5 min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-semibold text-[#231C1E]">
                                  {addr.label} — {addr.recipientName} ({addr.phone})
                                </span>
                                {addr.isDefault && (
                                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#6B243B] text-white text-[10px]">
                                    <Star className="w-2.5 h-2.5" fill="currentColor" />
                                    Default
                                  </span>
                                )}
                              </div>
                              <p>
                                {[addr.line1, addr.area || addr.line2, addr.city, addr.state].filter(Boolean).join(', ')} -{' '}
                                <span className="font-mono font-medium text-[#231C1E]">{addr.postalCode}</span>
                              </p>
                            </div>
                          </label>
                          <div className="flex items-center gap-1 shrink-0">
                            {!addr.isDefault && (
                              <button
                                type="button"
                                onClick={() => setDefaultAddress(addr.id)}
                                className="px-2 py-1 text-[11px] rounded-full border border-[#E8E1DC] text-[#5C5053] hover:border-[#6B243B] hover:text-[#6B243B]"
                              >
                                Default
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingAddressId(addr.id);
                                setSelectedAddressId('new');
                                setNewAddress({
                                  label: addr.label,
                                  recipientName: addr.recipientName,
                                  phone: addr.phone,
                                  line1: addr.line1,
                                  line2: addr.line2 || '',
                                  area: addr.area || '',
                                  city: addr.city,
                                  state: addr.state,
                                  postalCode: addr.postalCode,
                                  country: addr.country || 'India',
                                });
                              }}
                              aria-label="Edit address"
                              className="p-1.5 text-[#5C5053] hover:text-[#6B243B]"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteAddress(addr.id)}
                              aria-label="Delete address"
                              className="p-1.5 text-[#8A7D80] hover:text-[#8B2E3C]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                      <label className="flex items-center gap-2 text-xs text-[#6B243B] cursor-pointer pt-1">
                        <input
                          type="radio"
                          name="address"
                          checked={selectedAddressId === 'new'}
                          onChange={() => {
                            setEditingAddressId(null);
                            setSelectedAddressId('new');
                          }}
                          className="accent-[#6B243B]"
                        />
                        <span>Deliver to a new address</span>
                      </label>
                    </div>
                  )}

                  {selectedAddressId === 'new' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {editingAddressId !== null && (
                        <div className="sm:col-span-2 flex items-center justify-between bg-[#FDF5F7] border border-[#C8A97E]/40 rounded-lg px-3 py-2 text-xs">
                          <span className="font-medium text-[#6B243B]">Editing saved address</span>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={handleSaveEditedAddress}
                              className="px-3 py-1 rounded bg-[#6B243B] text-white font-medium"
                            >
                              Save Changes
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingAddressId(null);
                                if (savedAddresses[0]) setSelectedAddressId(savedAddresses[0].id);
                              }}
                              className="px-2.5 py-1 border border-[#E8E1DC] rounded text-[#5C5053]"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                      <div className="sm:col-span-2 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-[#5C5053] mr-1">Address Type:</span>
                        {(['Home', 'Work', 'Other'] as const).map((type) => {
                          const isOther = type === 'Other';
                          const selected = isOther
                            ? newAddress.label !== 'Home' && newAddress.label !== 'Work'
                            : newAddress.label === type;
                          return (
                            <button
                              key={type}
                              type="button"
                              onClick={() => setNewAddress({ ...newAddress, label: type })}
                              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                                selected
                                  ? 'border-[#6B243B] bg-[#6B243B] text-white'
                                  : 'border-[#E8E1DC] bg-[#FCFBF9] text-[#231C1E] hover:border-[#6B243B]'
                              }`}
                            >
                              {type}
                            </button>
                          );
                        })}
                        {newAddress.label !== 'Home' && newAddress.label !== 'Work' && (
                          <input
                            type="text"
                            placeholder="Custom label (optional)"
                            value={newAddress.label === 'Other' ? '' : newAddress.label}
                            onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value || 'Other' })}
                            className="flex-1 min-w-[160px] px-3 py-1.5 border border-[#E8E1DC] text-xs"
                          />
                        )}
                      </div>
                      <input type="text" required placeholder="Recipient full name" value={newAddress.recipientName} onChange={(e) => setNewAddress({ ...newAddress, recipientName: e.target.value })} className="px-3 py-2 border border-[#E8E1DC] text-sm" />
                      <input type="tel" required placeholder="Phone number" value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} className="px-3 py-2 border border-[#E8E1DC] text-sm" />
                      <input type="text" required placeholder="House no., building & street" value={newAddress.line1} onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })} className="sm:col-span-2 px-3 py-2 border border-[#E8E1DC] text-sm" />
                      <input type="text" placeholder="Area / locality" value={newAddress.area} onChange={(e) => setNewAddress({ ...newAddress, area: e.target.value })} className="px-3 py-2 border border-[#E8E1DC] text-sm" />
                      <input type="text" required placeholder="Postal Code (PIN)" value={newAddress.postalCode} onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })} className="px-3 py-2 border border-[#E8E1DC] text-sm font-mono" />
                      <input type="text" required placeholder="City" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} className="px-3 py-2 border border-[#E8E1DC] text-sm" />
                      <input type="text" required placeholder="State" value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} className="px-3 py-2 border border-[#E8E1DC] text-sm" />
                      {editingAddressId === null && (
                        <label className="sm:col-span-2 inline-flex items-center gap-2 text-xs text-[#5C5053] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={saveNewAddressFlag}
                            onChange={(e) => setSaveNewAddressFlag(e.target.checked)}
                            className="accent-[#6B243B]"
                          />
                          <span>Save this address to my account</span>
                        </label>
                      )}
                    </div>
                  )}

                  {/* Live Delivery Availability Status in Checkout */}
                  {checkingCheckoutPin ? (
                    <div className="flex items-center gap-2 text-xs text-[#5C5053] bg-[#FCFBF9] border border-[#E8E1DC] rounded-xl px-3.5 py-2.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#6B243B]" />
                      <span>Verifying delivery availability for PIN {activeCheckoutPin}...</span>
                    </div>
                  ) : checkoutServiceability ? (
                    <div
                      className={`flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-xs ${
                        checkoutServiceability.serviceable
                          ? 'bg-[#F1F7F4] text-[#2C6B4E] border border-[#2C6B4E]/15'
                          : 'bg-[#FDF5F7] text-[#8B2E3C] border border-[#8B2E3C]/25'
                      }`}
                    >
                      {checkoutServiceability.serviceable ? (
                        <Truck className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-0.5">
                        <p className="font-medium">{checkoutServiceability.message}</p>
                        {checkoutServiceability.serviceable && (
                          <p className="text-[11px] opacity-90">
                            Estimated Delivery: <span className="font-semibold">{checkoutServiceability.estimatedDeliveryRange}</span> ·{' '}
                            {checkoutServiceability.dispatchTier}
                          </p>
                        )}
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="space-y-4 border-t border-[#E8E1DC] pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Payment Method</h2>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#2C6B4E]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>No card details stored</span>
                    </span>
                  </div>

                  {/* Cash on Delivery */}
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#5C5053] flex items-center gap-1.5">
                      <Banknote className="w-3.5 h-3.5" />
                      <span>Pay on Delivery (Available for your address)</span>
                    </p>
                    {PAYMENT_METHOD_META.filter((m) => m.group === 'cod').map((m) => (
                      <label
                        key={m.id}
                        className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                          paymentMethod === m.id ? 'border-[#6B243B] bg-[#FDF5F7]' : 'border-[#E8E1DC] hover:border-[#C8A97E]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === m.id}
                          onChange={() => setPaymentMethod(m.id)}
                          className="mt-0.5 accent-[#6B243B]"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="text-xs font-semibold text-[#231C1E] block">{m.label}</span>
                          <span className="text-[11px] text-[#5C5053] block">
                            {m.subtitle} · Final payable: {formatINR(cart.totalAmount)}
                          </span>
                        </div>
                      </label>
                    ))}
                  </div>

                  {/* UPI & Wallets */}
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#5C5053] flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>UPI &amp; Digital Wallets</span>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {PAYMENT_METHOD_META.filter((m) => m.group === 'upi').map((m) => (
                        <label
                          key={m.id}
                          className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                            paymentMethod === m.id ? 'border-[#6B243B] bg-[#FDF5F7]' : 'border-[#E8E1DC] hover:border-[#C8A97E]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            checked={paymentMethod === m.id}
                            onChange={() => setPaymentMethod(m.id)}
                            className="mt-0.5 accent-[#6B243B]"
                          />
                          <div className="min-w-0">
                            <span className="text-xs font-semibold text-[#231C1E] block">{m.label}</span>
                            <span className="text-[11px] text-[#5C5053] block truncate">{m.subtitle}</span>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Cards & Net Banking */}
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#5C5053] flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Cards &amp; Net Banking</span>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {PAYMENT_METHOD_META.filter((m) => m.group === 'card').map((m) => (
                        <label
                          key={m.id}
                          className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                            paymentMethod === m.id ? 'border-[#6B243B] bg-[#FDF5F7]' : 'border-[#E8E1DC] hover:border-[#C8A97E]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            checked={paymentMethod === m.id}
                            onChange={() => setPaymentMethod(m.id)}
                            className="mt-0.5 accent-[#6B243B]"
                          />
                          <div className="min-w-0">
                            <span className="text-xs font-semibold text-[#231C1E] inline-flex items-center gap-1">
                              {m.id === 'NET_BANKING' && <Landmark className="w-3 h-3" />}
                              <span>{m.label}</span>
                            </span>
                            <span className="text-[11px] text-[#5C5053] block">{m.subtitle}</span>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {paymentMethod !== 'COD' && (
                    <p className="text-[11px] text-[#5C5053] bg-[#F4F0ED] border border-[#E8E1DC] rounded-lg px-3 py-2">
                      Online methods route through the configured payment gateway handoff. No live charge occurs until gateway credentials confirm the payment.
                    </p>
                  )}
                </div>
              </form>
            )}
          </div>

          {/* Right Summary */}
          <aside className="lg:col-span-5 bg-white border border-[#E8E1DC] p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">Order Summary</h2>

            {/* Coupon */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#231C1E]">
                  <Tag className="w-3.5 h-3.5 text-[#6B243B]" />
                  <span>Apply Coupon</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowCouponPicker((v) => !v)}
                  className="text-[#6B243B] hover:underline"
                >
                  {showCouponPicker ? 'Hide Coupons' : `View Coupons (${availableCoupons.length})`}
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  applyCoupon(couponInput);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter code (e.g. HERSPACE10)"
                  className="flex-1 px-3 py-2 border border-[#E8E1DC] rounded-lg text-xs font-mono uppercase focus:border-[#6B243B] focus:outline-none"
                />
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#231C1E] text-white text-xs font-medium hover:bg-[#6B243B] transition-colors">
                  Apply
                </button>
              </form>
              <p className="text-[11px] text-[#8A7D80]">One promotional coupon can be applied per order.</p>
              {cart.couponCode && (
                <div className="flex items-center justify-between text-xs text-[#2C6B4E] bg-[#F1F7F4] px-3 py-2 rounded-lg">
                  <span>Applied: <span className="font-mono font-semibold">{cart.couponCode}</span></span>
                  <button type="button" onClick={() => applyCoupon('')} className="text-[#6B243B] underline">Remove</button>
                </div>
              )}
              {cart.couponError && (
                <p className="text-xs text-[#8B2E3C]">{cart.couponError}</p>
              )}

              {showCouponPicker && availableCoupons.length > 0 && (
                <div className="max-h-56 overflow-y-auto space-y-2 border border-[#E8E1DC] rounded-xl p-2.5 bg-[#FCFBF9]">
                  {availableCoupons.map((c) => {
                    const today = new Date().toISOString().slice(0, 10);
                    const isExpired = !c.isActive || today > c.validUntil || today < c.validFrom;
                    const isApplied = cart.couponCode === c.code;
                    return (
                      <div key={c.id} className="flex items-start justify-between gap-2 p-2 bg-white border border-[#E8E1DC] rounded-lg text-[11px]">
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className={`font-mono font-semibold ${isExpired ? 'text-[#8A7D80] line-through' : 'text-[#6B243B]'}`}>
                              {c.code}
                            </span>
                            <span className={isExpired ? 'text-[#8B2E3C]' : 'text-[#2C6B4E]'}>
                              {isExpired ? 'Expired' : 'Valid'}
                            </span>
                          </div>
                          <p className="text-[#5C5053] leading-snug">{c.title} · Min. ₹{c.minOrderAmount}</p>
                        </div>
                        <button
                          type="button"
                          disabled={isExpired || isApplied}
                          onClick={() => {
                            setCouponInput(c.code);
                            applyCoupon(c.code);
                          }}
                          className={`px-2.5 py-1 rounded text-[11px] font-medium shrink-0 ${
                            isExpired
                              ? 'text-[#8A7D80] bg-[#F4F0ED] cursor-not-allowed'
                              : isApplied
                                ? 'text-[#2C6B4E] bg-[#F1F7F4]'
                                : 'text-[#6B243B] border border-[#6B243B] hover:bg-[#6B243B] hover:text-white'
                          }`}
                        >
                          {isExpired ? 'Expired' : isApplied ? 'Applied' : 'Apply'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="border-t border-[#E8E1DC] pt-4 space-y-2.5 text-sm tabular-nums">
              <div className="flex justify-between"><span className="text-[#5C5053]">Subtotal ({cart.totalQuantity} items)</span><span>{formatINR(cart.subtotal)}</span></div>
              {cart.membershipDiscount > 0 && (
                <div className="flex justify-between text-[#6B243B]">
                  <span>{cart.membershipTier} Member Discount ({cart.membershipDiscountPercent}%)</span>
                  <span>-{formatINR(cart.membershipDiscount)}</span>
                </div>
              )}
              {cart.couponDiscount > 0 && (
                <div className="flex justify-between text-[#6B243B]">
                  <span>Coupon Discount ({cart.couponCode})</span>
                  <span>-{formatINR(cart.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#5C5053]">
                  GST {user && cart.isFirstThreeOrders ? '(No GST — First 3 orders)' : `(${cart.gstRate}%)`}
                </span>
                <span className={user && cart.isFirstThreeOrders ? 'text-[#2C6B4E] font-medium' : ''}>
                  {cart.gstAmount === 0 ? '₹0 (No GST)' : formatINR(cart.gstAmount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C5053]">Delivery Charges</span>
                <span className={cart.deliveryCharge === 0 ? 'text-[#2C6B4E] font-medium' : ''}>
                  {cart.deliveryCharge === 0
                    ? user && cart.isFirstThreeOrders
                      ? 'Free (First 3 orders)'
                      : 'Free (Above ₹200)'
                    : formatINR(cart.deliveryCharge)}
                </span>
              </div>
              {step === 'checkout' && (
                <div className="flex justify-between text-xs pt-1">
                  <span className="text-[#5C5053]">Payment Method</span>
                  <span className="font-medium text-[#231C1E]">{getPaymentLabel(paymentMethod)}</span>
                </div>
              )}
              <div className="border-t border-[#E8E1DC] pt-3 flex justify-between text-base font-semibold text-[#231C1E]">
                <span>Final Payable Amount</span>
                <span>{formatINR(cart.totalAmount)}</span>
              </div>
            </div>

            {user && cart.isFirstThreeOrders ? (
              <p className="text-xs text-[#2C6B4E] bg-[#F1F7F4] border border-[#2C6B4E]/15 px-3 py-2 rounded-lg">
                First 3 Orders Perk Active (Order {cart.priorOrderCount + 1} of 3): Free Delivery &amp; No GST applied!
              </p>
            ) : !user ? (
              <p className="text-xs text-[#5C5053] bg-[#F4F0ED] px-3 py-2 rounded-lg">
                Free delivery above ₹200 (₹30 otherwise) · Sign in at checkout for Free Delivery &amp; No GST on your first 3 orders.
              </p>
            ) : cart.deliveryCharge > 0 ? (
              <p className="text-xs text-[#5C5053] bg-[#F4F0ED] px-3 py-2 rounded-lg">
                Standard delivery charge ₹30 applied. Orders above ₹200 qualify for Free Delivery.
              </p>
            ) : null}

            {cart.freeGiftNote && (
              <p className="text-xs text-[#6B243B] bg-[#F3F0F7] px-3 py-2">{cart.freeGiftNote}</p>
            )}

            {freebieInfo && (
              <div className="border-t border-[#E8E1DC] pt-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#231C1E]">
                    <Gift className="w-3.5 h-3.5 text-[#6B243B]" />
                    <span>Freebie Studio Progress</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'freebies' })}
                    className="text-[#6B243B] hover:underline"
                  >
                    View all
                  </button>
                </div>

                {freebieInfo.nextUnlock ? (
                  <div className="space-y-1.5">
                    <div className="w-full h-1.5 bg-[#F4F0ED] overflow-hidden">
                      <div
                        className="h-full bg-[#6B243B] transition-all duration-300"
                        style={{
                          width: `${Math.min(100, Math.round((freebieInfo.cartSubtotal / Math.max(1, freebieInfo.nextUnlock.minCartValue)) * 100))}%`,
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-[#5C5053] tabular-nums">
                      Add {formatINR(freebieInfo.nextUnlock.remaining || 0)} more to unlock <span className="font-medium text-[#231C1E]">{freebieInfo.nextUnlock.title}</span>.
                    </p>
                  </div>
                ) : (
                  <p className="text-[11px] text-[#2C6B4E]">All spend-based gift milestones unlocked for this bag.</p>
                )}

                {freebieInfo.rules.some((r) => r.eligible) && (
                  <div className="space-y-1.5 pt-1">
                    {freebieInfo.rules
                      .filter((r) => r.eligible)
                      .slice(0, 2)
                      .map((r) => {
                        const selected = freebieInfo.selectedFreebieId === r.id;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => handleSelectFreebie(r.id)}
                            className={`w-full text-left px-3 py-2 border text-[11px] transition-colors ${
                              selected
                                ? 'border-[#6B243B] bg-[#FDF5F7] text-[#6B243B]'
                                : 'border-[#E8E1DC] bg-[#FCFBF9] text-[#5C5053] hover:border-[#6B243B]'
                            }`}
                          >
                            <span className="font-semibold block">
                              {selected ? '✓ ' : ''}{r.title}
                              {!r.isConfiguredByAdmin ? ' (Demo preview)' : ''}
                            </span>
                            <span className="opacity-90">{r.giftDescription}</span>
                          </button>
                        );
                      })}
                  </div>
                )}
              </div>
            )}

            {checkoutServiceability && (
              <div
                className={`flex items-start gap-2 rounded-xl px-3 py-2 text-xs ${
                  checkoutServiceability.serviceable
                    ? 'bg-[#F1F7F4] text-[#2C6B4E] border border-[#2C6B4E]/15'
                    : 'bg-[#FDF5F7] text-[#8B2E3C] border border-[#8B2E3C]/20'
                }`}
              >
                <Truck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  {checkoutServiceability.serviceable
                    ? `Estimated delivery (${checkoutServiceability.postalCode}): ${checkoutServiceability.estimatedDeliveryRange}`
                    : checkoutServiceability.message}
                </span>
              </div>
            )}

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 bg-[#6B243B] text-white text-sm font-medium hover:bg-[#541B2D]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : user ? (
              <button
                type="submit"
                form="checkout-form"
                disabled={placing || (Boolean(checkoutServiceability) && !checkoutServiceability?.serviceable)}
                className="w-full py-3.5 bg-[#6B243B] text-white text-sm font-medium hover:bg-[#541B2D] disabled:bg-[#D4C9C2]"
              >
                {placing
                  ? 'Placing Order...'
                  : checkoutServiceability && !checkoutServiceability.serviceable
                    ? 'Delivery Unavailable for Selected PIN'
                    : `Place Order (${formatINR(cart.totalAmount)})`}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="w-full py-3 border border-[#E8E1DC] text-xs font-medium text-[#231C1E] hover:border-[#6B243B]"
              >
                Back to Shopping Bag
              </button>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};
