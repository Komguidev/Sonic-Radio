import React, { useState, useEffect } from 'react';
import axios from 'axios';
import StationCard from '../components/StationCard';
import { Music, Search } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Genres = () => {
  const [tags, setTags] = useState([]);
  const [selectedTag, setSelectedTag] = useState(null);
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stationsLoading, setStationsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchTags();
  }, []);

  const fetchTags = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/tags`);
      setTags(response.data);
    } catch (error) {
      console.error('Failed to fetch tags:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStationsByTag = async (tagName) => {
    try {
      setStationsLoading(true);
      const response = await axios.get(`${API}/stations/search?tag=${encodeURIComponent(tagName)}&limit=50`);
      setStations(response.data);
      setSelectedTag(tagName);
    } catch (error) {
      console.error('Failed to fetch stations:', error);
    } finally {
      setStationsLoading(false);
    }
  };

  const filteredTags = tags.filter(tag =>
    tag.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center gap-3 mb-8">
        <Music className="text-[#ccff00]" size={32} />
        <h1 className="text-3xl sm:text-4xl font-bold text-white" style={{ fontFamily: 'Syne, sans-serif' }} data-testid="genres-title">
          Browse by Genre
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Tags List */}
        <div className="lg:col-span-1">
          <div className="glass-effect rounded-2xl p-6 sticky top-4">
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search genres..."
                  className="w-full bg-[#0a0a0a] border border-white/10 text-white placeholder:text-white/30 rounded-lg pl-10 pr-4 py-2 focus:ring-2 focus:ring-[#ccff00] outline-none"
                  data-testid="genre-search-input"
                />
              </div>
            </div>

            <div className="space-y-2 max-h-[600px] overflow-y-auto scrollbar-hide" data-testid="genres-list">
              {loading ? (
                [...Array(10)].map((_, i) => (
                  <div key={i} className="h-12 bg-gray-800 rounded-lg animate-pulse" />
                ))
              ) : (
                filteredTags.map((tag) => (
                  <button
                    key={tag.name}
                    onClick={() => fetchStationsByTag(tag.name)}
                    className={`w-full text-left px-4 py-3 rounded-lg transition-all ${
                      selectedTag === tag.name
                        ? 'bg-[#ccff00]/10 text-[#ccff00] border border-[#ccff00]/30'
                        : 'text-gray-300 hover:bg-white/5 hover:text-white'
                    }`}
                    data-testid={`genre-button-${tag.name}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium truncate capitalize">{tag.name}</span>
                      <span className="text-sm text-gray-500 ml-2">{tag.stationcount}</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Stations Grid */}
        <div className="lg:col-span-2">
          {selectedTag ? (
            <>
              <h2 className="text-2xl font-bold text-white mb-6" style={{ fontFamily: 'Syne, sans-serif' }} data-testid="selected-genre-title">
                {selectedTag} Stations
              </h2>
              {stationsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="bg-[#0a0a0a] rounded-xl p-4 animate-pulse">
                      <div className="aspect-square bg-gray-800 rounded-lg mb-4" />
                      <div className="h-4 bg-gray-800 rounded mb-2" />
                      <div className="h-3 bg-gray-800 rounded w-2/3" />
                    </div>
                  ))}
                </div>
              ) : stations.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" data-testid="genre-stations-grid">
                  {stations.map((station, index) => (
                    <StationCard key={station.stationuuid} station={station} index={index} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-400 text-lg">No stations found for this genre.</p>
                </div>
              )}
            </>
          ) : (
            <div className="glass-effect rounded-2xl p-12 text-center" data-testid="no-genre-selected">
              <Music className="mx-auto mb-4 text-gray-600" size={64} />
              <h3 className="text-xl font-bold text-white mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>
                Select a Genre
              </h3>
              <p className="text-gray-400">
                Choose a genre from the list to discover radio stations
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Genres;