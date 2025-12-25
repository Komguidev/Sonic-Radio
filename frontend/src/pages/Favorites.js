import React, { useEffect } from 'react';
import StationCard from '../components/StationCard';
import { Heart } from 'lucide-react';
import { useAudio } from '../context/AudioContext';

const Favorites = () => {
  const { favorites, fetchFavorites } = useAudio();

  useEffect(() => {
    fetchFavorites();
  }, []);

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center gap-3 mb-8">
        <Heart className="text-[#ccff00] fill-[#ccff00]" size={32} />
        <h1 className="text-3xl sm:text-4xl font-bold text-white" style={{ fontFamily: 'Syne, sans-serif' }} data-testid="favorites-title">
          Your Favorites
        </h1>
      </div>

      {favorites.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" data-testid="favorites-grid">
          {favorites.map((station, index) => (
            <StationCard key={station.stationuuid} station={station} index={index} />
          ))}
        </div>
      ) : (
        <div className="glass-effect rounded-2xl p-12 text-center" data-testid="no-favorites-message">
          <Heart className="mx-auto mb-4 text-gray-600" size={64} />
          <h3 className="text-xl font-bold text-white mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>
            No Favorites Yet
          </h3>
          <p className="text-gray-400">
            Start exploring and add stations to your favorites by clicking the heart icon
          </p>
        </div>
      )}
    </div>
  );
};

export default Favorites;