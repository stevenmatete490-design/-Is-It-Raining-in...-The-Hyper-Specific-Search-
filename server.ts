import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Weather Proxy
  app.get('/api/weather', async (req, res) => {
    const { city } = req.query;
    if (!city) return res.status(400).json({ error: 'City is required' });

    const API_KEY = process.env.WEATHER_API_KEY;
    if (!API_KEY) return res.status(500).json({ error: 'Weather API key not configured' });

    try {
      const response = await axios.get(`http://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${city}`);
      res.json(response.data);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch weather data' });
    }
  });

  // Google Maps Static Proxy (To keep API key secret)
  app.get('/api/map', async (req, res) => {
    const { city } = req.query;
    if (!city) return res.status(400).json({ error: 'City is required' });

    const API_KEY = process.env.GOOGLE_MAPS_API_KEY;
    if (!API_KEY) return res.status(500).json({ error: 'Google Maps API key not configured' });

    try {
      // We can either redirect or pipe the stream.
      // Piping the stream is more secure as it hides the URL/Key entirely from the client.
      const mapUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${city}&zoom=11&size=600x300&maptype=roadmap&key=${API_KEY}`;
      const response = await axios.get(mapUrl, { responseType: 'stream' });
      response.data.pipe(res);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch map snippet' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
