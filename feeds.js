// Edit this list to add or remove sources.
// region: 'IN', 'US' or 'WORLD' (global outlets)
// type:   'general' | 'politics' | 'sports' | 'entertainment' = what the feed is mostly about.
//         With AI turned on, each story is sorted individually; without it, this is used.

export const FEEDS = [
  // World news
  { name: 'BBC World', region: 'WORLD', type: 'general', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
  { name: 'Al Jazeera', region: 'WORLD', type: 'general', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
  { name: 'The Guardian', region: 'WORLD', type: 'general', url: 'https://www.theguardian.com/world/rss' },
  { name: 'France 24', region: 'WORLD', type: 'general', url: 'https://www.france24.com/en/rss' },
  { name: 'NPR', region: 'US', type: 'general', url: 'https://feeds.npr.org/1001/rss.xml' },
  { name: 'The Hindu', region: 'IN', type: 'general', url: 'https://www.thehindu.com/news/national/feeder/default.rss' },
  { name: 'The Hindu World', region: 'WORLD', type: 'general', url: 'https://www.thehindu.com/news/international/feeder/default.rss' },
  { name: 'NDTV', region: 'IN', type: 'general', url: 'https://feeds.feedburner.com/ndtvnews-top-stories' },
  { name: 'Times of India', region: 'IN', type: 'general', url: 'https://timesofindia.indiatimes.com/rssfeedstopstories.cms' },

  // Politics
  { name: 'BBC Politics', region: 'WORLD', type: 'politics', url: 'https://feeds.bbci.co.uk/news/politics/rss.xml' },
  { name: 'The Guardian US', region: 'US', type: 'politics', url: 'https://www.theguardian.com/us-news/us-politics/rss' },
  { name: 'NPR Politics', region: 'US', type: 'politics', url: 'https://feeds.npr.org/1014/rss.xml' },
  { name: 'Politico', region: 'US', type: 'politics', url: 'https://rss.politico.com/politics-news.xml' },
  { name: 'Indian Express', region: 'IN', type: 'politics', url: 'https://indianexpress.com/section/political-pulse/feed/' },

  // Sports
  { name: 'BBC Sport', region: 'WORLD', type: 'sports', url: 'https://feeds.bbci.co.uk/sport/rss.xml' },
  { name: 'The Guardian Sport', region: 'WORLD', type: 'sports', url: 'https://www.theguardian.com/uk/sport/rss' },
  { name: 'ESPN', region: 'US', type: 'sports', url: 'https://www.espn.com/espn/rss/news' },
  { name: 'ESPNcricinfo', region: 'IN', type: 'sports', url: 'https://www.espncricinfo.com/rss/content/story/feeds/0.xml' },
  { name: 'The Hindu Sport', region: 'IN', type: 'sports', url: 'https://www.thehindu.com/sport/feeder/default.rss' },
  { name: 'Times of India Sports', region: 'IN', type: 'sports', url: 'https://timesofindia.indiatimes.com/rssfeeds/4719148.cms' },

  // Entertainment
  { name: 'Variety', region: 'US', type: 'entertainment', url: 'https://variety.com/feed/' },
  { name: 'The Hollywood Reporter', region: 'US', type: 'entertainment', url: 'https://www.hollywoodreporter.com/feed/' },
  { name: 'Deadline', region: 'US', type: 'entertainment', url: 'https://deadline.com/feed/' },
  { name: 'BBC Entertainment', region: 'WORLD', type: 'entertainment', url: 'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml' },
  { name: 'Times of India Entertainment', region: 'IN', type: 'entertainment', url: 'https://timesofindia.indiatimes.com/rssfeeds/1081479906.cms' },
  { name: 'The Hindu Entertainment', region: 'IN', type: 'entertainment', url: 'https://www.thehindu.com/entertainment/feeder/default.rss' },
];
