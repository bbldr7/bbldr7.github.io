const koreanDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function publishedTime(data) {
  return new Date(data.publishAt ?? data.date).getTime();
}

// Drafts and future posts must be excluded from every public route and listing.
export function isPublished(data, now = Date.now()) {
  const time = publishedTime(data);
  return data.draft === false && Number.isFinite(time) && time <= now;
}

export function formatDate(date) {
  return koreanDate.format(new Date(date));
}

export function publicationDate(data) {
  return formatDate(data.publishAt ?? data.date);
}

export function recentFirst(posts) {
  return [...posts].sort((a, b) => publishedTime(b.data) - publishedTime(a.data));
}

export function seriesFirst(posts) {
  return [...posts].sort((a, b) =>
    (a.data.seriesOrder ?? Number.MAX_SAFE_INTEGER) - (b.data.seriesOrder ?? Number.MAX_SAFE_INTEGER)
      || publishedTime(a.data) - publishedTime(b.data) || a.id.localeCompare(b.id));
}

export function groupSeries(posts) {
  const groups = new Map();
  for (const post of posts) {
    if (!post.data.series) continue;
    if (!groups.has(post.data.series)) groups.set(post.data.series, []);
    groups.get(post.data.series).push(post);
  }
  return [...groups].map(([name, entries]) => ({ name, posts: seriesFirst(entries) }));
}

export function seriesNeighbors(post, publishedPosts) {
  const entries = post.data.series
    ? seriesFirst(publishedPosts.filter(entry => entry.data.series === post.data.series)) : [];
  const index = entries.findIndex(entry => entry.id === post.id);
  return { entries, previous: index > 0 ? entries[index - 1] : undefined,
    next: index >= 0 && index + 1 < entries.length ? entries[index + 1] : undefined };
}
