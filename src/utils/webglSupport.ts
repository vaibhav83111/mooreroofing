export interface DeviceCapabilities {
  hasWebGL: boolean;
  prefersReducedMotion: boolean;
  isMobile: boolean;
  isLowPower: boolean;
  recommendedDpr: [number, number];
}

export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl2 = canvas.getContext('webgl2');
    if (gl2) return true;
    const gl1 =
      canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return Boolean(gl1);
  } catch {
    return false;
  }
}

export function getDeviceCapabilities(): DeviceCapabilities {
  if (typeof window === 'undefined') {
    return {
      hasWebGL: false,
      prefersReducedMotion: false,
      isMobile: false,
      isLowPower: false,
      recommendedDpr: [1, 1.5],
    };
  }

  const hasWebGL = detectWebGLSupport();
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const isMobile = window.innerWidth < 768;

  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;
  const isLowPower = cores <= 2 || mem <= 2;

  const recommendedDpr: [number, number] = isMobile
    ? [1, 1.2]
    : isLowPower
      ? [1, 1.2]
      : [1, 1.5];

  return {
    hasWebGL,
    prefersReducedMotion,
    isMobile,
    isLowPower,
    recommendedDpr,
  };
}
