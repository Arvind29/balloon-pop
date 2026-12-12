const KEY = "balloon-pop-progress-v1";
const fresh = { name: "", highScore: 0, unlocked: 1, scores: {}, gamesPlayed: 0, personalBest: 0 };

export function loadProgress() {
  if (typeof window === "undefined") return fresh;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    return saved ? { ...fresh, ...saved } : fresh;
  } catch { return fresh; }
}

export function saveProgress(progress) {
  if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(progress));
}

export function clearProgress() {
  if (typeof window !== "undefined") localStorage.removeItem(KEY);
  return { ...fresh };
}
