export type ConciergeProfile = "tourist" | "business" | null;

export interface ConciergeState {
  profile: ConciergeProfile;
  minimized: boolean;
  lastPath: string;
}

const STORAGE_KEY = "pagcar.touristtalk.concierge.v1";
const EVENT_NAME = "tt-concierge-updated";

export const DEFAULT_CONCIERGE_STATE: ConciergeState = {
  profile: null,
  minimized: false,
  lastPath: "/",
};

export function loadConciergeState(): ConciergeState {
  if (typeof window === "undefined") return DEFAULT_CONCIERGE_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONCIERGE_STATE;
    const parsed = JSON.parse(raw) as Partial<ConciergeState>;
    return {
      profile:
        parsed.profile === "tourist" || parsed.profile === "business"
          ? parsed.profile
          : null,
      minimized: Boolean(parsed.minimized),
      lastPath: typeof parsed.lastPath === "string" ? parsed.lastPath : "/",
    };
  } catch {
    return DEFAULT_CONCIERGE_STATE;
  }
}

export function saveConciergeState(patch: Partial<ConciergeState>): ConciergeState {
  const current = loadConciergeState();
  const next: ConciergeState = { ...current, ...patch };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
    } catch {
      // ignore
    }
  }
  return next;
}

export function subscribeConciergeState(cb: (state: ConciergeState) => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const handler = (ev: Event) => {
    const detail = (ev as CustomEvent<ConciergeState>).detail;
    cb(detail ?? loadConciergeState());
  };
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}
