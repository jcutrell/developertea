// Simplecast lists drafts and scheduled episodes alongside published ones.
// A draft has status "draft" and published_at null; new Date(null) is 1970,
// so a date check alone lets drafts through.
export function isPublished(episode, now = new Date()) {
  if (!episode || episode.status !== "published" || !episode.published_at) {
    return false;
  }
  return new Date(episode.published_at) <= now;
}
