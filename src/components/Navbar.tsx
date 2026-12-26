
import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Map,
  Bell,
  Activity,
  BarChart3,
  Lock,
  Info,
  Layers,
  PhoneCall,
  Navigation,
  Menu,
  X,
  Radio,
  Clock,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { RiskBadge } from './RiskBadge';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isAuthenticated: boolean;
  onLogout: () => void;
  activeAlertsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  onNavigate,
  isAuthenticated,
  onLogout,
  activeAlertsCount,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [innovationsDropdown, setInnovationsDropdown] = useState(false);
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }) + ' IST'
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const navLinks = [
    { label: 'Home', path: '/', icon: Activity },
    { label: 'Risk Map', path: '/risk-map', icon: Map },
    {
      label: 'Alerts',
      path: '/alerts',
      icon: Bell,
      badge: activeAlertsCount > 0 ? activeAlertsCount : undefined,
    },
    { label: 'Sensors', path: '/sensors', icon: Radio },
    { label: 'Reports', path: '/reports', icon: BarChart3 },
    {
      label: 'Command',
      path: '/command',
      icon: Lock,
      isProtected: true,
      tag: isAuthenticated ? 'Active' : 'Auth Req',
    },
    { label: 'About', path: '/about', icon: Info },
  ];

  const innovationLinks = [
    {
      label: 'GAN Cloud-Free Visibility',
      desc: 'SAR + Optical AI Synthesis',
      path: '/gan-visibility',
      icon: Layers,
      badge: 'GAN',
    },
    {
      label: 'AI Voice Call with NLP',
      desc: '18 NER Dialects • Live Call Simulator',
      path: '/voice-dispatch',
      icon: PhoneCall,
      badge: 'NLP + TTS',
    },
    {
      label: 'Smart Route Evacuation',
      desc: 'Blocked Highways & Detours',
      path: '/smart-routing',
      icon: Navigation,
      badge: 'Real-Time',
    },
  ];

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath.startsWith(path);
  };

  const handleLinkClick = (path: string) => {
    onNavigate(path);
    setMobileMenuOpen(false);
    setInnovationsDropdown(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur border-b border-slate-800 shadow-xl">
      {/* Top emergency advisory bar */}
      <div className="bg-gradient-to-r from-teal-950/80 via-slate-900 to-rose-950/70 px-4 py-1 border-b border-teal-800/40 text-xs flex flex-wrap items-center justify-between text-slate-300">
        <div className="flex items-center space-x-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500" />
          </span>
          <span className="font-mono text-teal-300 font-semibold tracking-wide">
            NEURALRESCUE DISASTER TELEMETRY HUB
          </span>
          <span className="hidden sm:inline text-slate-400">|</span>
          <span className="hidden sm:inline text-slate-400">
            ISRO Bhuvan SAR • IMD Doppler • NDMA Grid • LoRaWAN Mesh
          </span>
        </div>
        <div className="flex items-center space-x-3 font-mono text-xs">
          <div className="flex items-center text-slate-400">
            <Clock className="w-3.5 h-3.5 mr-1 text-teal-400" />
            <span>{timeStr || '09:07:00 IST'}</span>
          </div>
          <RiskBadge level="High" score={89} size="sm" showPulse />
        </div>
      </div>

      {/* Main navigation row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Platform Name */}
          <div
            id="brand-logo-btn"
            onClick={() => handleLinkClick('/')}
            className="flex items-center space-x-3 cursor-pointer group select-none"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-700 flex items-center justify-center text-slate-950 shadow-lg shadow-teal-500/20 group-hover:scale-105 transition-transform border border-teal-300/40">
              <ShieldAlert className="w-5 h-5 text-slate-950 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-display font-bold text-lg text-white tracking-wide group-hover:text-teal-400 transition-colors">
                  NeuralRescue
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-teal-950 border border-teal-700 text-teal-300 font-medium">
                  NER-v3
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-sans leading-tight hidden sm:block">
                AI Landslide Early Warning & Risk Platform
              </p>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <button
                  key={item.path}
                  id={`nav-link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => handleLinkClick(item.path)}
                  className={`relative flex items-center space-x-1.5 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                    active
                      ? 'bg-teal-950/80 text-teal-300 border border-teal-700/60 shadow-inner'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900/80 border border-transparent'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${active ? 'text-teal-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-rose-600 text-white">
                      {item.badge}
                    </span>
                  )}
                  {item.tag && (
                    <span
                      className={`ml-1 text-[9px] font-mono px-1 py-0.2 rounded ${
                        isAuthenticated
                          ? 'bg-emerald-950 border border-emerald-700 text-emerald-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {item.tag}
                    </span>
                  )}
                </button>
              );
            })}

            {/* AI Innovations Dropdown */}
            <div className="relative">
              <button
                id="nav-innovations-dropdown-btn"
                onClick={() => setInnovationsDropdown(!innovationsDropdown)}
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                  innovationsDropdown ||
                  ['/gan-visibility', '/voice-dispatch', '/smart-routing'].some((p) =>
                    currentPath.startsWith(p)
                  )
                    ? 'bg-cyan-950/90 text-cyan-300 border border-cyan-700/80'
                    : 'text-cyan-400 hover:text-cyan-200 hover:bg-slate-900 border border-cyan-800/40'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                <span>AI Modules</span>
                <ChevronDown className="w-3 h-3 text-cyan-400" />
              </button>

              {innovationsDropdown && (
                <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-700 rounded-lg shadow-2xl p-2 z-50 space-y-1">
                  <div className="px-2 py-1 text-[10px] font-mono uppercase text-slate-400 border-b border-slate-800 tracking-wider">
                    Advanced AI Operations
                  </div>
                  {innovationLinks.map((item) => {
                    const Icon = item.icon;
                    const active = currentPath.startsWith(item.path);
                    return (
                      <button
                        key={item.path}
                        onClick={() => handleLinkClick(item.path)}
                        className={`w-full text-left flex items-start space-x-2.5 p-2 rounded-md transition-colors ${
                          active
                            ? 'bg-teal-950/70 border border-teal-700 text-teal-200'
                            : 'hover:bg-slate-800 text-slate-200'
                        }`}
                      >
                        <div className="p-1.5 rounded bg-slate-800 text-teal-400 mt-0.5">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold">{item.label}</span>
                            <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-teal-950 text-teal-400 border border-teal-800">
                              {item.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 truncate">{item.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* User Auth indicator & Mobile menu button */}
          <div className="flex items-center space-x-2">
            {isAuthenticated ? (
              <div className="hidden sm:flex items-center space-x-2 bg-slate-900 border border-slate-700 px-2.5 py-1 rounded-md">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-xs text-slate-200 font-mono">NDRF EOC Commander</span>
                <button
                  id="auth-logout-btn"
                  onClick={onLogout}
                  className="text-[11px] text-rose-400 hover:text-rose-300 ml-1 border-l border-slate-700 pl-2"
                >
                  Exit
                </button>
              </div>
            ) : (
              <button
                id="auth-login-gate-btn"
                onClick={() => handleLinkClick('/command')}
                className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700"
              >
                <Lock className="w-3 h-3 text-amber-400" />
                <span>Command Login</span>
              </button>
            )}

            {/* Mobile menu hamburger */}
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-slate-950 px-4 pt-3 pb-5 space-y-1 shadow-2xl">
          <div className="text-[10px] font-mono uppercase text-slate-400 px-3 py-1">
            Console Navigation
          </div>
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => handleLinkClick(item.path)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-sm font-medium ${
                  active
                    ? 'bg-teal-950 text-teal-300 border border-teal-700'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <Icon className="w-4 h-4 text-teal-400" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-rose-600 text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="text-[10px] font-mono uppercase text-cyan-400 px-3 pt-3 pb-1 border-t border-slate-800">
            Innovative AI Modules
          </div>
          {innovationLinks.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => handleLinkClick(item.path)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-md text-xs text-cyan-300 hover:bg-slate-900"
              >
                <div className="flex items-center space-x-2">
                  <Icon className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{item.label}</span>
                </div>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-950 border border-cyan-800 text-cyan-300">
                  {item.badge}
                </span>
              </button>
            );
          })}

          {isAuthenticated ? (
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between px-3">
              <span className="text-xs text-emerald-400 font-mono">Logged in as NDRF EOC</span>
              <button
                onClick={onLogout}
                className="text-xs text-rose-400 hover:text-rose-300 font-medium"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="pt-3 border-t border-slate-800 px-3">
              <button
                onClick={() => handleLinkClick('/command')}
                className="w-full py-2 text-center text-xs font-semibold rounded bg-teal-600 hover:bg-teal-500 text-slate-950 shadow"
              >
                Access Central Command
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
