import React, { useState, useEffect } from 'react';
import axios from 'axios';
import StationCard from '../components/StationCard';
import { Clock } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/history?limit=50`);
      setHistory(response.data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center gap-3 mb-8">
        <Clock className="text-[#ccff00]" size={32} />
        <h1 className="text-3xl sm:text-4xl font-bold text-white" style={{ fontFamily: 'Syne, sans-serif' }} data-testid="history-title">
          Recently Played
        </h1>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-[#0a0a0a] rounded-xl p-4 animate-pulse">
              <div className="aspect-square bg-gray-800 rounded-lg mb-4" />
              <div className="h-4 bg-gray-800 rounded mb-2" />
              <div className="h-3 bg-gray-800 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : history.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" data-testid="history-grid">
          {history.map((station, index) => (
            <StationCard key={`${station.stationuuid}-${index}`} station={station} index={index} />
          ))}
        </div>
      ) : (
        <div className="glass-effect rounded-2xl p-12 text-center" data-testid="no-history-message">
          <Clock className="mx-auto mb-4 text-gray-600" size={64} />
          <h3 className="text-xl font-bold text-white mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>
            No History Yet
          </h3>
          <p className="text-gray-400">
            Start listening to stations and they'll appear here
          </p>
        </div>
      )}
    </div>
  );
};

export default History;