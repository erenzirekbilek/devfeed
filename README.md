# DevFeed

Yazılım dünyasını tek yerden takip et.

**Kaynaklar (hepsi ücretsiz, API key gerekmez):**
- 🟠 **Hacker News** — Firebase realtime API
- 🔵 **DEV.to** — Public REST API
- ⚫ **GitHub Trending** — gitterapp.com proxy
- 🟢 **Simon Willison** — RSS via rss2json.com
- 🟢 **Paul Graham** — RSS via rss2json.com

---

## Vercel ile Deploy

### 1. GitHub'a yükle

```bash
git init
git add .
git commit -m "ilk commit"
git branch -M main
git remote add origin https://github.com/KULLANICI_ADI/devfeed.git
git push -u origin main
```

### 2. Vercel'e bağla

1. [vercel.com](https://vercel.com) → **Add New Project**
2. GitHub repo'nu seç: `devfeed`
3. Framework: **Next.js** (otomatik algılar)
4. **Deploy** butonuna bas

Saniyeler içinde `https://devfeed-xxx.vercel.app` adresin hazır!

### Lokal çalıştırma

```bash
npm install
npm run dev
# → http://localhost:3000
```

---

## Yeni kaynak eklemek

`lib/fetchers.js` içine yeni bir `fetch` fonksiyonu ekle ve `fetchAllFeeds()` içinde çağır.
