import React, { useEffect, useState, useCallback } from 'react';
import { Menu, ChevronDown, Bell } from 'lucide-react';

// Font size steps (applied to <html> root)
const FONT_SIZES = { small: '14px', normal: '16px', large: '18px' };

// Language content map
const LANG_CONTENT = {
  en: {
    govLine: 'भारत सरकार  •  STATE ELECTION COMMISSION, TRIPURA  •  Ministry of Law & Justice',
    hindi: 'हिन्दी',
    english: 'English',
    orgHindi: 'भारत निर्वाचन आयोग',
    orgEnglish: 'STATE ELECTION COMMISSION, TRIPURA',
    subtitle: 'GEMS — National Electoral Logistics Portal',
    userTitle: 'SEC Administrator',
    userRole: 'Super User',
  },
  hi: {
    govLine: 'भारत सरकार  •  गवर्नमेंट ऑफ़ इंडिया  •  विधि और न्याय मंत्रालय',
    hindi: 'हिन्दी',
    english: 'English',
    orgHindi: 'भारत निर्वाचन आयोग',
    orgEnglish: 'भारत चुनाव आयोग',
    subtitle: 'जेम्स — राष्ट्रीय निर्वाचन रसद पोर्टल',
    userTitle: 'ईसीआई प्रशासक',
    userRole: 'सुपर उपयोगकर्ता',
  },
};

export const Navbar = ({ toggleSidebar }) => {
  const [time, setTime] = useState(new Date());
  const [lang, setLang] = useState('en'); // 'en' | 'hi'
  const [fontSize, setFontSize] = useState('normal'); // 'small' | 'normal' | 'large'

  // Clock tick
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Apply font size to document root
  useEffect(() => {
    document.documentElement.style.fontSize = FONT_SIZES[fontSize];
  }, [fontSize]);

  // Apply language class to root
  useEffect(() => {
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
  }, [lang]);

  const c = LANG_CONTENT[lang];

  const timeString = time.toLocaleTimeString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
  });
  const dateString = time.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

  const toggleLang = useCallback(() => setLang(l => l === 'en' ? 'hi' : 'en'), []);

  return (
    <div className="sticky top-0 z-40 w-full flex flex-col">

      {/* Tricolor line */}
      <div
        style={{
          height: '4px',
          background: 'linear-gradient(90deg, #FF9933 0%, #FF9933 33.33%, #ffffff 33.33%, #ffffff 66.66%, #138808 66.66%, #138808 100%)',
        }}
      />

      {/* ─── Top utility bar ─────────────────────────────────── */}
      <div
        style={{ backgroundColor: '#0f1f3d', borderBottom: '1px solid #1e3465' }}
        className="w-full px-6 py-[5px] flex items-center justify-between"
      >
        {/* Left: gov branding */}
        <span
          className="text-[10px] font-medium tracking-wide truncate"
          style={{ color: '#8fa3c7' }}
        >
          {c.govLine}
        </span>

        {/* Right: clock + font controls + language */}
        <div className="hidden sm:flex items-center gap-0 shrink-0 ml-4">

          {/* Live clock */}
          <span
            className="text-[10px] font-mono pr-3 mr-3"
            style={{ color: '#8fa3c7', borderRight: '1px solid #1e3465' }}
          >
            {dateString}&nbsp;&nbsp;{timeString}
          </span>

          {/* Font size controls */}
          <div
            className="flex items-center gap-0 mr-3 pr-3"
            style={{ borderRight: '1px solid #1e3465' }}
          >
            <span className="text-[9px] mr-1.5" style={{ color: '#8fa3c7' }}>A:</span>
            {(['small', 'normal', 'large']).map((size, i) => (
              <button
                key={size}
                onClick={() => setFontSize(size)}
                className="px-1.5 py-0.5 rounded text-[9px] font-bold transition-all"
                style={{
                  fontSize: size === 'small' ? '9px' : size === 'normal' ? '11px' : '13px',
                  color: fontSize === size ? '#f59e0b' : '#8fa3c7',
                  backgroundColor: fontSize === size ? 'rgba(245,158,11,0.15)' : 'transparent',
                  fontWeight: fontSize === size ? '800' : '500',
                }}
                title={`Font size: ${size}`}
              >
                A
              </button>
            ))}
          </div>

          {/* Language toggle */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setLang('en')}
              className="text-[10px] font-semibold px-2 py-0.5 rounded transition"
              style={{
                color: lang === 'en' ? '#f59e0b' : '#8fa3c7',
                backgroundColor: lang === 'en' ? 'rgba(245,158,11,0.15)' : 'transparent',
                fontWeight: lang === 'en' ? '700' : '500',
              }}
            >
              English
            </button>
            <span style={{ color: '#1e3465' }}>|</span>
            <button
              onClick={() => setLang('hi')}
              className="text-[10px] font-semibold px-2 py-0.5 rounded transition"
              style={{
                color: lang === 'hi' ? '#f59e0b' : '#8fa3c7',
                backgroundColor: lang === 'hi' ? 'rgba(245,158,11,0.15)' : 'transparent',
                fontWeight: lang === 'hi' ? '700' : '500',
              }}
            >
              हिन्दी
            </button>
          </div>
        </div>
      </div>

      {/* ─── Main Header ─────────────────────────────────────── */}
      <header
        style={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e8edf5',
          boxShadow: '0 2px 12px 0 rgba(15,31,61,0.08)',
        }}
        className="flex items-center justify-between w-full px-6 py-3"
      >
        {/* Left: hamburger + emblem + names */}
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-md transition-colors md:hidden"
            style={{ color: '#64748b' }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f1f5f9'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Emblem image */}
          <img
            src="/ashok-stambh.png"
            alt="State Emblem of India"
            style={{
              height: '52px',
              width: 'auto',
              objectFit: 'contain',
              filter: 'none',
            }}
            onError={e => { e.target.style.display = 'none'; }}
          />

          {/* Vertical divider */}
          <div style={{ width: '1px', height: '44px', backgroundColor: '#e2e8f0' }} />

          {/* Text labels */}
          <div className="flex flex-col justify-center">
            <span
              className="text-[11px] font-bold tracking-wider leading-none mb-0.5"
              style={{ color: '#b45309', fontFamily: 'serif' }}
            >
              {c.orgHindi}
            </span>
            <span
              className="font-extrabold leading-tight"
              style={{ color: '#0f1f3d', fontSize: '15px', letterSpacing: '-0.01em' }}
            >
              {c.orgEnglish}
            </span>
            <span
              className="text-[9px] font-medium tracking-wide mt-0.5 hidden sm:block"
              style={{ color: '#94a3b8' }}
            >
              {c.subtitle}
            </span>
          </div>
        </div>

        {/* Right: bell + user */}
        <div className="flex items-center gap-2">

          {/* Notification bell */}
          <button
            className="relative p-2 rounded-full transition-colors"
            style={{ color: '#64748b' }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f8fafc'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Bell className="w-5 h-5" />
            <span
              className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: '#f59e0b' }}
            />
          </button>

          <div style={{ width: '1px', height: '32px', backgroundColor: '#e2e8f0', margin: '0 4px' }} />

          {/* User chip */}
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg" style={{ backgroundColor: '#fafafa', border: '1px solid #f1f5f9' }}>
            <div
              className="flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold"
              style={{ backgroundColor: '#fef3c7', color: '#92400e', border: '1.5px solid #fde68a' }}
            >
              EC
            </div>
            <div className="hidden md:block text-left">
              <div className="text-[12px] font-bold leading-none" style={{ color: '#1e293b' }}>
                {c.userTitle}
              </div>
              <div className="text-[9px] font-medium mt-0.5" style={{ color: '#94a3b8' }}>
                {c.userRole}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 hidden md:block" style={{ color: '#94a3b8' }} />
          </div>
        </div>
      </header>
    </div>
  );
};

export default Navbar;
