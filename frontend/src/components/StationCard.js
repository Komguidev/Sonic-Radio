import React from 'react';
import { Play, Pause, Heart } from 'lucide-react';
import { useAudio } from '../context/AudioContext';

const StationCard = ({ station, index }) => {
  const { currentStation, isPlaying, playStation, pauseStation, toggleFavorite, isFavorite } = useAudio();
  const isCurrentStation = currentStation?.stationuuid === station.stationuuid;
  const isFav = isFavorite(station.stationuuid);

  const handlePlay = () => {
    if (isCurrentStation && isPlaying) {
      pauseStation();
    } else {
      playStation(station);
    }
  };

  return (
    <div
      className="group relative overflow-hidden bg-[#0a0a0a] border border-white/5 hover:border-[#ccff00]/50 transition-all duration-300 rounded-xl p-4 hover:shadow-[0_0_30px_rgba(204,255,0,0.1)] station-card"
      data-testid={`station-card-${index}`}
    >
      {/* Station Image */}
      <div className="relative mb-4 overflow-hidden rounded-lg aspect-square">
        <img
          src={station.favicon || 'https://images.unsplash.com/photo-1672397815507-c995d94db4f1?crop=entropy&cs=srgb&fm=jpg&q=85&w=300'}
          alt={station.name}
          className="w-full h-full object-cover transition-transform duration-500 station-image"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1672397815507-c995d94db4f1?crop=entropy&cs=srgb&fm=jpg&q=85&w=300';
          }}
          data-testid={`station-image-${index}`}
        />
        
        {/* Play Button Overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <button
            onClick={handlePlay}
            className="w-14 h-14 rounded-full bg-[#ccff00] text-black flex items-center justify-center hover:bg-[#b3e600] transition-all hover:scale-110 glow-primary"
            data-testid={`station-play-button-${index}`}
          >
            {isCurrentStation && isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
          </button>
        </div>

        {/* Favorite Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(station);
          }}
          className="absolute top-2 right-2 w-8 h-8 rounded-full glass-effect flex items-center justify-center hover:bg-[#ccff00]/20 transition-all"
          data-testid={`station-favorite-button-${index}`}
        >
          <Heart size={16} className={isFav ? 'fill-[#ccff00] text-[#ccff00]' : 'text-white'} />
        </button>

        {/* Now Playing Indicator */}
        {isCurrentStation && isPlaying && (
          <div className="absolute bottom-2 left-2 px-2 py-1 rounded-full glass-effect flex items-center gap-1" data-testid={`station-playing-indicator-${index}`}>
            <span className="w-2 h-2 bg-[#ccff00] rounded-full animate-pulse"></span>
            <span className="text-xs text-[#ccff00] font-medium">LIVE</span>
          </div>
        )}
      </div>

      {/* Station Info */}
      <div className="space-y-2">
        <h3 className="font-bold text-white truncate" style={{ fontFamily: 'Syne, sans-serif' }} data-testid={`station-name-${index}`}>
          {station.name}
        </h3>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400 truncate flex-1" data-testid={`station-country-${index}`}>
            {station.country || 'Unknown'}
          </span>
          {station.bitrate && (
            <span className="text-[#ccff00] text-xs font-mono" data-testid={`station-bitrate-${index}`}>
              {station.bitrate}kbps
            </span>
          )}
        </div>

        {station.tags && (
          <div className="flex flex-wrap gap-1">
            {station.tags.split(',').slice(0, 2).map((tag, i) => (
              <span
                key={i}
                className="px-2 py-1 text-xs rounded-full glass-effect text-gray-300"
                data-testid={`station-tag-${index}-${i}`}
              >
                {tag.trim()}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StationCard;