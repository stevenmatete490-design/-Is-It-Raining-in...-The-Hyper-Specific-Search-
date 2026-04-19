/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, MapPin, CloudRain, Sun, Loader2, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { WeatherData } from './types';

export default function App() {
  const [city, setCity] = useState('');
  const [query, setQuery] = useState('New York');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWeather(query);
  }, [query]);

  const fetchWeather = async (cityName: string) => {
    if (!cityName) return;
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get<WeatherData>(`/api/weather?city=${cityName}`);
      setWeather(response.data);
    } catch (err: any) {
      setError('City not found or API error. Make sure you added your API keys in the Secrets panel.');
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (city.trim()) {
      setQuery(city.trim());
    }
  };

  const isRaining = (text: string) => {
    const rainKeywords = ['rain', 'drizzle', 'shower', 'storm', 'thunderstorm', 'precipitation'];
    return rainKeywords.some(keyword => text.toLowerCase().includes(keyword));
  };

  const draining = weather ? isRaining(weather.current.condition.text) : false;
  // Editorial Palettes
  const theme = draining 
    ? { bg: '#1E3A8A', text: '#DBEAFE', highlight: '#2563eb' } 
    : { bg: '#B45309', text: '#FEF3C7', highlight: '#d97706' };

  return (
    <motion.div 
      className="min-h-screen flex flex-col font-sans overflow-hidden relative select-none"
      animate={{ backgroundColor: theme.bg, color: theme.text }}
      transition={{ duration: 0.8 }}
    >
      {/* Background Giant Text */}
      <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.h1 
            key={draining ? 'yes' : 'no'}
            initial={{ opacity: 0, scale: 0.8, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: -2 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="font-display giant-text italic"
          >
            {draining ? 'YES' : 'NO'}
          </motion.h1>
        </AnimatePresence>
      </div>

      {/* Grid Overlay */}
      <div className="absolute inset-0 grid-overlay opacity-30 pointer-events-none" />

      {/* Header Section */}
      <header className="p-12 flex justify-between items-start z-10">
        <div className="flex flex-col">
          <span className="meta-label mb-2">Atmospheric Data</span>
          <h2 className="text-2xl font-extrabold uppercase tracking-tighter">Is it raining in...</h2>
        </div>
        
        <div className="text-right">
          <span className="meta-label mb-2">Search Status</span>
          <p className="text-sm font-light">
            {loading ? 'CALCULATING...' : error ? 'ERROR' : weather ? (
              <>RESULTS FOR: <span className="font-bold">{weather.location.name.toUpperCase()}</span></>
            ) : 'WAITING...'}
          </p>
        </div>
      </header>

      {/* Bottom Section */}
      <main className="flex-1 flex flex-col justify-end p-12 z-10">
        <div className="flex flex-col md:flex-row justify-between items-end gap-12">
          
          {/* Map Section */}
          <div className="w-full md:w-1/3">
            <div className={`aspect-square w-full max-w-[320px] bg-white/5 border border-white/10 relative overflow-hidden shadow-2xl transition-all`}>
              {weather && !loading && !error ? (
                <motion.img 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  src={`/api/map?city=${encodeURIComponent(query)}`} 
                  alt="City Map"
                  className="w-full h-full object-cover grayscale brightness-75 contrast-125"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-white/5 grid-overlay">
                  {loading && <Loader2 className="w-8 h-8 animate-spin opacity-20" />}
                </div>
              )}
              <div className="absolute bottom-4 left-4 flex flex-col">
                <span className="meta-label">Location Data</span>
                <span className="text-[10px] font-mono opacity-60">
                  {weather ? `${weather.location.name}, ${weather.location.country}` : 'Ready for input'}
                </span>
              </div>
            </div>
          </div>

          {/* Controls & Stats Section */}
          <div className="w-full md:w-1/2 flex flex-col items-end gap-12">
            
            {/* Search Input */}
            <div className="w-full max-w-md">
              <span className="meta-label mb-4 block">Enter Location</span>
              <form onSubmit={handleSearch} className="border-b-2 border-current flex items-center py-2 relative group">
                <input
                  type="text"
                  placeholder="CITY, COUNTRY"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="bg-transparent border-none text-4xl lg:text-5xl font-extrabold uppercase focus:outline-none w-full placeholder:opacity-20"
                />
                <button type="submit" className="transition-transform group-hover:scale-110">
                  <Search className="w-8 h-8 stroke-[3]" />
                </button>
              </form>
            </div>

            {/* Stats Row */}
            <div className="flex flex-wrap justify-end gap-12 text-right">
              {weather && !loading && !error && (
                <>
                  <div className="flex flex-col">
                    <span className="meta-label">Thermal</span>
                    <span className="text-4xl font-light">{Math.round(weather.current.temp_c)}°C</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="meta-label">Status</span>
                    <span className="text-4xl font-light italic font-display leading-none mt-1">
                      {weather.current.condition.text}
                    </span>
                  </div>
                </>
              )}
              {error && (
                <div className="flex flex-col">
                  <span className="meta-label text-red-400">Error Occurred</span>
                  <span className="text-xs max-w-[200px] opacity-60 font-mono">{error}</span>
                </div>
              )}
            </div>

          </div>
        </div>
      </main>

      {/* Footer Rail */}
      <footer className="px-12 pb-8 flex justify-between items-center opacity-30">
        <span className="meta-label">Design: Editorial Aesthetic</span>
        <span className="meta-label">Powered by AI Studio Build</span>
      </footer>
    </motion.div>
  );
}
