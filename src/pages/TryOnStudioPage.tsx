import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Columns2,
  Info,
  RotateCcw,
  Save,
  ShoppingBag,
  Sparkles,
  Trash2,
  Upload,
  VideoOff,
} from 'lucide-react';
import { apiRequest, formatINR } from '../services/api';
import { resolveAssetUrl } from '../utils/assetUrl';
import { useStore } from '../context/StoreContext';
import { BackButton } from '../components/common/BackButton';
import type { Product, SavedTryOnLook } from '../types';

type MakeupLayer = 'Lipstick' | 'Blush' | 'Foundation' | 'Eye Makeup';

interface ShadeOption {
  name: string;
  hex: string;
  finish?: string;
}

const DEFAULT_PORTRAIT = '/src/assets/images/cat_makeup_editorial_1797917177614.jpg';

const MAKEUP_SHADES: Record<MakeupLayer, ShadeOption[]> = {
  Lipstick: [
    { name: 'Ruby Woo (Classic Red)', hex: '#B81D24', finish: 'Matte' },
    { name: 'Pillow Talk (Rose Nude)', hex: '#C48480', finish: 'Matte' },
    { name: 'Burgundy Wine', hex: '#6B243B', finish: 'Satin' },
    { name: 'Velvet Teddy (Warm Beige)', hex: '#A46A5D', finish: 'Matte' },
    { name: 'Spiced Terracotta', hex: '#B86A5B', finish: 'Creamy' },
    { name: 'Fenty Glow (Rose Gloss)', hex: '#D48592', finish: 'Glossy' },
    { name: 'Plum Berry', hex: '#752946', finish: 'Satin' },
  ],
  Blush: [
    { name: 'Petal Pink', hex: '#E193A0', finish: 'Soft Dew' },
    { name: 'Warm Peach Glow', hex: '#E39782', finish: 'Cream' },
    { name: 'Rosewood Flush', hex: '#B96472', finish: 'Velvet' },
    { name: 'Berry Cheek Tint', hex: '#94435A', finish: 'Sheer' },
  ],
  Foundation: [
    { name: 'Porcelain Warm Neutral', hex: '#F0D3BE', finish: 'Second-Skin' },
    { name: 'Honey Golden Undertone', hex: '#D8A988', finish: 'Satin' },
    { name: 'Toasted Almond', hex: '#BA8763', finish: 'Matte' },
    { name: 'Rich Espresso', hex: '#83543A', finish: 'Luminous' },
  ],
  'Eye Makeup': [
    { name: 'Smoky Espresso & Kohl', hex: '#3A2622', finish: 'Matte' },
    { name: 'Champagne Bronze Shimmer', hex: '#9C734B', finish: 'Shimmer' },
    { name: 'Soft Mauve Plum', hex: '#7C4B5E', finish: 'Satin' },
    { name: 'Burgundy Halo', hex: '#6B243B', finish: 'Velvet' },
  ],
};

function compressPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const max = 640;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(String(reader.result));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const TryOnStudioPage: React.FC = () => {
  const { user, navigate, notify, addToCart } = useStore();
  const [activeLayer, setActiveLayer] = useState<MakeupLayer>('Lipstick');
  const [enabled, setEnabled] = useState<Record<MakeupLayer, boolean>>({
    Lipstick: true,
    Blush: true,
    Foundation: false,
    'Eye Makeup': false,
  });
  const [selectedShades, setSelectedShades] = useState<Record<MakeupLayer, ShadeOption>>({
    Lipstick: MAKEUP_SHADES.Lipstick[0],
    Blush: MAKEUP_SHADES.Blush[0],
    Foundation: MAKEUP_SHADES.Foundation[1],
    'Eye Makeup': MAKEUP_SHADES['Eye Makeup'][1],
  });
  const [intensity, setIntensity] = useState<Record<MakeupLayer, number>>({
    Lipstick: 55,
    Blush: 38,
    Foundation: 25,
    'Eye Makeup': 45,
  });

  // Shade comparison split slider (Compare active layer with a second shade)
  const [compareMode, setCompareMode] = useState(false);
  const [compareShade, setCompareShade] = useState<ShadeOption>(MAKEUP_SHADES.Lipstick[2]);
  const [splitPos, setSplitPos] = useState(50);

  const [photo, setPhoto] = useState<string>('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [looks, setLooks] = useState<SavedTryOnLook[]>([]);
  const [catalogPicks, setCatalogPicks] = useState<Product[]>([]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const loadLooks = async () => {
    if (!user) return;
    const res = await apiRequest<{ looks: SavedTryOnLook[] }>('/tryon/looks');
    setLooks(res.looks);
  };

  useEffect(() => {
    loadLooks().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    const queryMap: Record<MakeupLayer, string> = {
      Lipstick: 'lipstick',
      Blush: 'blush',
      Foundation: 'foundation',
      'Eye Makeup': 'eyeliner',
    };
    apiRequest<{ products: Product[] }>(`/products?category=makeup&q=${encodeURIComponent(queryMap[activeLayer])}`)
      .then((r) => setCatalogPicks((r.products || []).slice(0, 4)))
      .catch(() => {});
  }, [activeLayer]);

  useEffect(() => {
    // Keep comparison shade synced within the active layer's options
    const opts = MAKEUP_SHADES[activeLayer];
    const current = selectedShades[activeLayer];
    const alt = opts.find((o) => o.name !== current.name) || opts[0];
    setCompareShade(alt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLayer]);

  const startCamera = async () => {
    setCameraError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera access is not available in this browser environment. You can upload a face photo instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      window.requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch (err) {
      setCameraError(
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Camera permission was declined. Please allow camera access or upload a face photo.'
          : 'Unable to open camera here. You can upload a face photo to preview shades.',
      );
    }
  };

  const captureCameraFrame = () => {
    const vid = videoRef.current;
    if (!vid || !vid.videoWidth) return;
    const max = 640;
    const scale = Math.min(1, max / Math.max(vid.videoWidth, vid.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(vid.videoWidth * scale);
    canvas.height = Math.round(vid.videoHeight * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    // Mirror horizontally to match front selfie feed
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
    setPhoto(canvas.toDataURL('image/jpeg', 0.82));
    stopCamera();
    notify('Captured portrait photo into Virtual Try-On canvas.');
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      stopCamera();
      const url = await compressPhoto(file);
      setPhoto(url);
      notify('Face photo loaded into Virtual Try-On Studio.');
    } catch {
      notify('Unable to load that image file.', 'error');
    }
  };

  const handleReset = () => {
    stopCamera();
    setPhoto('');
    setCameraError('');
    setEnabled({ Lipstick: true, Blush: false, Foundation: false, 'Eye Makeup': false });
    setSelectedShades({
      Lipstick: MAKEUP_SHADES.Lipstick[0],
      Blush: MAKEUP_SHADES.Blush[0],
      Foundation: MAKEUP_SHADES.Foundation[1],
      'Eye Makeup': MAKEUP_SHADES['Eye Makeup'][1],
    });
    setIntensity({ Lipstick: 55, Blush: 38, Foundation: 25, 'Eye Makeup': 45 });
    setCompareMode(false);
    setSplitPos(50);
    notify('Try-On Studio reset.', 'info');
  };

  const handleSaveLook = async () => {
    if (!user) {
      notify('Please sign in to save try-on looks.', 'info');
      navigate({ page: 'auth', mode: 'login' });
      return;
    }
    const activeShade = selectedShades[activeLayer];
    const summaryParts = (Object.keys(enabled) as MakeupLayer[])
      .filter((k) => enabled[k])
      .map((k) => `${k}: ${selectedShades[k].name}`);

    try {
      await apiRequest('/tryon/looks', {
        method: 'POST',
        body: JSON.stringify({
          category: 'Makeup',
          itemName: summaryParts.join(' · ') || activeLayer,
          shadeName: activeShade.name,
          shadeHex: activeShade.hex,
          photoDataUrl: photo || undefined,
          linkedProductId: catalogPicks[0]?.id,
        }),
      });
      notify(`Saved look "${activeShade.name}" to your Saved Looks gallery.`);
      await loadLooks();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save look.', 'error');
    }
  };

  const previewImg = photo || DEFAULT_PORTRAIT;
  const activeShade = selectedShades[activeLayer];

  const renderMakeupOverlays = (overrideForActive?: ShadeOption) => {
    const lip = activeLayer === 'Lipstick' && overrideForActive ? overrideForActive : selectedShades.Lipstick;
    const blush = activeLayer === 'Blush' && overrideForActive ? overrideForActive : selectedShades.Blush;
    const foundation = activeLayer === 'Foundation' && overrideForActive ? overrideForActive : selectedShades.Foundation;
    const eye = activeLayer === 'Eye Makeup' && overrideForActive ? overrideForActive : selectedShades['Eye Makeup'];

    return (
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        {enabled.Foundation && (
          <div
            className="absolute inset-0 transition-colors duration-200"
            style={{
              background: `radial-gradient(ellipse 46% 52% at 50% 48%, ${foundation.hex} 0%, transparent 72%)`,
              opacity: (intensity.Foundation / 100) * 0.55,
              mixBlendMode: 'soft-light',
            }}
          />
        )}
        {enabled['Eye Makeup'] && (
          <>
            <div
              className="absolute transition-colors duration-200"
              style={{
                left: '33%',
                top: '34%',
                width: '14%',
                height: '6%',
                borderRadius: '999px',
                background: `radial-gradient(ellipse, ${eye.hex} 0%, transparent 72%)`,
                opacity: (intensity['Eye Makeup'] / 100) * 0.85,
                mixBlendMode: 'multiply',
                filter: 'blur(4px)',
              }}
            />
            <div
              className="absolute transition-colors duration-200"
              style={{
                left: '53%',
                top: '34%',
                width: '14%',
                height: '6%',
                borderRadius: '999px',
                background: `radial-gradient(ellipse, ${eye.hex} 0%, transparent 72%)`,
                opacity: (intensity['Eye Makeup'] / 100) * 0.85,
                mixBlendMode: 'multiply',
                filter: 'blur(4px)',
              }}
            />
          </>
        )}
        {enabled.Blush && (
          <>
            <div
              className="absolute transition-colors duration-200"
              style={{
                left: '28%',
                top: '46%',
                width: '18%',
                height: '12%',
                borderRadius: '999px',
                background: `radial-gradient(circle, ${blush.hex} 0%, transparent 72%)`,
                opacity: (intensity.Blush / 100) * 0.8,
                mixBlendMode: 'multiply',
                filter: 'blur(8px)',
              }}
            />
            <div
              className="absolute transition-colors duration-200"
              style={{
                left: '54%',
                top: '46%',
                width: '18%',
                height: '12%',
                borderRadius: '999px',
                background: `radial-gradient(circle, ${blush.hex} 0%, transparent 72%)`,
                opacity: (intensity.Blush / 100) * 0.8,
                mixBlendMode: 'multiply',
                filter: 'blur(8px)',
              }}
            />
          </>
        )}
        {enabled.Lipstick && (
          <div
            className="absolute transition-colors duration-200"
            style={{
              left: '41%',
              top: '59%',
              width: '18%',
              height: '8%',
              borderRadius: '999px',
              background: `radial-gradient(ellipse at 50% 45%, ${lip.hex} 20%, transparent 76%)`,
              opacity: (intensity.Lipstick / 100) * 0.92,
              mixBlendMode: 'multiply',
              filter: 'blur(3px)',
            }}
          />
        )}
      </div>
    );
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <BackButton label="Back" currentPageLabel="Virtual Try-On Studio" />

      <header className="pb-6 border-b border-[#E8E1DC] space-y-3">
        <p className="text-xs font-medium tracking-[0.16em] text-[#B78478]">Interactive Beauty Try-On</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#231C1E]">
          Virtual Try-On Studio
        </h1>
        <div className="inline-flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#FDF5F7] border border-[#E8C8D1] text-xs text-[#6B243B] max-w-3xl">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            <strong>Browser Color Overlay Preview:</strong> Upload a face portrait or capture a photo using your camera to test lipstick, blush, foundation, and eye makeup shades with side-by-side comparison. Real-time 3D AR facial landmark tracking requires integrating an external AI beauty SDK.
          </p>
        </div>
      </header>

      {/* Makeup Category Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['Lipstick', 'Blush', 'Foundation', 'Eye Makeup'] as MakeupLayer[]).map((layer) => (
            <button
              key={layer}
              type="button"
              onClick={() => {
                setActiveLayer(layer);
                setEnabled((prev) => ({ ...prev, [layer]: true }));
              }}
              className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors ${
                activeLayer === layer
                  ? 'bg-[#6B243B] border-[#6B243B] text-white'
                  : 'bg-white border-[#E8E1DC] text-[#5C5053] hover:text-[#231C1E]'
              }`}
            >
              {layer}
              {enabled[layer] ? ' · On' : ''}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setCompareMode((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium border transition-colors ${
            compareMode
              ? 'bg-[#231C1E] border-[#231C1E] text-white'
              : 'bg-white border-[#E8E1DC] text-[#231C1E] hover:border-[#6B243B]'
          }`}
        >
          <Columns2 className="w-3.5 h-3.5" />
          <span>{compareMode ? 'Compare Mode: On' : 'Compare Shades'}</span>
        </button>
      </div>

      {/* Main Canvas + Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Camera / Photo Canvas */}
        <div className="lg:col-span-7 space-y-3">
          <div className="bg-[#F4F0ED] border border-[#E8E1DC] rounded-3xl overflow-hidden relative aspect-[4/5] sm:aspect-[4/3]">
            {cameraActive ? (
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover -scale-x-100"
              />
            ) : compareMode ? (
              <div className="relative w-full h-full">
                {/* Base / Left Shade */}
                <img
                  src={resolveAssetUrl(previewImg)}
                  alt="Shade A comparison preview"
                  className="w-full h-full object-cover object-[50%_20%]"
                />
                {renderMakeupOverlays(activeShade)}

                {/* Right Clipped Shade B */}
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 0 0 ${splitPos}%)` }}
                >
                  <img
                    src={resolveAssetUrl(previewImg)}
                    alt="Shade B comparison preview"
                    className="w-full h-full object-cover object-[50%_20%]"
                  />
                  {renderMakeupOverlays(compareShade)}
                </div>

                {/* Split Line */}
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 w-0.5 bg-white shadow-md pointer-events-none"
                  style={{ left: `${splitPos}%` }}
                />

                <div className="absolute top-4 left-4 right-4 flex justify-between text-[11px] font-medium text-white pointer-events-none">
                  <span className="px-3 py-1 rounded-full bg-[#1C1416]/75 backdrop-blur-sm">
                    Left: {activeShade.name}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#1C1416]/75 backdrop-blur-sm">
                    Right: {compareShade.name}
                  </span>
                </div>
              </div>
            ) : (
              <>
                <img
                  src={resolveAssetUrl(previewImg)}
                  alt="Virtual try-on portrait preview"
                  className="w-full h-full object-cover object-[50%_20%]"
                />
                {renderMakeupOverlays()}
              </>
            )}

            {/* Top Active Status Strip */}
            {!compareMode && (
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none">
                <span className="px-3 py-1 rounded-full bg-[#1C1416]/75 backdrop-blur-sm text-[11px] font-medium text-[#FCFBF9]">
                  {cameraActive ? 'Live Camera Feed' : `${activeLayer}: ${activeShade.name}`}
                </span>
                <span
                  className="w-6 h-6 rounded-full border-2 border-white shadow"
                  style={{ backgroundColor: activeShade.hex }}
                />
              </div>
            )}

            {/* Bottom Controls */}
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center gap-2">
              {!cameraActive ? (
                <button
                  type="button"
                  onClick={startCamera}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6B243B] text-white text-xs font-medium shadow-sm hover:bg-[#541B2D]"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Use Camera</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={captureCameraFrame}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6B243B] text-white text-xs font-medium shadow-sm hover:bg-[#541B2D]"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Capture Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/95 text-[#231C1E] text-xs font-medium shadow-sm"
                  >
                    <VideoOff className="w-3.5 h-3.5" />
                    <span>Stop Camera</span>
                  </button>
                </>
              )}

              <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/95 text-[#231C1E] text-xs font-medium cursor-pointer shadow-sm hover:bg-white">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photo</span>
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/95 text-[#231C1E] text-xs font-medium shadow-sm hover:bg-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {cameraError && (
            <p className="text-xs text-[#6B243B] bg-[#FDF5F7] border border-[#E8C8D1] rounded-xl px-4 py-2.5">
              {cameraError}
            </p>
          )}

          {compareMode && !cameraActive && (
            <div className="bg-white border border-[#E8E1DC] rounded-2xl p-4 space-y-2">
              <div className="flex justify-between text-xs text-[#5C5053]">
                <span>Comparison Divider</span>
                <span className="tabular-nums">{splitPos}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={90}
                value={splitPos}
                onChange={(e) => setSplitPos(Number(e.target.value))}
                className="w-full accent-[#6B243B]"
              />
            </div>
          )}
        </div>

        {/* Right: Shade & Layer Controls */}
        <div className="lg:col-span-5 bg-white border border-[#E8E1DC] rounded-3xl p-6 sm:p-7 space-y-6">
          {/* Active Layer Toggle */}
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E8E1DC]">
            <div>
              <p className="text-xs text-[#B78478] font-medium">{activeLayer} Shade Studio</p>
              <h2 className="font-serif text-2xl font-semibold text-[#231C1E]">{activeShade.name}</h2>
              {activeShade.finish && (
                <p className="text-xs text-[#5C5053]">Finish: {activeShade.finish}</p>
              )}
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#231C1E] cursor-pointer">
              <input
                type="checkbox"
                checked={enabled[activeLayer]}
                onChange={(e) => setEnabled((prev) => ({ ...prev, [activeLayer]: e.target.checked }))}
                className="accent-[#6B243B]"
              />
              <span>Visible</span>
            </label>
          </div>

          {/* Primary Shade Swatches */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#231C1E]">Select {activeLayer} Shade</p>
            <div className="flex flex-wrap gap-2.5">
              {MAKEUP_SHADES[activeLayer].map((s) => {
                const isSelected = activeShade.name === s.name;
                return (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => {
                      setSelectedShades((prev) => ({ ...prev, [activeLayer]: s }));
                      setEnabled((prev) => ({ ...prev, [activeLayer]: true }));
                    }}
                    title={s.name}
                    aria-label={s.name}
                    className={`flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border text-xs transition-colors ${
                      isSelected
                        ? 'border-[#6B243B] bg-[#FDF5F7] text-[#6B243B] font-medium'
                        : 'border-[#E8E1DC] bg-white text-[#5C5053] hover:border-[#B78478]'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/10 shrink-0"
                      style={{ backgroundColor: s.hex }}
                    />
                    <span className="truncate max-w-[140px]">{s.name.split(' (')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comparison Shade B Picker when Compare Mode is On */}
          {compareMode && (
            <div className="space-y-2.5 pt-2 border-t border-[#E8E1DC]">
              <p className="text-xs font-semibold text-[#231C1E]">Compare With Shade (Right Side)</p>
              <div className="flex flex-wrap gap-2">
                {MAKEUP_SHADES[activeLayer].map((s) => (
                  <button
                    key={`cmp-${s.name}`}
                    type="button"
                    onClick={() => setCompareShade(s)}
                    className={`w-7 h-7 rounded-full border-2 transition-transform ${
                      compareShade.name === s.name
                        ? 'border-[#231C1E] scale-110'
                        : 'border-white ring-1 ring-[#E8E1DC]'
                    }`}
                    style={{ backgroundColor: s.hex }}
                    title={s.name}
                    aria-label={`Compare with ${s.name}`}
                  />
                ))}
              </div>
              <p className="text-xs text-[#5C5053]">Comparing: {activeShade.name.split(' (')[0]} vs {compareShade.name.split(' (')[0]}</p>
            </div>
          )}

          {/* Intensity Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[#231C1E]">{activeLayer} Pigment Opacity</span>
              <span className="tabular-nums text-[#5C5053]">{intensity[activeLayer]}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={95}
              value={intensity[activeLayer]}
              onChange={(e) =>
                setIntensity((prev) => ({ ...prev, [activeLayer]: Number(e.target.value) }))
              }
              className="w-full accent-[#6B243B]"
            />
          </div>

          {/* Active Layer Summary Chips */}
          <div className="bg-[#FCFBF9] border border-[#E8E1DC] rounded-xl p-3.5 space-y-2">
            <p className="text-[11px] font-semibold text-[#231C1E]">Active Look Combination</p>
            <div className="flex flex-wrap gap-2 text-[11px] text-[#5C5053]">
              {(Object.keys(enabled) as MakeupLayer[]).map((k) =>
                enabled[k] ? (
                  <span key={k} className="inline-flex items-center gap-1.5 bg-white border border-[#E8E1DC] px-2.5 py-1 rounded-md">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: selectedShades[k].hex }} />
                    <span>{k}: {selectedShades[k].name.split(' (')[0]}</span>
                  </span>
                ) : null,
              )}
            </div>
          </div>

          {/* Save & Reset Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={handleSaveLook}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#6B243B] text-white text-xs font-medium hover:bg-[#541B2D]"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Look</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-5 py-3 rounded-full border border-[#E8E1DC] text-[#5C5053] text-xs font-medium hover:border-[#6B243B] hover:text-[#6B243B]"
            >
              Reset All
            </button>
          </div>
        </div>
      </div>

      {/* Matching Products Strip */}
      {catalogPicks.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-[#E8E1DC]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#231C1E]">
              Shop Matching {activeLayer} Picks
            </h2>
            <button
              type="button"
              onClick={() => navigate({ page: 'catalog', category: 'makeup' })}
              className="text-xs font-medium text-[#6B243B] hover:underline"
            >
              Browse All Makeup →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {catalogPicks.map((p) => (
              <div key={p.id} className="bg-white border border-[#E8E1DC] rounded-2xl p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-[11px] text-[#5C5053]">{p.brandName} · {p.finish || p.subcategory}</p>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'product', id: p.slug })}
                    className="font-serif text-lg font-semibold text-[#231C1E] hover:text-[#6B243B] text-left leading-snug"
                  >
                    {p.name}
                  </button>
                  {p.shades && p.shades.length > 0 && (
                    <div className="flex items-center gap-1 pt-1">
                      {p.shades.slice(0, 6).map((sh) => (
                        <span
                          key={sh.name}
                          title={sh.name}
                          className="w-3.5 h-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: sh.hex }}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E8E1DC]">
                  <span className="text-sm font-semibold tabular-nums text-[#231C1E]">{formatINR(p.price)}</span>
                  <button
                    type="button"
                    onClick={() => addToCart(p, p.variants?.[0])}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#6B243B] text-white text-[11px] font-medium hover:bg-[#541B2D]"
                  >
                    <ShoppingBag className="w-3 h-3" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Saved Looks Gallery */}
      <section className="space-y-4 pt-6 border-t border-[#E8E1DC]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#6B243B]" />
          <h2 className="font-serif text-3xl font-semibold text-[#231C1E]">Saved Looks Gallery</h2>
        </div>
        {!user ? (
          <p className="text-sm text-[#5C5053]">Sign in to save your favourite makeup shade combinations.</p>
        ) : looks.length === 0 ? (
          <p className="text-sm text-[#5C5053]">No saved looks yet. Pick a shade above and tap Save Look.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {looks.map((look) => (
              <article key={look.id} className="bg-white border border-[#E8E1DC] rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-[#B78478]">{look.category}</span>
                  <span className="w-5 h-5 rounded-full border border-[#E8E1DC]" style={{ backgroundColor: look.shadeHex }} />
                </div>
                {look.photoDataUrl && (
                  <img src={look.photoDataUrl} alt={look.itemName} className="w-full h-32 object-cover rounded-xl" />
                )}
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#231C1E] line-clamp-2">{look.itemName}</h3>
                  <p className="text-xs text-[#5C5053] mt-0.5">Lead Shade: {look.shadeName}</p>
                </div>
                <div className="flex justify-end pt-2 border-t border-[#E8E1DC]">
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/tryon/looks/${look.id}`, { method: 'DELETE' });
                      await loadLooks();
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#8A7D80] hover:text-[#6B243B]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
