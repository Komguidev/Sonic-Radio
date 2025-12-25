import React, { useState, useEffect } from 'react';
import axios from 'axios';
import StationCard from '../components/StationCard';
import { Search, Radio } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Home = () => {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    fetchPopularStations();
  }, []);

  const fetchPopularStations = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/stations/popular?limit=50`);
      setStations(response.data);
    } catch (error) {
      console.error('Failed to fetch popular stations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      fetchPopularStations();
      return;
    }

    try {
      setSearching(true);
      const response = await axios.get(`${API}/stations/search?name=${encodeURIComponent(searchQuery)}&limit=50`);
      setStations(response.data);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="p-4 md:p-8">
      {/* Hero Section */}
      <div className="relative mb-12 rounded-2xl overflow-hidden" style={{ height: '300px' }}>
        <img
          src="https://images.unsplash.com/photo-1581032091114-48586dc7c6b0?crop=entropy&cs=srgb&fm=jpg&q=85"
          alt="Hero"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end p-8">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4 text-glow" style={{ fontFamily: 'Syne, sans-serif' }} data-testid="hero-title">
            Discover Global Radio
          </h1>
          <p className="text-lg text-gray-300 max-w-2xl" data-testid="hero-subtitle">
            Stream 30,000+ radio stations from around the world. Your passport to global music and culture.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-8">
        <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
          <div className="relative">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search stations by name..."
              className="w-full bg-[#121212] border-none text-white placeholder:text-white/30 rounded-full px-16 py-4 focus:ring-2 focus:ring-[#ccff00] outline-none"
              data-testid="search-input"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#ccff00] text-black font-bold hover:bg-[#b3e600] rounded-full px-6 py-2 transition-all"
              data-testid="search-button"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Stations Grid */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-6">
          <Radio className="text-[#ccff00]" size={24} />
          <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Syne, sans-serif' }} data-testid="stations-title">
            {searchQuery ? 'Search Results' : 'Popular Stations'}
          </h2>
        </div>

        {loading || searching ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-[#0a0a0a] rounded-xl p-4 animate-pulse">
                <div className="aspect-square bg-gray-800 rounded-lg mb-4" />
                <div className="h-4 bg-gray-800 rounded mb-2" />
                <div className="h-3 bg-gray-800 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : stations.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" data-testid="stations-grid">
            {stations.map((station, index) => (
              <StationCard key={station.stationuuid} station={station} index={index} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12" data-testid="no-stations-message">
            <p className="text-gray-400 text-lg">No stations found. Try a different search.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;