import {useCallback, useEffect, useRef, useState} from 'react';
import type {ChangeEvent} from 'react';
import {
  AlertCircle,
  Camera,
  ImagePlus,
  Loader2,
  RefreshCw,
  SwitchCamera,
  X,
  Zap,
} from 'lucide-react';
import {APP_IMAGES, DEFAULT_ANALYSIS, formatUzDate, urlToBase64} from '../data';
import type {TreeAnalysis} from '../types';
import {SafeImage} from './BrandMark';

interface ScannerViewProps {
  onClose: () => void;
  onAnalysisReady: (analysis: TreeAnalysis) => void;
}

const SAMPLE_TREES = [
  {id: 'shaftoli', label: 'Shaftoli daraxti (~ 5 yosh)', image: APP_IMAGES.peachTree},
  {id: 'olma', label: 'Olma daraxti (~ 7 yosh)', image: APP_IMAGES.prunedTree},
];

function getCameraErrorMessage(err: unknown): string {
  const name = err instanceof DOMException ? err.name : '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Kameraga ruxsat berilmagan. Brauzer sozlamasidan kameraga ruxsat bering yoki quyidagi "Kamera orqali olish" tugmasini bosing.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'Qurilmada kamera topilmadi. Galereyadan surat yuklashingiz yoki "Kamera orqali olish" tugmasidan foydalanishingiz mumkin.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Kamera boshqa ilova tomonidan band qilingan. Uni yopib qayta urinib ko‘ring.';
  }
  return 'Jonli kamerani ishga tushirib bo‘lmadi. "Kamera orqali olish" yoki galereyadan surat tanlang.';
}

export function ScannerView({onClose, onAnalysisReady}: ScannerViewProps) {
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [sampleIndex, setSampleIndex] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string>(SAMPLE_TREES[0].image);
  const [treeHint, setTreeHint] = useState<string>(SAMPLE_TREES[0].label);
  const [useCamera, setUseCamera] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [flashOn, setFlashOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeStream, setActiveStream] = useState<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setActiveStream(null);
    setUseCamera(false);
    setCameraReady(false);
    setCameraLoading(false);
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  // Safely attach MediaStream whenever <video> element is mounted
  useEffect(() => {
    const video = videoRef.current;
    if (!useCamera || !activeStream || !video) return;

    video.srcObject = activeStream;
    const handleReady = () => setCameraReady(true);

    video.addEventListener('loadeddata', handleReady);
    video.addEventListener('playing', handleReady);

    video.play().catch((err) => {
      console.warn('Video play failed:', err);
    });

    if (video.readyState >= 2 && video.videoWidth > 0) {
      setCameraReady(true);
    }

    return () => {
      video.removeEventListener('loadeddata', handleReady);
      video.removeEventListener('playing', handleReady);
    };
  }, [useCamera, activeStream]);

  // Apply real torch when supported on mobile rear cameras
  useEffect(() => {
    const track = streamRef.current?.getVideoTracks?.()[0];
    if (!track) return;
    const caps = typeof track.getCapabilities === 'function' ? track.getCapabilities() : null;
    if (caps && 'torch' in caps) {
      track
        .applyConstraints({advanced: [{torch: flashOn} as MediaTrackConstraintSet]})
        .catch(() => {});
    }
  }, [flashOn, activeStream]);

  const startLiveCamera = async (desiredFacing: 'environment' | 'user' = facingMode) => {
    setErrorMsg(null);

    if (!window.isSecureContext) {
      setErrorMsg(
        'Kamera faqat xavfsiz HTTPS havolada ishlaydi. Quyidagi "Kamera orqali olish" tugmasidan foydalaning.',
      );
      return;
    }

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      setErrorMsg(
        'Brauzeringiz jonli kamerani qo‘llab-quvvatlamaydi. "Kamera orqali olish" tugmasini bosing.',
      );
      return;
    }

    setCameraLoading(true);
    setCameraReady(false);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: {ideal: desiredFacing},
            width: {ideal: 1280},
            height: {ideal: 1600},
          },
          audio: false,
        });
      } catch (firstErr) {
        const firstName = firstErr instanceof DOMException ? firstErr.name : '';
        if (firstName === 'NotAllowedError' || firstName === 'PermissionDeniedError') {
          throw firstErr;
        }
        // Fallback for desktops or single-camera devices
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      streamRef.current = stream;
      setFacingMode(desiredFacing);
      setTreeHint('');
      setActiveStream(stream);
      setUseCamera(true);
    } catch (err) {
      setErrorMsg(getCameraErrorMessage(err));
      setUseCamera(false);
      setActiveStream(null);
    } finally {
      setCameraLoading(false);
    }
  };

  const toggleLiveCamera = () => {
    if (useCamera) {
      stopCamera();
      setPreviewUrl(SAMPLE_TREES[sampleIndex].image);
      setTreeHint(SAMPLE_TREES[sampleIndex].label);
      return;
    }
    void startLiveCamera(facingMode);
  };

  const flipCamera = () => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
    void startLiveCamera(nextFacing);
  };

  const handleFilePick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    stopCamera();
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (dataUrl) {
        setPreviewUrl(dataUrl);
        setTreeHint('');
      }
    };
    reader.onerror = () => {
      setErrorMsg('Rasmni o‘qib bo‘lmadi. Boshqa rasm tanlab ko‘ring.');
    };
    reader.readAsDataURL(file);
  };

  const captureCurrentImage = async (): Promise<{
    base64: string;
    mimeType: string;
    displayUrl: string;
  }> => {
    if (useCamera && videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
        throw new Error('Kamera tasviri hali tayyor emas. Bir soniya kutib qayta bosing.');
      }

      const maxSide = 1280;
      const scale = Math.min(1, maxSide / Math.max(video.videoWidth, video.videoHeight));
      const targetW = Math.max(1, Math.round(video.videoWidth * scale));
      const targetH = Math.max(1, Math.round(video.videoHeight * scale));

      const canvas = canvasRef.current;
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Rasmga olib bo‘lmadi. Qayta urinib ko‘ring.');
      }
      ctx.drawImage(video, 0, 0, targetW, targetH);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      stopCamera();
      setPreviewUrl(dataUrl);
      return {base64: dataUrl, mimeType: 'image/jpeg', displayUrl: dataUrl};
    }

    const {base64, mimeType} = await urlToBase64(previewUrl);
    return {base64, mimeType, displayUrl: previewUrl};
  };

  const runAnalysis = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const {base64, mimeType, displayUrl} = await captureCurrentImage();
      const response = await fetch('/api/analyze-tree', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          imageBase64: base64,
          mimeType,
          treeHint: treeHint || undefined,
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.analysis) {
        throw new Error(payload.error || 'AI tahlilini bajarib bo‘lmadi.');
      }

      const ai = payload.analysis;
      onAnalysisReady({
        id: `analysis-${Date.now()}`,
        imageUrl: displayUrl,
        species: ai.species || 'Mevali daraxt',
        estimatedAge: ai.estimatedAge || '5 yosh',
        healthLabel: ai.healthLabel || 'E’tibor kerak',
        summary: ai.summary || '',
        primaryWarningTitle: ai.primaryWarningTitle || 'Shoxlarni ko‘zdan kechiring',
        primaryWarningText: ai.primaryWarningText || '',
        recommendedSeason: ai.recommendedSeason || 'Erta bahor',
        markers:
          Array.isArray(ai.markers) && ai.markers.length > 0
            ? ai.markers
            : DEFAULT_ANALYSIS.markers,
        pruningSteps:
          Array.isArray(ai.pruningSteps) && ai.pruningSteps.length > 0
            ? ai.pruningSteps
            : DEFAULT_ANALYSIS.pruningSteps,
        analyzedAt: formatUzDate(),
        isAiGenerated: true,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Tahlil jarayonida xatolik yuz berdi. Qayta urinib ko‘ring.',
      );
    } finally {
      setLoading(false);
    }
  };

  const cycleSample = () => {
    stopCamera();
    setErrorMsg(null);
    const nextIdx = (sampleIndex + 1) % SAMPLE_TREES.length;
    setSampleIndex(nextIdx);
    setPreviewUrl(SAMPLE_TREES[nextIdx].image);
    setTreeHint(SAMPLE_TREES[nextIdx].label);
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#0D1E13] text-white lg:min-h-[100dvh] lg:bg-[#F4F8F4] lg:p-8 lg:text-[#112418]">
      <canvas ref={canvasRef} className="hidden" />
      {/* Gallery picker */}
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFilePick}
        className="hidden"
      />
      {/* Native device camera fallback (works on iOS/Android & WebViews even when getUserMedia is restricted) */}
      <input
        ref={nativeCameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFilePick}
        className="hidden"
      />

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col lg:grid lg:grid-cols-12 lg:items-center lg:gap-8">
        {/* Camera / Image Viewfinder */}
        <div className="relative flex min-h-[100dvh] flex-1 flex-col overflow-hidden bg-[#0D1E13] lg:col-span-7 lg:min-h-[640px] lg:rounded-3xl lg:shadow-xl">
          {useCamera ? (
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className={`absolute inset-0 h-full w-full object-cover ${flashOn ? 'brightness-115' : ''}`}
            />
          ) : (
            <SafeImage
              src={previewUrl}
              alt="Skaner qilinayotgan daraxt"
              className={`absolute inset-0 h-full w-full object-cover transition-all ${
                flashOn ? 'brightness-115' : ''
              }`}
              fallbackLabel="Daraxt surati"
            />
          )}

          {/* Soft vignette */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/75" />

          {/* Subtle scanning grid when loading */}
          {loading && (
            <div className="pointer-events-none absolute inset-0 scan-grid">
              <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#36E575] to-transparent shadow-[0_0_24px_#36E575] animate-scan-sweep" />
            </div>
          )}

          {/* Top Controls */}
          <div className="relative z-10 flex items-center justify-between gap-2 px-4 pt-5 pt-safe">
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              aria-label="Yopish"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/65"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2">
              {useCamera && (
                <button
                  type="button"
                  onClick={flipCamera}
                  disabled={cameraLoading || loading}
                  aria-label="Kamerani almashtirish"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/65 disabled:opacity-50"
                >
                  <SwitchCamera className="h-5 w-5" />
                </button>
              )}

              <button
                type="button"
                onClick={toggleLiveCamera}
                disabled={cameraLoading || loading}
                aria-label={useCamera ? 'Kamerani o‘chirish' : 'Jonli kamerani yoqish'}
                className={`flex h-11 items-center gap-2 rounded-full px-4 text-xs font-semibold backdrop-blur-md transition-colors disabled:opacity-60 whitespace-nowrap ${
                  useCamera
                    ? 'bg-[#158D43] text-white hover:bg-[#127036]'
                    : 'bg-black/45 text-white hover:bg-black/65'
                }`}
              >
                {cameraLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Camera className="h-4 w-4" />
                )}
                <span>
                  {cameraLoading
                    ? 'Ochilyapti...'
                    : useCamera
                      ? 'Kamera yoniq'
                      : 'Kamerani yoqish'}
                </span>
              </button>
            </div>
          </div>

          {/* Center AR Framing Corners */}
          <div className="pointer-events-none relative z-10 flex flex-1 flex-col items-center justify-center px-8 py-6">
            <div className="relative flex h-64 w-64 max-w-[78%] items-end justify-center pb-5 sm:h-80 sm:w-80">
              <span className="absolute top-0 left-0 h-11 w-11 rounded-tl-2xl border-t-4 border-l-4 border-white/95" />
              <span className="absolute top-0 right-0 h-11 w-11 rounded-tr-2xl border-t-4 border-r-4 border-white/95" />
              <span className="absolute bottom-0 left-0 h-11 w-11 rounded-bl-2xl border-b-4 border-l-4 border-white/95" />
              <span className="absolute right-0 bottom-0 h-11 w-11 rounded-br-2xl border-r-4 border-b-4 border-white/95" />

              {useCamera && !cameraReady && (
                <div className="rounded-xl bg-black/55 px-4 py-2 text-center backdrop-blur-md">
                  <p className="text-xs font-medium text-white">Kamera tasviri yuklanmoqda...</p>
                </div>
              )}

              {!useCamera && treeHint && (
                <div className="rounded-xl bg-black/55 px-4 py-2 text-center backdrop-blur-md">
                  <p className="font-display text-sm font-semibold text-white sm:text-base">
                    {treeHint}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Error Banner with instant native camera fallback */}
          {errorMsg && (
            <div className="relative z-20 mx-4 mb-3 flex flex-col gap-2.5 rounded-2xl bg-[#3B1212]/92 px-4 py-3 text-sm text-[#FECACA] backdrop-blur-md">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F87171]" />
                <p className="leading-snug">{errorMsg}</p>
              </div>
              <button
                type="button"
                onClick={() => nativeCameraInputRef.current?.click()}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-xs font-semibold text-[#0F2A1A] hover:bg-[#EFFAF2]"
              >
                <Camera className="h-4 w-4 text-[#158D43]" />
                <span>Telefon kamerasi bilan rasmga olish</span>
              </button>
            </div>
          )}

          {/* Bottom Shutter Controls */}
          <div className="relative z-10 flex flex-col items-center gap-3 px-6 pb-8 pt-2 pb-safe">
            <div className="flex w-full items-center justify-around">
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                disabled={loading}
                aria-label="Galereyadan rasm tanlash"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-colors hover:bg-white/30 disabled:opacity-50"
              >
                <ImagePlus className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={runAnalysis}
                disabled={loading || (useCamera && !cameraReady)}
                aria-label={useCamera ? 'Suratga olib tahlil qilish' : 'AI bilan tahlil qilish'}
                className="flex h-[76px] w-[76px] items-center justify-center rounded-full border-4 border-white/90 bg-white/25 p-1 shadow-xl transition-transform active:scale-95 disabled:opacity-60"
              >
                <span className="flex h-full w-full items-center justify-center rounded-full bg-white text-[#158D43]">
                  {loading ? <Loader2 className="h-7 w-7 animate-spin" /> : null}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setFlashOn((prev) => !prev)}
                disabled={loading}
                aria-label="Yorug‘likni sozlash"
                className={`flex h-12 w-12 items-center justify-center rounded-full backdrop-blur-md transition-colors disabled:opacity-50 ${
                  flashOn ? 'bg-[#F5C542] text-[#112418]' : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                <Zap className="h-5 w-5" />
              </button>
            </div>

            {!useCamera && (
              <button
                type="button"
                onClick={() => nativeCameraInputRef.current?.click()}
                disabled={loading}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-white/15 px-4 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/25 disabled:opacity-50 lg:hidden"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Kamera orqali olish</span>
              </button>
            )}
          </div>
        </div>

        {/* Desktop Side Instructions & Sample Switcher */}
        <div className="hidden flex-col gap-5 lg:col-span-5 lg:flex">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#0F2A1A]">
              Daraxt skaneri
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#4E6A58]">
              O‘zingizning daraxt suratingizni yuklang, kamerani yoqing yoki tayyor namunalardan
              birini AI yordamida tahlil qiling.
            </p>
          </div>

          <div className="rounded-3xl border border-[#112418]/[0.07] bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-[#0F2A1A]">Namuna daraxtlar</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {SAMPLE_TREES.map((sample, idx) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    stopCamera();
                    setErrorMsg(null);
                    setSampleIndex(idx);
                    setPreviewUrl(sample.image);
                    setTreeHint(sample.label);
                  }}
                  className={`overflow-hidden rounded-2xl border-2 text-left transition-all ${
                    !useCamera && previewUrl === sample.image
                      ? 'border-[#158D43] bg-[#EFFAF2]'
                      : 'border-transparent bg-[#F4F8F4] hover:border-[#CBE5D2]'
                  }`}
                >
                  <SafeImage
                    src={sample.image}
                    alt={sample.label}
                    className="h-24 w-full object-cover"
                  />
                  <p className="truncate px-2.5 py-2 text-xs font-semibold text-[#0F2A1A]">
                    {sample.label.split(' (')[0]}
                  </p>
                </button>
              ))}
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={runAnalysis}
                disabled={loading || (useCamera && !cameraReady)}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#158D43] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#127036] disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>AI tahlil qilmoqda...</span>
                  </>
                ) : (
                  <>
                    <Camera className="h-4 w-4" />
                    <span>{useCamera ? 'Suratga olib tahlil qilish' : 'AI bilan tahlil qilish'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                disabled={loading}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#112418]/12 bg-white px-4 text-sm font-semibold text-[#1E3B28] transition-colors hover:bg-[#F4F8F4] disabled:opacity-50"
              >
                <ImagePlus className="h-4 w-4" />
                <span>O‘z rasmingizni yuklash</span>
              </button>

              <button
                type="button"
                onClick={cycleSample}
                disabled={loading}
                className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-[#54705E] hover:bg-[#EFFAF2] hover:text-[#127036]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Boshqa namuna</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAnalysisReady(DEFAULT_ANALYSIS)}
            className="text-left text-xs font-medium text-[#54705E] underline-offset-4 hover:text-[#127036] hover:underline"
          >
            Namuna tahlil natijasini ko‘rish
          </button>
        </div>
      </div>
    </div>
  );
}
