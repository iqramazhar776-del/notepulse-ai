import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Palette, 
  Globe, 
  Plus, 
  Check, 
  ChevronDown, 
  Menu, 
  X,
  Sliders
} from 'lucide-react';
import { ThemeMode, SupportedLanguage } from '../types';

interface HeaderProps {
  currentTheme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  customColor: string;
  onCustomColorChange: (color: string) => void;
  currentLanguage: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onNewMeetingClick: () => void;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

const THEMES: { id: ThemeMode; name: string; bgClass: string; dotColor: string }[] = [
  { id: 'indigo', name: 'Indigo Default', bgClass: 'bg-indigo-600', dotColor: '#4f46e5' },
  { id: 'midnight', name: 'Midnight Dark', bgClass: 'bg-slate-900', dotColor: '#0f172a' },
  { id: 'emerald', name: 'Emerald Fresh', bgClass: 'bg-emerald-600', dotColor: '#059669' },
  { id: 'rose', name: 'Rose Vibrant', bgClass: 'bg-rose-600', dotColor: '#e11d48' },
  { id: 'slate', name: 'Slate Clean', bgClass: 'bg-slate-700', dotColor: '#334155' },
];

const LANGUAGES: SupportedLanguage[] = [
  'English',
  'Urdu',
  'Arabic',
  'Spanish',
  'French',
  'German',
  'Hindi',
  'Chinese'
];

export const Header: React.FC<HeaderProps> = ({
  currentTheme,
  onThemeChange,
  customColor,
  onCustomColorChange,
  currentLanguage,
  onLanguageChange,
  onNewMeetingClick,
  isSidebarOpen,
  onToggleSidebar
}) => {
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  const themeRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (themeRef.current && !themeRef.current.contains(event.target as Node)) {
        setThemeDropdownOpen(false);
      }
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setLangDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 h-16 w-full border-b border-slate-200 bg-white/90 backdrop-blur-md px-4 lg:px-6 flex items-center justify-between shadow-xs">
      {/* Left section */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors lg:hidden"
          title="Toggle Sidebar"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-200">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 text-lg tracking-tight">NotePulse <span className="text-indigo-600">AI</span></span>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
              Global Meeting AI
            </span>
          </div>
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2.5">
        {/* Theme Dropdown */}
        <div className="relative" ref={themeRef}>
          <button
            onClick={() => {
              setThemeDropdownOpen(!themeDropdownOpen);
              setLangDropdownOpen(false);
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <Palette className="w-4 h-4 text-slate-500" />
            <span className="hidden sm:inline">Theme</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {themeDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Select Theme
              </div>
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    onThemeChange(t.id);
                    setThemeDropdownOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`w-3.5 h-3.5 rounded-full ${t.bgClass}`} />
                    <span>{t.name}</span>
                  </div>
                  {currentTheme === t.id && <Check className="w-4 h-4 text-indigo-600" />}
                </button>
              ))}

              <div className="border-t border-slate-100 my-1 pt-1 px-3 py-2">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                  <span className="font-medium">Custom Accent</span>
                  <input
                    type="color"
                    value={customColor}
                    onChange={(e) => onCustomColorChange(e.target.value)}
                    className="w-6 h-6 rounded cursor-pointer border-0 p-0"
                  />
                </div>
                <button
                  onClick={() => {
                    onThemeChange('custom');
                    setThemeDropdownOpen(false);
                  }}
                  className={`w-full text-left px-2 py-1.5 rounded text-xs font-medium ${currentTheme === 'custom' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                  Apply Custom Color
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Language Dropdown */}
        <div className="relative" ref={langRef}>
          <button
            onClick={() => {
              setLangDropdownOpen(!langDropdownOpen);
              setThemeDropdownOpen(false);
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <Globe className="w-4 h-4 text-slate-500" />
            <span className="max-w-[90px] truncate">{currentLanguage}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {langDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white shadow-xl py-2 z-50 max-h-72 overflow-y-auto custom-scrollbar animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Output & UI Language
              </div>
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  onClick={() => {
                    onLanguageChange(lang);
                    setLangDropdownOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <span>{lang}</span>
                  {currentLanguage === lang && <Check className="w-4 h-4 text-indigo-600" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* New Meeting Primary Button */}
        <button
          onClick={onNewMeetingClick}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md shadow-indigo-200 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>New Meeting</span>
        </button>
      </div>
    </header>
  );
};
