import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import axios from 'axios';

const AudioContext = createContext();

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const AudioProvider = ({ children }) => {
  const [currentStation, setCurrentStation] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [favorites, setFavorites] = useState([]);
  const audioRef = useRef(null);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.volume = volume;
      audioRef.current.preload = 'none';
    }

    const audio = audioRef.current;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => setIsPlaying(false);
    const handleError = (e) => {
      console.error('Audio error:', e);
      setIsPlaying(false);
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const response = await axios.get(`${API}/favorites`);
      setFavorites(response.data);
    } catch (error) {
      console.error('Failed to fetch favorites:', error);
    }
  };

  const playStation = async (station) => {
    if (!station) return;
    
    const streamUrl = station.url_resolved || station.url;
    if (!streamUrl) {
      console.error('No stream URL available for station:', station);
      return;
    }

    try {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = streamUrl;
        audioRef.current.load();
        
        try {
          await audioRef.current.play();
          setCurrentStation(station);
          setIsPlaying(true);

          await axios.post(`${API}/history`, {
            stationuuid: station.stationuuid,
            name: station.name,
            url: streamUrl,
            favicon: station.favicon || null,
            country: station.country || null,
            tags: station.tags || null
          });
        } catch (playError) {
          console.error('Failed to play audio:', playError);
          setIsPlaying(false);
        }
      }
    } catch (error) {
      console.error('Failed to play station:', error);
      setIsPlaying(false);
    }
  };

  const pauseStation = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      pauseStation();
    } else if (currentStation) {
      audioRef.current?.play().catch(console.error);
    }
  };

  const toggleFavorite = async (station) => {
    const isFavorite = favorites.some(fav => fav.stationuuid === station.stationuuid);
    
    try {
      if (isFavorite) {
        await axios.delete(`${API}/favorites/${station.stationuuid}`);
        setFavorites(favorites.filter(fav => fav.stationuuid !== station.stationuuid));
      } else {
        const response = await axios.post(`${API}/favorites`, {
          stationuuid: station.stationuuid,
          name: station.name,
          url: station.url_resolved || station.url,
          favicon: station.favicon || null,
          country: station.country || null,
          tags: station.tags || null
        });
        setFavorites([...favorites, response.data]);
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

  const isFavorite = (stationuuid) => {
    return favorites.some(fav => fav.stationuuid === stationuuid);
  };

  return (
    <AudioContext.Provider value={{
      currentStation,
      isPlaying,
      volume,
      favorites,
      playStation,
      pauseStation,
      togglePlay,
      setVolume,
      toggleFavorite,
      isFavorite,
      fetchFavorites
    }}>
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio must be used within AudioProvider');
  }
  return context;
};