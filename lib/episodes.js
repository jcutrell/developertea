// Simplecast lists drafts and scheduled episodes alongside published ones.
// A draft has status "draft" and published_at null; new Date(null) is 1970,
// so a date check alone lets drafts through.
export function isPublished(episode, now = new Date()) {
  if (!episode || episode.status !== "published" || !episode.published_at) {
    return false;
  }
  return new Date(episode.published_at) <= now;
}

// Turn the ?p= query value into a page number of 1 or more. Bad values
// (?p=abc, ?p=0, ?p=-1, ?p=2&p=3) used to reach Simplecast as a bad offset,
// which returned no count and crashed the page.
export function parsePage(p) {
  const value = Array.isArray(p) ? p[0] : p;
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n >= 1 ? n : 1;
}
