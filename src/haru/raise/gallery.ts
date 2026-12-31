import { AI_ENDINGS, HARU_ENDINGS } from "./data";

/** 엔딩 갤러리: 이 기기에서 본 엔딩을 모은다. */
const KEY = "haru-gallery-v1";

export type Gallery = { ai: string[]; haru: string[] };

export function loadGallery(): Gallery {
  try {
    const raw = localStorage.getItem(KEY);
    const g = raw ? (JSON.parse(raw) as Partial<Gallery>) : {};
    const known = (ids: unknown, endings: { id: string }[]) =>
      Array.isArray(ids) ? [...new Set(ids.filter((id) => endings.some((e) => e.id === id)))] : [];
    return { ai: known(g.ai, AI_ENDINGS), haru: known(g.haru, HARU_ENDINGS) };
  } catch {
    return { ai: [], haru: [] };
  }
}

export function addToGallery(
  ai: string,
  haru: string,
): { gallery: Gallery; newAi: boolean; newHaru: boolean } {
  const g = loadGallery();
  const newAi = !g.ai.includes(ai);
  const newHaru = !g.haru.includes(haru);
  const next = { ai: newAi ? [...g.ai, ai] : g.ai, haru: newHaru ? [...g.haru, haru] : g.haru };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* 저장 불가 기기 */
  }
  return { gallery: next, newAi, newHaru };
}
