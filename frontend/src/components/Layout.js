import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Globe, Music, Heart, Clock } from 'lucide-react';
import Player from './Player';

const Layout = ({ children }) => {
  const navItems = [
    { path: '/', icon: Home, label: 'Home', testId: 'nav-home' },
    { path: '/countries', icon: Globe, label: 'Countries', testId: 'nav-countries' },
    { path: '/genres', icon: Music, label: 'Genres', testId: 'nav-genres' },
    { path: '/favorites', icon: Heart, label: 'Favorites', testId: 'nav-favorites' },
    { path: '/history', icon: Clock, label: 'History', testId: 'nav-history' }
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex md:flex-col w-64 glass-effect border-r border-white/5 p-6">
        <div className="mb-12">
          <h1 className="text-3xl font-bold text-[#ccff00] text-glow" style={{ fontFamily: 'Syne, sans-serif' }} data-testid="app-title">
            SonicMap
          </h1>
          <p className="text-sm text-gray-400 mt-1">Global Radio Station</p>
        </div>
        
        <nav className="flex-1 space-y-2">
          {navItems.map(({ path, icon: Icon, label, testId }) => (
            <NavLink
              key={path}
              to={path}
              data-testid={testId}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 ${isActive
                  ? 'bg-[#ccff00]/10 text-[#ccff00] border border-[#ccff00]/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`
              }
            >
              <Icon size={20} />
              <span className="font-medium">{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-20 left-0 right-0 glass-effect border-t border-white/5 z-40">
        <div className="flex justify-around items-center py-3 px-2">
          {navItems.map(({ path, icon: Icon, label, testId }) => (
            <NavLink
              key={path}
              to={path}
              data-testid={testId}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${isActive ? 'text-[#ccff00]' : 'text-gray-400'}`
              }
            >
              <Icon size={20} />
              <span className="text-xs">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 pb-32 md:pb-24 overflow-y-auto">
        {children}
      </main>

      {/* Player */}
      <Player />
    </div>
  );
};

export default Layout;