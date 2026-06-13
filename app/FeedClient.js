'use client';

import { useState } from 'react';

const SOURCE_COLORS = {
  HN: '#ff6600',
  DEV: '#3b49df',
  GH: '#24292f',
  Blog: '#059669',
  X: '#000000',
};

function timeAgo(iso) {
  if (!iso) return '';
  const now = Date.now();
  const d = new Date(iso).getTime();
  const diff = Math.floor((now - d) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}g`;
}

function SourceBadge({ tag }) {
  const color = SOURCE_COLORS[tag] || '#6b7280';
  return (
    <span
      style={{
        fontFamily: 'var(--font-mono, monospace)',
        fontSize: '10px',
        fontWeight: 600,
        letterSpacing: '0.08em',
        color,
        opacity: 0.85,
      }}
    >
      [{tag}]
    </span>
  );
}

function FeedCard({ item }) {
  const accentColor = SOURCE_COLORS[item.sourceTag] || '#6b7280';

  return (
    <article
      style={{
        display: 'flex',
        gap: '16px',
        padding: '20px 0',
        borderBottom: '1px solid var(--border)',
        alignItems: 'flex-start',
      }}
    >
      {/* Left accent line */}
      <div
        style={{
          width: '2px',
          minHeight: '100%',
          background: accentColor,
          borderRadius: '1px',
          alignSelf: 'stretch',
          flexShrink: 0,
          opacity: 0.6,
        }}
      />

      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Meta row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '6px',
            flexWrap: 'wrap',
          }}
        >
          <SourceBadge tag={item.sourceTag} />
          {item.author && (
            <span
              style={{
                fontSize: '12px',
                color: 'var(--text-secondary)',
                fontFamily: 'var(--font-mono, monospace)',
              }}
            >
              {item.author}
            </span>
          )}
          {item.time && (
            <span
              style={{
                fontSize: '12px',
                color: 'var(--text-secondary)',
              }}
            >
              {timeAgo(item.time)}
            </span>
          )}
          {item.language && (
            <span
              style={{
                fontSize: '11px',
                background: 'var(--tag-bg)',
                color: 'var(--tag-text)',
                padding: '1px 6px',
                borderRadius: '3px',
                fontFamily: 'var(--font-mono, monospace)',
              }}
            >
              {item.language}
            </span>
          )}
        </div>

        {/* Title */}
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontSize: '15px',
            fontWeight: 500,
            lineHeight: '1.4',
            color: 'var(--text)',
            display: 'block',
            marginBottom: '6px',
          }}
        >
          {item.title}
        </a>

        {/* Description */}
        {item.description && (
          <p
            style={{
              fontSize: '13px',
              color: 'var(--text-secondary)',
              lineHeight: '1.5',
              marginBottom: '8px',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {item.description}
          </p>
        )}

        {/* Tags */}
        {item.tags && item.tags.length > 0 && (
          <div style={{ display: 'flex', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
            {item.tags.map((tag) => (
              <span
                key={tag}
                style={{
                  fontSize: '11px',
                  background: 'var(--tag-bg)',
                  color: 'var(--tag-text)',
                  padding: '1px 6px',
                  borderRadius: '3px',
                  fontFamily: 'var(--font-mono, monospace)',
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Footer stats */}
        <div
          style={{
            display: 'flex',
            gap: '16px',
            alignItems: 'center',
          }}
        >
          {item.score > 0 && (
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              ↑ {item.score.toLocaleString()}
              {item.sourceTag === 'GH' ? ' ★' : ' puan'}
            </span>
          )}
          {item.todayStars > 0 && (
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              +{item.todayStars} bugün
            </span>
          )}
          {item.comments > 0 && (
            <a
              href={item.commentUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: '12px',
                color: 'var(--text-secondary)',
                textDecoration: 'none',
              }}
            >
              {item.comments} {item.sourceTag === 'GH' ? 'fork' : 'yorum'}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

const TABS = [
  { key: 'all', label: 'Tümü' },
  { key: 'hn', label: 'Hacker News' },
  { key: 'devto', label: 'DEV.to' },
  { key: 'github', label: 'GitHub' },
  { key: 'blogs', label: 'Bloglar' },
];

export default function FeedClient({ data }) {
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');

  const { hn = [], devto = [], github = [], blogs = [] } = data;

  const allItems = [...hn, ...devto, ...github, ...blogs];

  const tabItems = {
    all: allItems,
    hn,
    devto,
    github,
    blogs,
  };

  const items = tabItems[activeTab] || allItems;

  const filtered = search.trim()
    ? items.filter(
        (item) =>
          item.title?.toLowerCase().includes(search.toLowerCase()) ||
          item.description?.toLowerCase().includes(search.toLowerCase()) ||
          item.author?.toLowerCase().includes(search.toLowerCase())
      )
    : items;

  const totalCount = {
    all: allItems.length,
    hn: hn.length,
    devto: devto.length,
    github: github.length,
    blogs: blogs.length,
  };

  return (
    <div
      style={{
        maxWidth: '700px',
        margin: '0 auto',
        padding: '0 20px',
      }}
    >
      {/* Header */}
      <header
        style={{
          padding: '48px 0 32px',
          borderBottom: '1px solid var(--border)',
          marginBottom: '0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '8px' }}>
          <h1
            style={{
              fontSize: '22px',
              fontWeight: 700,
              letterSpacing: '-0.02em',
            }}
          >
            DevFeed
          </h1>
          <span
            style={{
              fontFamily: 'var(--font-mono, monospace)',
              fontSize: '11px',
              color: 'var(--text-secondary)',
              fontWeight: 400,
            }}
          >
            yazılım dünyası, her gün
          </span>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
          Hacker News · GitHub Trending · DEV.to · Simon Willison · Paul Graham — hepsini tek yerde.
        </p>
      </header>

      {/* Search */}
      <div style={{ padding: '20px 0 0' }}>
        <input
          type="text"
          placeholder="Başlık, yazar, konu ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '10px 14px',
            border: '1px solid var(--border)',
            borderRadius: '6px',
            fontSize: '14px',
            fontFamily: 'inherit',
            outline: 'none',
            background: 'var(--bg)',
            color: 'var(--text)',
          }}
          onFocus={(e) => (e.target.style.borderColor = '#9ca3af')}
          onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
        />
      </div>

      {/* Tabs */}
      <nav
        style={{
          display: 'flex',
          gap: '0',
          padding: '16px 0',
          borderBottom: '1px solid var(--border)',
          overflowX: 'auto',
        }}
      >
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '6px 12px',
              fontSize: '13px',
              fontWeight: activeTab === tab.key ? 600 : 400,
              color: activeTab === tab.key ? 'var(--text)' : 'var(--text-secondary)',
              borderBottom: activeTab === tab.key ? '2px solid var(--text)' : '2px solid transparent',
              marginBottom: '-1px',
              transition: 'all 0.1s',
              whiteSpace: 'nowrap',
            }}
          >
            {tab.label}
            <span
              style={{
                marginLeft: '5px',
                fontFamily: 'var(--font-mono, monospace)',
                fontSize: '10px',
                color: 'var(--text-secondary)',
                fontWeight: 400,
              }}
            >
              {totalCount[tab.key]}
            </span>
          </button>
        ))}
      </nav>

      {/* Feed */}
      <main>
        {filtered.length === 0 ? (
          <div
            style={{
              padding: '60px 0',
              textAlign: 'center',
              color: 'var(--text-secondary)',
              fontSize: '14px',
            }}
          >
            {search ? `"${search}" için sonuç bulunamadı.` : 'İçerik yükleniyor...'}
          </div>
        ) : (
          filtered.map((item) => <FeedCard key={item.id} item={item} />)
        )}
      </main>

      {/* Footer */}
      <footer
        style={{
          padding: '40px 0',
          borderTop: '1px solid var(--border)',
          marginTop: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
          DevFeed · {new Date().getFullYear()}
        </span>
        <span
          style={{
            fontFamily: 'var(--font-mono, monospace)',
            fontSize: '11px',
            color: 'var(--text-secondary)',
          }}
        >
          HN · DEV · GH · Blog
        </span>
      </footer>
    </div>
  );
}
