import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Compass,
  Edit3,
  Home,
  Loader2,
  MapPin,
  Navigation,
  Plus,
  Search,
  Star,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useStore } from '../../context/StoreContext';
import type {
  ActiveDeliveryLocation,
  Address,
  DeliveryServiceability,
  LocationSuggestion,
} from '../../types';

interface ReverseGeocodePayload {
  location: {
    lat: number;
    lon: number;
    area: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    countryCode: string;
    formattedAddress: string;
    serviceability: DeliveryServiceability | null;
  };
}

const AddressTypeIcon: React.FC<{ label: string }> = ({ label }) => {
  const lower = label.toLowerCase();
  if (lower === 'home') return <Home className="w-3.5 h-3.5" />;
  if (lower === 'work') return <Briefcase className="w-3.5 h-3.5" />;
  return <Tag className="w-3.5 h-3.5" />;
};

export const LocationModal: React.FC = () => {
  const {
    user,
    isLocationModalOpen,
    closeLocationModal,
    activeLocation,
    deliveryServiceability,
    checkingDelivery,
    selectDeliveryLocation,
    savedAddresses,
    saveAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    navigate,
    notify,
  } = useStore();

  const [detecting, setDetecting] = useState(false);
  const [detectError, setDetectError] = useState('');
  const [detected, setDetected] = useState<ReverseGeocodePayload['location'] | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [savingAddr, setSavingAddr] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    recipientName: '',
    phone: '',
    line1: '',
    line2: '',
    area: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    isDefault: false,
  });

  useEffect(() => {
    if (!isLocationModalOpen) return;
    setDetectError('');
  }, [isLocationModalOpen]);

  // Debounced live location autocomplete search
  useEffect(() => {
    const q = searchQuery.trim();
    if (!isLocationModalOpen || q.length < 2) {
      setSuggestions([]);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await apiRequest<{ suggestions: LocationSuggestion[] }>(
          `/location/search?q=${encodeURIComponent(q)}`,
        );
        if (!cancelled) {
          setSuggestions(res.suggestions || []);
        }
      } catch {
        if (!cancelled) setSuggestions([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchQuery, isLocationModalOpen]);

  if (!isLocationModalOpen) return null;

  const handleDetectCurrentLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setDetectError('Geolocation is not supported by your browser. Please search your city or PIN code below.');
      return;
    }

    setDetecting(true);
    setDetectError('');
    setDetected(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await apiRequest<ReverseGeocodePayload>(
            `/location/reverse?lat=${encodeURIComponent(String(latitude))}&lon=${encodeURIComponent(
              String(longitude),
            )}`,
          );
          setDetected(res.location);
        } catch (err) {
          setDetectError(
            err instanceof Error
              ? err.message
              : 'Detected coordinates, but could not resolve street details. Please search manually.',
          );
        } finally {
          setDetecting(false);
        }
      },
      (geoErr) => {
        setDetecting(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setDetectError(
            'Location permission was denied. Enable browser location access in site settings or search your city / PIN below.',
          );
        } else if (geoErr.code === geoErr.TIMEOUT) {
          setDetectError('Location request timed out. Try again or enter your area / PIN below.');
        } else {
          setDetectError('Could not access GPS location right now. Please search your city or PIN below.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  };

  const handleApplyDetectedLocation = async () => {
    if (!detected) return;
    const loc: ActiveDeliveryLocation = {
      area: detected.area,
      city: detected.city || detected.state,
      state: detected.state,
      postalCode: detected.postalCode,
      country: detected.country || 'India',
      formattedAddress: detected.formattedAddress,
      source: 'gps',
    };
    const svc = await selectDeliveryLocation(loc);
    if (svc && !svc.serviceable) {
      notify(svc.message, 'info');
    } else {
      notify(`Delivery location updated to ${loc.city || loc.area}${loc.postalCode ? ` (${loc.postalCode})` : ''}.`);
    }
    closeLocationModal();
  };

  const handlePickSuggestion = async (s: LocationSuggestion) => {
    const loc: ActiveDeliveryLocation = {
      area: s.area,
      city: s.city,
      state: s.state,
      postalCode: s.postalCode,
      country: s.country || 'India',
      formattedAddress: s.displayLabel,
      source: 'search',
    };
    const svc = await selectDeliveryLocation(loc);
    setSearchQuery('');
    setSuggestions([]);
    if (svc && !svc.serviceable) {
      notify(svc.message, 'info');
    } else {
      notify(`Delivering to ${s.city || s.area}${s.postalCode ? ` - ${s.postalCode}` : ''}.`);
      closeLocationModal();
    }
  };

  const handlePickSavedAddress = async (addr: Address) => {
    const svc = await selectDeliveryLocation({
      label: addr.label,
      area: addr.area || addr.line2 || '',
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country || 'India',
      addressId: addr.id,
      source: 'saved_address',
    });
    if (svc && !svc.serviceable) {
      notify(svc.message, 'info');
    } else {
      notify(`Delivery set to ${addr.label} (${addr.city} - ${addr.postalCode}).`);
      closeLocationModal();
    }
  };

  const openAddAddressForm = (prefillFrom?: {
    area?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  }) => {
    setEditingId(null);
    setAddrForm({
      label: 'Home',
      recipientName: user?.fullName || '',
      phone: user?.phone || '',
      line1: '',
      line2: '',
      area: prefillFrom?.area || detected?.area || activeLocation?.area || '',
      city: prefillFrom?.city || detected?.city || activeLocation?.city || '',
      state: prefillFrom?.state || detected?.state || activeLocation?.state || '',
      postalCode: prefillFrom?.postalCode || detected?.postalCode || activeLocation?.postalCode || '',
      country: prefillFrom?.country || detected?.country || activeLocation?.country || 'India',
      isDefault: savedAddresses.length === 0,
    });
    setShowAddressForm(true);
  };

  const openEditAddressForm = (addr: Address) => {
    setEditingId(addr.id);
    setAddrForm({
      label: addr.label || 'Home',
      recipientName: addr.recipientName,
      phone: addr.phone,
      line1: addr.line1,
      line2: addr.line2 || '',
      area: addr.area || '',
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country || 'India',
      isDefault: addr.isDefault,
    });
    setShowAddressForm(true);
  };

  const handleSaveAddressForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      const saved = editingId
        ? await updateAddress(editingId, addrForm)
        : await saveAddress(addrForm);
      if (saved) {
        notify(editingId ? 'Delivery address updated.' : 'Delivery address saved.');
        setShowAddressForm(false);
        setEditingId(null);
      }
    } finally {
      setSavingAddr(false);
    }
  };

  const isExact6DigitPin = /^[1-9]\d{5}$/.test(searchQuery.trim());

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#231C1E]/45 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-modal-title"
      onClick={closeLocationModal}
    >
      <div
        className="w-full sm:max-w-[640px] max-h-[92vh] overflow-y-auto bg-[#FCFBF9] border border-[#E8E1DC] rounded-t-3xl sm:rounded-3xl shadow-2xl animate-hero-rise"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-5 bg-gradient-to-r from-[#FDF5F7] via-[#FCFBF9] to-[#F7EFE4] border-b border-[#E8E1DC] rounded-t-3xl">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-white border border-[#C8A97E]/50 flex items-center justify-center text-[#6B243B] shadow-sm shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="location-modal-title" className="font-serif text-xl sm:text-2xl font-semibold text-[#231C1E] leading-tight">
                Choose Delivery Location
              </h2>
              <p className="text-xs text-[#5C5053] truncate">
                Detect GPS location, search city / PIN code, or select a saved address
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeLocationModal}
            aria-label="Close location modal"
            className="p-2 rounded-full border border-[#E8E1DC] bg-white text-[#5C5053] hover:text-[#6B243B] hover:border-[#6B243B] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Active Selected Location & Serviceability Banner */}
          {activeLocation && (
            <div className="rounded-2xl border border-[#C8A97E]/45 bg-gradient-to-br from-[#FDF5F7]/70 to-[#F7EFE4]/60 p-4 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9A7A4E]">
                    Active Delivery Location{activeLocation.label ? ` · ${activeLocation.label}` : ''}
                  </p>
                  <p className="text-sm font-semibold text-[#231C1E]">
                    {[activeLocation.area, activeLocation.city, activeLocation.state].filter(Boolean).join(', ')}
                    {activeLocation.postalCode ? ` — ${activeLocation.postalCode}` : ''}
                    {activeLocation.country ? `, ${activeLocation.country}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => selectDeliveryLocation(null)}
                  className="text-[11px] text-[#6B243B] hover:underline shrink-0"
                >
                  Clear
                </button>
              </div>

              {checkingDelivery ? (
                <div className="flex items-center gap-2 text-xs text-[#5C5053]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#6B243B]" />
                  <span>Checking courier serviceability...</span>
                </div>
              ) : deliveryServiceability ? (
                <div
                  className={`flex items-start gap-2 text-xs rounded-xl px-3 py-2 ${
                    deliveryServiceability.serviceable
                      ? 'bg-[#F1F7F4] text-[#2C6B4E] border border-[#2C6B4E]/15'
                      : 'bg-[#FDF5F7] text-[#8B2E3C] border border-[#8B2E3C]/20'
                  }`}
                >
                  {deliveryServiceability.serviceable ? (
                    <Truck className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-0.5">
                    <p className="font-medium">{deliveryServiceability.message}</p>
                    {deliveryServiceability.serviceable && (
                      <p className="text-[11px] opacity-90">
                        {deliveryServiceability.dispatchTier} ·{' '}
                        {deliveryServiceability.codAvailable
                          ? 'Cash on Delivery & Prepaid eligible'
                          : 'Prepaid shipping only'}
                      </p>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* Section 1: Detect Current GPS Location */}
          <div className="rounded-2xl border border-[#E8E1DC] bg-white p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-[#231C1E] flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-[#6B243B]" />
                  <span>Detect Current Location</span>
                </p>
                <p className="text-xs text-[#5C5053]">
                  We’ll ask your permission to read GPS coordinates and detect your city, area &amp; PIN code.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDetectCurrentLocation}
                disabled={detecting}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D] disabled:bg-[#D4C9C2] transition-colors shrink-0"
              >
                {detecting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Detecting GPS...</span>
                  </>
                ) : (
                  <>
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{detected ? 'Re-detect Location' : 'Detect My Location'}</span>
                  </>
                )}
              </button>
            </div>

            {detectError && (
              <div className="flex items-start gap-2 rounded-xl bg-[#FDF5F7] border border-[#B56576]/40 px-3.5 py-2.5 text-xs text-[#6B243B]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{detectError}</span>
              </div>
            )}

            {detected && (
              <div className="rounded-xl border border-[#C8A97E]/60 bg-[#FAF6F1] p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 text-xs">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A7A4E]">
                      Detected GPS Address
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 text-[#231C1E]">
                      <div>
                        <span className="text-[#8A7D80]">Area:</span>{' '}
                        <span className="font-medium">{detected.area || '—'}</span>
                      </div>
                      <div>
                        <span className="text-[#8A7D80]">City:</span>{' '}
                        <span className="font-medium">{detected.city || '—'}</span>
                      </div>
                      <div>
                        <span className="text-[#8A7D80]">State:</span>{' '}
                        <span className="font-medium">{detected.state || '—'}</span>
                      </div>
                      <div>
                        <span className="text-[#8A7D80]">PIN Code:</span>{' '}
                        <span className="font-mono font-semibold">{detected.postalCode || 'Unavailable'}</span>
                      </div>
                      <div className="col-span-2 sm:col-span-2">
                        <span className="text-[#8A7D80]">Country:</span>{' '}
                        <span className="font-medium">{detected.country || '—'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {detected.serviceability && (
                  <p
                    className={`text-xs font-medium ${
                      detected.serviceability.serviceable ? 'text-[#2C6B4E]' : 'text-[#8B2E3C]'
                    }`}
                  >
                    {detected.serviceability.message}
                  </p>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleApplyDetectedLocation}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#231C1E] text-white text-xs font-medium hover:bg-[#6B243B] transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Use Current Location</span>
                  </button>
                  {user && (
                    <button
                      type="button"
                      onClick={() => openAddAddressForm(detected)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#C8A97E] bg-white text-[#231C1E] text-xs font-medium hover:border-[#6B243B] hover:text-[#6B243B] transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Save as Address</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Manual Search Location */}
          <div className="space-y-2.5">
            <label htmlFor="location-search-input" className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#5C5053]">
              Search City, Area, State, PIN Code or Full Address
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#8A7D80] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="location-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type a PIN code (e.g. 560001), locality, city or address..."
                className="w-full pl-10 pr-24 py-3 rounded-xl border border-[#E8E1DC] bg-white text-sm text-[#231C1E] placeholder-[#8A7D80] focus:border-[#6B243B] focus:outline-none"
              />
              {searching && (
                <Loader2 className="w-4 h-4 animate-spin text-[#6B243B] absolute right-3.5 top-1/2 -translate-y-1/2" />
              )}
              {isExact6DigitPin && !searching && (
                <button
                  type="button"
                  onClick={async () => {
                    const cleanPin = searchQuery.trim();
                    const svc = await selectDeliveryLocation({
                      area: '',
                      city: '',
                      state: '',
                      postalCode: cleanPin,
                      country: 'India',
                      source: 'pin',
                    });
                    if (svc?.serviceable) {
                      notify(`Delivery available to ${svc.city} (${svc.postalCode}).`);
                      setSearchQuery('');
                      setSuggestions([]);
                      closeLocationModal();
                    } else if (svc) {
                      notify(svc.message, 'error');
                    }
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D]"
                >
                  Apply PIN
                </button>
              )}
            </div>

            {suggestions.length > 0 && (
              <div className="rounded-2xl border border-[#E8E1DC] bg-white divide-y divide-[#E8E1DC]/70 max-h-56 overflow-y-auto shadow-sm">
                {suggestions.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handlePickSuggestion(s)}
                    className="w-full text-left px-4 py-2.5 hover:bg-[#FDF5F7] transition-colors flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <MapPin className="w-4 h-4 text-[#6B243B] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#231C1E] truncate">{s.displayLabel}</p>
                        <p className="text-[11px] text-[#8A7D80]">
                          {[s.area, s.city, s.state, s.country].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                    </div>
                    {s.postalCode && (
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-[#F7EFE4] text-[#6B243B] shrink-0">
                        {s.postalCode}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Section 3: Saved Delivery Addresses */}
          <div className="space-y-3 border-t border-[#E8E1DC] pt-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-serif text-lg font-semibold text-[#231C1E]">Saved Delivery Addresses</h3>
                <p className="text-xs text-[#5C5053]">Manage Home, Work &amp; Other addresses or set your default</p>
              </div>
              {user && !showAddressForm && (
                <button
                  type="button"
                  onClick={() => openAddAddressForm()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#6B243B] text-[#6B243B] text-xs font-medium hover:bg-[#6B243B] hover:text-white transition-colors shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Address</span>
                </button>
              )}
            </div>

            {!user ? (
              <div className="rounded-2xl border border-[#E8E1DC] bg-white p-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#5C5053]">
                  Sign in to save multiple delivery addresses across devices. Your selected city &amp; PIN remains saved on this device.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    closeLocationModal();
                    navigate({ page: 'auth', mode: 'login' });
                  }}
                  className="px-4 py-2 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D]"
                >
                  Sign In
                </button>
              </div>
            ) : (
              <>
                {showAddressForm && (
                  <form
                    onSubmit={handleSaveAddressForm}
                    className="rounded-2xl border border-[#C8A97E]/60 bg-white p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-[#231C1E]">
                        {editingId ? 'Edit Delivery Address' : 'Add New Delivery Address'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddressForm(false);
                          setEditingId(null);
                        }}
                        className="text-xs text-[#8A7D80] hover:text-[#6B243B]"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-[#5C5053]">Type:</span>
                      {(['Home', 'Work', 'Other'] as const).map((t) => {
                        const isOther = t === 'Other';
                        const active = isOther
                          ? addrForm.label !== 'Home' && addrForm.label !== 'Work'
                          : addrForm.label === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setAddrForm({ ...addrForm, label: t })}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                              active
                                ? 'border-[#6B243B] bg-[#6B243B] text-white'
                                : 'border-[#E8E1DC] bg-[#FCFBF9] text-[#231C1E] hover:border-[#6B243B]'
                            }`}
                          >
                            <AddressTypeIcon label={t} />
                            <span>{t}</span>
                          </button>
                        );
                      })}
                      {addrForm.label !== 'Home' && addrForm.label !== 'Work' && (
                        <input
                          type="text"
                          placeholder="Custom label"
                          value={addrForm.label === 'Other' ? '' : addrForm.label}
                          onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value || 'Other' })}
                          className="flex-1 min-w-[130px] px-2.5 py-1 border border-[#E8E1DC] rounded-lg text-xs"
                        />
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        placeholder="Recipient full name"
                        value={addrForm.recipientName}
                        onChange={(e) => setAddrForm({ ...addrForm, recipientName: e.target.value })}
                        className="px-3 py-2 border border-[#E8E1DC] rounded-lg text-xs focus:border-[#6B243B] focus:outline-none"
                      />
                      <input
                        type="tel"
                        required
                        placeholder="Mobile number"
                        value={addrForm.phone}
                        onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                        className="px-3 py-2 border border-[#E8E1DC] rounded-lg text-xs focus:border-[#6B243B] focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        placeholder="House no., building, street"
                        value={addrForm.line1}
                        onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                        className="sm:col-span-2 px-3 py-2 border border-[#E8E1DC] rounded-lg text-xs focus:border-[#6B243B] focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Area / locality / landmark"
                        value={addrForm.area}
                        onChange={(e) => setAddrForm({ ...addrForm, area: e.target.value })}
                        className="px-3 py-2 border border-[#E8E1DC] rounded-lg text-xs focus:border-[#6B243B] focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        placeholder="PIN Code"
                        value={addrForm.postalCode}
                        onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                        className="px-3 py-2 border border-[#E8E1DC] rounded-lg text-xs font-mono focus:border-[#6B243B] focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        placeholder="City"
                        value={addrForm.city}
                        onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                        className="px-3 py-2 border border-[#E8E1DC] rounded-lg text-xs focus:border-[#6B243B] focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        placeholder="State"
                        value={addrForm.state}
                        onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                        className="px-3 py-2 border border-[#E8E1DC] rounded-lg text-xs focus:border-[#6B243B] focus:outline-none"
                      />
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-[#5C5053] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={addrForm.isDefault}
                        onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
                        className="accent-[#6B243B]"
                      />
                      <span>Set as my default delivery address</span>
                    </label>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="submit"
                        disabled={savingAddr}
                        className="px-5 py-2 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D] disabled:bg-[#D4C9C2]"
                      >
                        {savingAddr ? 'Saving...' : editingId ? 'Update Address' : 'Save Address'}
                      </button>
                    </div>
                  </form>
                )}

                {savedAddresses.length === 0 ? (
                  <p className="rounded-2xl border border-[#E8E1DC] bg-white p-4 text-xs text-[#5C5053]">
                    No saved addresses yet. Add your Home or Work address above for one-tap delivery selection.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {savedAddresses.map((addr) => {
                      const isSelected = activeLocation?.addressId === addr.id;
                      return (
                        <div
                          key={addr.id}
                          className={`rounded-2xl border p-4 transition-colors ${
                            isSelected
                              ? 'border-[#6B243B] bg-[#FDF5F7]/70'
                              : 'border-[#E8E1DC] bg-white hover:border-[#C8A97E]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => handlePickSavedAddress(addr)}
                              className="text-left flex-1 min-w-0 space-y-1"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F7EFE4] text-[#6B243B] text-[11px] font-semibold">
                                  <AddressTypeIcon label={addr.label} />
                                  <span>{addr.label}</span>
                                </span>
                                {addr.isDefault && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#6B243B] text-white text-[10px] font-medium">
                                    <Star className="w-2.5 h-2.5" fill="currentColor" />
                                    <span>Default</span>
                                  </span>
                                )}
                                <span className="text-xs font-semibold text-[#231C1E]">{addr.recipientName}</span>
                                <span className="text-[11px] text-[#5C5053]">({addr.phone})</span>
                              </div>
                              <p className="text-xs text-[#5C5053]">
                                {[addr.line1, addr.area || addr.line2, addr.city, addr.state].filter(Boolean).join(', ')} —{' '}
                                <span className="font-mono font-medium text-[#231C1E]">{addr.postalCode}</span>
                              </p>
                            </button>

                            <div className="flex items-center gap-1 shrink-0">
                              {!addr.isDefault && (
                                <button
                                  type="button"
                                  onClick={() => setDefaultAddress(addr.id)}
                                  title="Set as default"
                                  className="px-2.5 py-1 rounded-full border border-[#E8E1DC] text-[11px] text-[#5C5053] hover:border-[#6B243B] hover:text-[#6B243B]"
                                >
                                  Set Default
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => openEditAddressForm(addr)}
                                aria-label={`Edit ${addr.label} address`}
                                className="p-1.5 rounded-lg text-[#5C5053] hover:text-[#6B243B] hover:bg-[#FDF5F7]"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteAddress(addr.id)}
                                aria-label={`Delete ${addr.label} address`}
                                className="p-1.5 rounded-lg text-[#8A7D80] hover:text-[#8B2E3C] hover:bg-[#FDF5F7]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
