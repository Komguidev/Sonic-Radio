import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AudioProvider } from './context/AudioContext';
import { Toaster } from './components/ui/sonner';
import Layout from './components/Layout';
import Home from './pages/Home';
import Countries from './pages/Countries';
import Genres from './pages/Genres';
import Favorites from './pages/Favorites';
import History from './pages/History';
import './App.css';

function App() {
  return (
    <AudioProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/countries" element={<Countries />} />
            <Route path="/genres" element={<Genres />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/history" element={<History />} />
          </Routes>
        </Layout>
        <Toaster />
      </BrowserRouter>
    </AudioProvider>
  );
}

export default App;