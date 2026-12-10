export const logoMotionStorageKey = "pde.preferences.logoMotion.v1";
export const logoMotionChoices = ["active", "inactive"] as const;
export type LogoMotionPreference = (typeof logoMotionChoices)[number];

const logoMotionEvent = "pde:logo-motion-change";
let memoryPreference: LogoMotionPreference = "active";

export function parseLogoMotion(value: string | null | undefined): LogoMotionPreference {
  return value === "inactive" ? "inactive" : "active";
}

export const serverLogoMotion = (): LogoMotionPreference => "active";

export function currentLogoMotion(): LogoMotionPreference {
  if (typeof window === "undefined") return "active";
  try {
    const stored = window.localStorage.getItem(logoMotionStorageKey);
    if (stored === null) return memoryPreference;
    const parsed = parseLogoMotion(stored);
    memoryPreference = parsed;
    return parsed;
  } catch {
    return memoryPreference;
  }
}

export function subscribeLogoMotion(onChange: () => void) {
  function fromStorage(event: StorageEvent) {
    try {
      if (event.storageArea !== window.localStorage) return;
    } catch {
      return;
    }
    if (event.key !== logoMotionStorageKey && event.key !== null) return;
    memoryPreference = parseLogoMotion(event.newValue);
    onChange();
  }
  window.addEventListener(logoMotionEvent, onChange);
  window.addEventListener("storage", fromStorage);
  return () => {
    window.removeEventListener(logoMotionEvent, onChange);
    window.removeEventListener("storage", fromStorage);
  };
}

export function setLogoMotion(preference: LogoMotionPreference) {
  memoryPreference = preference;
  try {
    window.localStorage.setItem(logoMotionStorageKey, preference);
  } catch {
    // Storage blocked: retain preference in memory for the current page session.
  }
  window.dispatchEvent(new Event(logoMotionEvent));
}
