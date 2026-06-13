// ──────────────────────────────────────────────
// Hacker News (Official API - no auth needed)
// ──────────────────────────────────────────────
export async function fetchHackerNews(limit = 15) {
  try {
    const topRes = await fetch(
      'https://hacker-news.firebaseio.com/v0/topstories.json',
      { next: { revalidate: 900 } }
    );
    const ids = await topRes.json();
    const top = ids.slice(0, limit);

    const stories = await Promise.all(
      top.map(async (id) => {
        const r = await fetch(
          `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
          { next: { revalidate: 900 } }
        );
        return r.json();
      })
    );

    return stories
      .filter((s) => s && s.title && s.url)
      .map((s) => ({
        id: `hn-${s.id}`,
        title: s.title,
        url: s.url || `https://news.ycombinator.com/item?id=${s.id}`,
        source: 'Hacker News',
        sourceTag: 'HN',
        author: s.by || '',
        score: s.score || 0,
        comments: s.descendants || 0,
        commentUrl: `https://news.ycombinator.com/item?id=${s.id}`,
        time: s.time ? new Date(s.time * 1000).toISOString() : null,
        type: 'news',
      }));
  } catch {
    return [];
  }
}

// ──────────────────────────────────────────────
// DEV.to (Free public API - no auth needed)
// ──────────────────────────────────────────────
export async function fetchDevTo(limit = 12) {
  try {
    // Tags: webdev, programming, ai, javascript, python, llm
    const tags = ['webdev', 'ai', 'programming', 'javascript'];
    const results = await Promise.all(
      tags.map(async (tag) => {
        const r = await fetch(
          `https://dev.to/api/articles?tag=${tag}&per_page=5&top=7`,
          { next: { revalidate: 1800 } }
        );
        return r.json();
      })
    );

    const articles = results.flat();
    // deduplicate by id
    const seen = new Set();
    const unique = articles.filter((a) => {
      if (seen.has(a.id)) return false;
      seen.add(a.id);
      return true;
    });

    return unique
      .sort((a, b) => (b.positive_reactions_count || 0) - (a.positive_reactions_count || 0))
      .slice(0, limit)
      .map((a) => ({
        id: `dev-${a.id}`,
        title: a.title,
        url: a.url,
        source: 'DEV.to',
        sourceTag: 'DEV',
        author: a.user?.name || a.user?.username || '',
        score: a.positive_reactions_count || 0,
        comments: a.comments_count || 0,
        commentUrl: a.url,
        time: a.published_at || null,
        description: a.description || '',
        tags: (a.tag_list || []).slice(0, 3),
        type: 'article',
      }));
  } catch {
    return [];
  }
}

// ──────────────────────────────────────────────
// GitHub Trending (unofficial scrape via ghapi-trending)
// Using a public proxy that returns JSON
// ──────────────────────────────────────────────
export async function fetchGitHubTrending(limit = 10) {
  try {
    // gh-trending-api — free, no auth
    const r = await fetch(
      'https://api.gitterapp.com/repositories?since=daily',
      { next: { revalidate: 3600 } }
    );
    if (!r.ok) throw new Error('gitter fail');
    const repos = await r.json();

    return repos.slice(0, limit).map((repo) => ({
      id: `gh-${repo.author}-${repo.name}`,
      title: `${repo.author} / ${repo.name}`,
      url: repo.url || `https://github.com/${repo.author}/${repo.name}`,
      source: 'GitHub Trending',
      sourceTag: 'GH',
      author: repo.author || '',
      score: repo.stars || 0,
      comments: repo.forks || 0,
      commentUrl: repo.url || `https://github.com/${repo.author}/${repo.name}`,
      time: null,
      description: repo.description || '',
      language: repo.language || '',
      todayStars: repo.currentPeriodStars || 0,
      type: 'repo',
    }));
  } catch {
    // fallback: GitHub search trending repos
    try {
      const r = await fetch(
        'https://api.github.com/search/repositories?q=created:>2025-01-01&sort=stars&order=desc&per_page=10',
        {
          headers: { Accept: 'application/vnd.github+json' },
          next: { revalidate: 3600 },
        }
      );
      const data = await r.json();
      return (data.items || []).map((repo) => ({
        id: `gh-${repo.id}`,
        title: repo.full_name,
        url: repo.html_url,
        source: 'GitHub',
        sourceTag: 'GH',
        author: repo.owner?.login || '',
        score: repo.stargazers_count || 0,
        comments: repo.forks_count || 0,
        commentUrl: repo.html_url,
        time: repo.created_at || null,
        description: repo.description || '',
        language: repo.language || '',
        type: 'repo',
      }));
    } catch {
      return [];
    }
  }
}

// ──────────────────────────────────────────────
// Karpathy RSS via rss2json (free tier)
// ──────────────────────────────────────────────
const WATCHED_FEEDS = [
  {
    label: 'Simon Willison',
    tag: 'Blog',
    url: 'https://simonwillison.net/atom/everything/',
  },
  {
    label: 'Paul Graham',
    tag: 'Blog',
    url: 'https://www.paulgraham.com/rss.html',
  },
];

export async function fetchBlogs(limit = 8) {
  const allItems = [];

  await Promise.all(
    WATCHED_FEEDS.map(async (feed) => {
      try {
        const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}&count=5`;
        const r = await fetch(apiUrl, { next: { revalidate: 3600 } });
        const data = await r.json();
        if (data.status !== 'ok') return;

        (data.items || []).forEach((item) => {
          allItems.push({
            id: `blog-${Buffer.from(item.link || item.title).toString('base64').slice(0, 12)}`,
            title: item.title,
            url: item.link,
            source: feed.label,
            sourceTag: 'Blog',
            author: feed.label,
            score: 0,
            comments: 0,
            commentUrl: item.link,
            time: item.pubDate || null,
            description: item.description?.replace(/<[^>]+>/g, '').slice(0, 200) || '',
            type: 'blog',
          });
        });
      } catch {
        // skip this feed
      }
    })
  );

  return allItems
    .sort((a, b) => new Date(b.time || 0) - new Date(a.time || 0))
    .slice(0, limit);
}

// ──────────────────────────────────────────────
// Merge + sort all feeds
// ──────────────────────────────────────────────
export async function fetchAllFeeds() {
  const [hn, devto, github, blogs] = await Promise.all([
    fetchHackerNews(15),
    fetchDevTo(12),
    fetchGitHubTrending(10),
    fetchBlogs(8),
  ]);

  return { hn, devto, github, blogs };
}
