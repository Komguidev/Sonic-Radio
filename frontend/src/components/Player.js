import React from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { useAudio } from '../context/AudioContext';

const Player = () => {
  const { currentStation, isPlaying, volume, togglePlay, setVolume } = useAudio();
  const [showVolume, setShowVolume] = React.useState(false);

  return (
    <div className="fixed bottom-0 left-0 right-0 glass-effect border-t border-white/10 z-50" data-testid="audio-player">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Station Info */}
          <div className="flex items-center gap-4 flex-1 min-w-0">
            {currentStation?.favicon ? (
              <img
                src={currentStation.favicon}
                alt={currentStation.name}
                className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                data-testid="player-station-image"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1672397815507-c995d94db4f1?crop=entropy&cs=srgb&fm=jpg&q=85&w=100';
                }}
              />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#ccff00]/20 to-[#7000ff]/20 flex items-center justify-center flex-shrink-0">
                <span className="text-[#ccff00] text-xl">🎵</span>
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-white truncate" data-testid="player-station-name">
                {currentStation?.name || 'No station selected'}
              </h3>
              <p className="text-sm text-gray-400 truncate" data-testid="player-station-country">
                {currentStation?.country || 'Select a station to play'}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4">
            <button
              onClick={togglePlay}
              disabled={!currentStation}
              className="w-12 h-12 rounded-full bg-[#ccff00] text-black flex items-center justify-center hover:bg-[#b3e600] transition-all hover:scale-105 active:scale-95 glow-primary disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="player-toggle-button"
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
            </button>

            {/* Volume Control */}
            <div className="relative hidden md:flex items-center gap-2">
              <button
                onClick={() => setShowVolume(!showVolume)}
                className="text-gray-400 hover:text-white transition-colors"
                data-testid="volume-toggle"
              >
                {volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              {showVolume && (
                <div className="absolute bottom-full right-0 mb-2 p-3 glass-effect rounded-lg">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    className="w-24 volume-slider"
                    data-testid="volume-slider"
                  />
                </div>
              )}
            </div>

            {/* Station Info */}
            {currentStation && (
              <div className="hidden lg:flex items-center gap-3 px-4 py-2 glass-effect rounded-lg">
                {currentStation.bitrate && (
                  <span className="text-xs text-gray-400" data-testid="player-bitrate">
                    {currentStation.bitrate}kbps
                  </span>
                )}
                {currentStation.tags && (
                  <span className="text-xs text-[#ccff00]" data-testid="player-tags">
                    {currentStation.tags.split(',')[0]}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Player;