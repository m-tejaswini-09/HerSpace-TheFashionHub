export interface DeliveryServiceabilityResult {
  serviceable: boolean;
  postalCode: string;
  country: string;
  city: string;
  state: string;
  area: string;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
  estimatedDeliveryRange: string;
  codAvailable: boolean;
  dispatchTier: string;
  message: string;
  verificationError?: boolean;
}

export interface DetectedLocationResult {
  lat: number;
  lon: number;
  area: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  countryCode: string;
  formattedAddress: string;
  serviceability: DeliveryServiceabilityResult | null;
}

export interface LocationSuggestion {
  id: string;
  displayLabel: string;
  area: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  lat?: number;
  lon?: number;
}

interface PostalPostOffice {
  Name: string;
  BranchType?: string;
  DeliveryStatus?: string;
  Circle?: string;
  District?: string;
  Division?: string;
  Region?: string;
  Block?: string;
  State?: string;
  Country?: string;
  Pincode?: string;
}

interface PostalApiResponse {
  Message?: string;
  Status?: string;
  PostOffice?: PostalPostOffice[] | null;
}

interface NominatimAddress {
  house_number?: string;
  road?: string;
  neighbourhood?: string;
  suburb?: string;
  quarter?: string;
  residential?: string;
  city_district?: string;
  city?: string;
  town?: string;
  village?: string;
  county?: string;
  state_district?: string;
  state?: string;
  postcode?: string;
  country?: string;
  country_code?: string;
}

interface NominatimResult {
  place_id?: number;
  lat?: string;
  lon?: string;
  display_name?: string;
  address?: NominatimAddress;
}

const HEADERS = {
  'User-Agent': 'HerSpace-Ecommerce/1.0',
  Accept: 'application/json',
  'Accept-Language': 'en-IN,en;q=0.9',
};

const pinCache = new Map<string, { expiresAt: number; postOffices: PostalPostOffice[] | null }>();
const PIN_CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

function cleanPostalCode(raw?: string): string {
  if (!raw) return '';
  return raw.replace(/\s+/g, '').trim();
}

function addBusinessDays(start: Date, businessDays: number): Date {
  const date = new Date(start.getTime());
  let added = 0;
  while (added < businessDays) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day !== 0) {
      // Courier operates Mon-Sat
      added += 1;
    }
  }
  return date;
}

function formatCalendarDate(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

function computeDeliveryWindow(pin: string): {
  minDays: number;
  maxDays: number;
  tier: string;
  codAvailable: boolean;
} {
  // Major metros & Tier-1 fulfillment hubs
  const metroPrefixes = ['110', '122', '201', '400', '411', '500', '560', '600', '700', '380', '302', '682', '160'];
  // Remote Himalayan, Northeast & Island territories
  const remotePrefixes = ['790', '791', '792', '793', '794', '795', '796', '797', '798', '799', '744', '194', '737'];

  const p3 = pin.slice(0, 3);
  const p4 = pin.slice(0, 4);
  const isIsland = p3 === '744' || p4 === '6825';

  if (metroPrefixes.includes(p3)) {
    return { minDays: 2, maxDays: 3, tier: 'Express Dispatch', codAvailable: true };
  }
  if (remotePrefixes.includes(p3) || isIsland) {
    return { minDays: 5, maxDays: 7, tier: 'Extended Regional Courier', codAvailable: !isIsland };
  }
  return { minDays: 3, maxDays: 5, tier: 'Standard Courier', codAvailable: true };
}

async function fetchPostalOfficesByPin(pin: string): Promise<PostalPostOffice[] | null> {
  const cached = pinCache.get(pin);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.postOffices;
  }

  const res = await fetch(`https://api.postalpincode.in/pincode/${encodeURIComponent(pin)}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(7000),
  });
  if (!res.ok) {
    throw new Error(`Postal lookup HTTP ${res.status}`);
  }
  const json = (await res.json()) as PostalApiResponse[];
  const first = Array.isArray(json) ? json[0] : null;
  const list =
    first && first.Status === 'Success' && Array.isArray(first.PostOffice) && first.PostOffice.length > 0
      ? first.PostOffice
      : null;

  pinCache.set(pin, { expiresAt: Date.now() + PIN_CACHE_TTL_MS, postOffices: list });
  return list;
}

export async function checkPinServiceability(
  rawPin: string,
  rawCountry?: string,
): Promise<DeliveryServiceabilityResult> {
  const pin = cleanPostalCode(rawPin);
  const country = (rawCountry || '').trim();

  if (country && !country.toLowerCase().includes('india') && country.toLowerCase() !== 'in') {
    return {
      serviceable: false,
      postalCode: pin,
      country,
      city: '',
      state: '',
      area: '',
      estimatedDaysMin: 0,
      estimatedDaysMax: 0,
      estimatedDeliveryRange: '',
      codAvailable: false,
      dispatchTier: '',
      message: `Delivery is currently unavailable for ${country}. HerSpace ships across serviceable Indian PIN codes.`,
    };
  }

  if (!/^[1-9]\d{5}$/.test(pin)) {
    return {
      serviceable: false,
      postalCode: pin,
      country: country || 'India',
      city: '',
      state: '',
      area: '',
      estimatedDaysMin: 0,
      estimatedDaysMax: 0,
      estimatedDeliveryRange: '',
      codAvailable: false,
      dispatchTier: '',
      message: 'Please enter a valid 6-digit Indian PIN code to check delivery.',
    };
  }

  if (pin.startsWith('9')) {
    return {
      serviceable: false,
      postalCode: pin,
      country: 'India',
      city: '',
      state: '',
      area: '',
      estimatedDaysMin: 0,
      estimatedDaysMax: 0,
      estimatedDeliveryRange: '',
      codAvailable: false,
      dispatchTier: '',
      message: `Civilian courier delivery is not available for PIN ${pin}.`,
    };
  }

  try {
    const offices = await fetchPostalOfficesByPin(pin);
    if (!offices || offices.length === 0) {
      return {
        serviceable: false,
        postalCode: pin,
        country: 'India',
        city: '',
        state: '',
        area: '',
        estimatedDaysMin: 0,
        estimatedDaysMax: 0,
        estimatedDeliveryRange: '',
        codAvailable: false,
        dispatchTier: '',
        message: `Delivery is currently unavailable at PIN ${pin}. Please try a nearby PIN code.`,
      };
    }

    const deliverableOffices = offices.filter(
      (po) => !po.DeliveryStatus || po.DeliveryStatus.toLowerCase() === 'delivery',
    );
    if (deliverableOffices.length === 0) {
      const ref = offices[0];
      return {
        serviceable: false,
        postalCode: pin,
        country: 'India',
        city: ref.District || '',
        state: ref.State || '',
        area: ref.Name || '',
        estimatedDaysMin: 0,
        estimatedDaysMax: 0,
        estimatedDeliveryRange: '',
        codAvailable: false,
        dispatchTier: '',
        message: `Courier delivery is unavailable for non-delivery PIN ${pin}${ref.District ? ` (${ref.District})` : ''}.`,
      };
    }

    const primary =
      deliverableOffices.find((po) => po.BranchType && !po.BranchType.toLowerCase().includes('branch')) ||
      deliverableOffices[0];

    const city = (primary.District || primary.Division || primary.Name || '').trim();
    const state = (primary.State || '').trim();
    const area = (primary.Name || (primary.Block && primary.Block !== 'NA' ? primary.Block : '') || city).trim();

    const window = computeDeliveryWindow(pin);
    const now = new Date();
    const minDate = addBusinessDays(now, window.minDays);
    const maxDate = addBusinessDays(now, window.maxDays);
    const estimatedDeliveryRange = `${formatCalendarDate(minDate)} – ${formatCalendarDate(maxDate)}`;

    return {
      serviceable: true,
      postalCode: pin,
      country: 'India',
      city,
      state,
      area,
      estimatedDaysMin: window.minDays,
      estimatedDaysMax: window.maxDays,
      estimatedDeliveryRange,
      codAvailable: window.codAvailable,
      dispatchTier: window.tier,
      message: `Delivery available to ${area ? `${area}, ` : ''}${city} (${pin}) · Estimated by ${estimatedDeliveryRange}`,
    };
  } catch {
    return {
      serviceable: false,
      postalCode: pin,
      country: 'India',
      city: '',
      state: '',
      area: '',
      estimatedDaysMin: 0,
      estimatedDaysMax: 0,
      estimatedDeliveryRange: '',
      codAvailable: false,
      dispatchTier: '',
      verificationError: true,
      message: 'Could not verify PIN code serviceability right now. Please try again shortly.',
    };
  }
}

export async function reverseGeocodeCoords(lat: number, lon: number): Promise<DetectedLocationResult> {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    throw new Error('Invalid GPS coordinates.');
  }

  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
    String(lat),
  )}&lon=${encodeURIComponent(String(lon))}&addressdetails=1&zoom=18`;

  const res = await fetch(url, {
    headers: HEADERS,
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error('Unable to reverse geocode your current coordinates.');
  }

  const data = (await res.json()) as NominatimResult & { error?: string };
  if (data.error || !data.address) {
    throw new Error(data.error || 'No address found for these coordinates.');
  }

  const a = data.address;
  const postalCode = cleanPostalCode(a.postcode);
  const country = (a.country || '').trim();
  const countryCode = (a.country_code || '').toUpperCase();
  const rawArea = (
    a.suburb ||
    a.neighbourhood ||
    a.quarter ||
    a.residential ||
    a.city_district ||
    a.road ||
    ''
  ).trim();
  const rawCity = (a.city || a.town || a.village || a.state_district || a.county || '').trim();
  const rawState = (a.state || '').trim();

  let serviceability: DeliveryServiceabilityResult | null = null;
  if (postalCode) {
    serviceability = await checkPinServiceability(postalCode, country);
  } else if (countryCode && countryCode !== 'IN') {
    serviceability = {
      serviceable: false,
      postalCode: '',
      country,
      city: rawCity,
      state: rawState,
      area: rawArea,
      estimatedDaysMin: 0,
      estimatedDaysMax: 0,
      estimatedDeliveryRange: '',
      codAvailable: false,
      dispatchTier: '',
      message: `Delivery is currently unavailable in ${country}. HerSpace delivers within India.`,
    };
  }

  return {
    lat,
    lon,
    area: rawArea || serviceability?.area || '',
    city: rawCity || serviceability?.city || '',
    state: rawState || serviceability?.state || '',
    postalCode,
    country: country || 'India',
    countryCode,
    formattedAddress: (data.display_name || '').trim(),
    serviceability,
  };
}

export async function searchLocations(rawQuery: string): Promise<LocationSuggestion[]> {
  const q = rawQuery.trim();
  if (q.length < 2) return [];

  const results: LocationSuggestion[] = [];
  const seen = new Set<string>();

  const pushUnique = (item: LocationSuggestion) => {
    const key = `${item.area.toLowerCase()}|${item.city.toLowerCase()}|${item.postalCode}`;
    if (seen.has(key)) return;
    seen.add(key);
    results.push(item);
  };

  // Direct 6-digit PIN lookup via India Post
  if (/^[1-9]\d{5}$/.test(q)) {
    try {
      const offices = await fetchPostalOfficesByPin(q);
      if (offices) {
        for (const po of offices.slice(0, 8)) {
          const area = (po.Name || '').trim();
          const city = (po.District || po.Division || '').trim();
          const state = (po.State || '').trim();
          if (!city) continue;
          pushUnique({
            id: `pin-${q}-${area}`,
            displayLabel: `${area ? `${area}, ` : ''}${city}, ${state} — ${q}`,
            area,
            city,
            state,
            postalCode: q,
            country: 'India',
          });
        }
      }
    } catch {
      // Fall through cleanly
    }
    return results;
  }

  // Parallel Nominatim search + PostOffice locality lookup
  const nomUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&countrycodes=in&limit=7&q=${encodeURIComponent(q)}`;
  const postOfficeToken = q.split(',')[0].trim();
  const shouldQueryPostOffice = postOfficeToken.length >= 3 && /^[a-zA-Z\s-]+$/.test(postOfficeToken);

  const [nomRes, poRes] = await Promise.allSettled([
    fetch(nomUrl, { headers: HEADERS, signal: AbortSignal.timeout(7000) }),
    shouldQueryPostOffice
      ? fetch(`https://api.postalpincode.in/postoffice/${encodeURIComponent(postOfficeToken)}`, {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(6000),
        })
      : Promise.resolve(null),
  ]);

  if (nomRes.status === 'fulfilled' && nomRes.value.ok) {
    try {
      const items = (await nomRes.value.json()) as NominatimResult[];
      if (Array.isArray(items)) {
        for (const item of items) {
          const a = item.address || {};
          const area = (
            a.suburb ||
            a.neighbourhood ||
            a.quarter ||
            a.residential ||
            a.road ||
            a.city_district ||
            ''
          ).trim();
          const city = (a.city || a.town || a.village || a.state_district || a.county || '').trim();
          const state = (a.state || '').trim();
          const postalCode = cleanPostalCode(a.postcode);
          const country = (a.country || 'India').trim();
          if (!city && !state && !area) continue;
          const parts = [area, city, state].filter(Boolean);
          const displayLabel = `${parts.join(', ')}${postalCode ? ` — ${postalCode}` : ''}`;
          pushUnique({
            id: `nom-${item.place_id || Math.random()}`,
            displayLabel: displayLabel || item.display_name || q,
            area,
            city: city || state,
            state,
            postalCode,
            country,
            lat: item.lat ? Number(item.lat) : undefined,
            lon: item.lon ? Number(item.lon) : undefined,
          });
        }
      }
    } catch {
      // Ignore parse error
    }
  }

  if (poRes.status === 'fulfilled' && poRes.value && poRes.value.ok) {
    try {
      const poJson = (await poRes.value.json()) as PostalApiResponse[];
      const first = Array.isArray(poJson) ? poJson[0] : null;
      if (first?.Status === 'Success' && Array.isArray(first.PostOffice)) {
        for (const po of first.PostOffice.slice(0, 6)) {
          const area = (po.Name || '').trim();
          const city = (po.District || '').trim();
          const state = (po.State || '').trim();
          const postalCode = cleanPostalCode(po.Pincode);
          if (!city || !postalCode) continue;
          pushUnique({
            id: `po-${postalCode}-${area}`,
            displayLabel: `${area ? `${area}, ` : ''}${city}, ${state} — ${postalCode}`,
            area,
            city,
            state,
            postalCode,
            country: 'India',
          });
        }
      }
    } catch {
      // Ignore parse error
    }
  }

  return results.slice(0, 10);
}
