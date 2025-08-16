const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');

const app = express();
app.use(require('cors')());

app.get('/api/dealers', async (req, res) => {
  try {
    const cityPath = req.query.path; // z.B. "/regional/nordrhein-westfalen/aachen.0.html"
    
    if (!cityPath) throw new Error('Parameter "path" fehlt');

    // 1. Dynamische mobile.de-URL
    const url = `https://home.mobile.de${cityPath}`;
    console.log('Scraping URL:', url); // Debug

    // 2. Originaler Scraper-Code (unverändert)
    const { data } = await axios.get(url, {
      headers: { 
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36'
      }
    });

    const $ = cheerio.load(data);
    const nextDataScript = $('#__NEXT_DATA__').html();
    if (!nextDataScript) throw new Error('__NEXT_DATA__ Script-Tag nicht gefunden');

    const nextData = JSON.parse(nextDataScript);
    const dealers = nextData.props.pageProps.fallbackData.dealerList.map(dealer => ({
      id: dealer.id,
      name: dealer.name,
      address: `${dealer.address.street}, ${dealer.address.zipcode} ${dealer.address.city}`,
      url: dealer.homepage.url,
      type: dealer.relationType || 'Standard'
    }));

    res.json(dealers);

  } catch (error) {
    console.error('Fehler:', error.message);
    res.status(500).json({ 
      error: 'Händlerdaten nicht verfügbar',
      details: error.message
    });
  }
});

app.listen(3000, () => console.log('Proxy läuft auf http://localhost:3000'));