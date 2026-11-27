export default async function handler(req, res) {
  try {
    const r = await fetch('https://api.imgflip.com/get_memes');
    const data = await r.json();
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    res.setHeader('Content-Type', 'application/json');
    res.status(200).send(JSON.stringify(data.data.memes.slice(0, 60)));
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
}
