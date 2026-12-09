# Daily Digest

Current affairs in one place: news, politics, sports and entertainment, with
India, the US and the world as filters.

## Run on your computer

    npm start

Then open http://localhost:4173. Stop it with Ctrl+C.

## How it works

- `feeds.js` lists the news sources (RSS feeds). Edit it to add or remove one.
- `reader.js` downloads them, cleans each story and removes near-identical ones.
- `ai.js` (optional, needs an OpenRouter key) hides junk, sorts stories, scores
  importance and writes a one-line summary.
- `group.js` (also optional) groups reports of the same event into one card.
- `build.js` writes the finished site, and `.github/workflows/news.yml` runs it
  on GitHub. Without a key you still get every headline, unfiltered.

Headlines, short excerpts and links only; each card opens the publisher's page.
