export const go = (hash: string) => { location.hash = hash }

export interface Draft { prompt?: string; numCards?: number; format?: string; themeId?: string }

export function setDraft(d: Draft) {
  try { localStorage.setItem('gamclone.draft', JSON.stringify(d)) } catch { /* ignore */ }
}
export function readDraft(): Draft {
  try { return JSON.parse(localStorage.getItem('gamclone.draft') || '{}') } catch { return {} }
}
export function clearDraft() {
  try { localStorage.removeItem('gamclone.draft') } catch { /* ignore */ }
}
