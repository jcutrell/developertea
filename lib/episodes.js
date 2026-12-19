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

// Simplecast returns at most 500 episodes per request, whatever limit is
// asked for. Page through until every episode is collected.
const PAGE_LIMIT = 500;

export async function fetchAllEpisodes() {
  const headers = {
    authorization: `Bearer ${process.env.SIMPLECAST_API_KEY}`,
  };
  const url = (offset) =>
    `https://api.simplecast.com/podcasts/${process.env.PODCAST_ID}/episodes?limit=${PAGE_LIMIT}&offset=${offset}`;

  const first = await (await fetch(url(0), { headers })).json();
  const count = first.count || 0;
  const offsets = [];
  for (let offset = PAGE_LIMIT; offset < count; offset += PAGE_LIMIT) {
    offsets.push(offset);
  }
  const rest = await Promise.all(
    offsets.map((offset) =>
      fetch(url(offset), { headers }).then((r) => r.json())
    )
  );
  const collection = (first.collection || []).concat(
    ...rest.map((page) => page.collection || [])
  );
  return { count, collection };
}
