// pages/api/space-news.js
import DOMPurify from 'isomorphic-dompurify'; // Security: Prevents XSS

export default async function handler(req, res) {
  try {
    // 1. Fetch from the aggregated Spaceflight News API (v4)
    const response = await fetch('https://api.spaceflightnewsapi.net/v4/articles/?limit=5');
    const data = await response.json();

    // 2. Security: Sanitize the data before sending to frontend
    const sanitizedNews = data.results.map(article => ({
      id: article.id,
      title: DOMPurify.sanitize(article.title),
      summary: DOMPurify.sanitize(article.summary),
      url: article.url, // Link to original source
      image: article.image_url,
      site: article.news_site
    }));

    // 3. Cache the response for 1 hour to stay within rate limits
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');
    return res.status(200).json(sanitizedNews);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch space intel' });
  }
}
