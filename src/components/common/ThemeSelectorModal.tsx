import React from 'react';
import { X, Check, Palette, Sparkles, Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.tsx';
import { AppTheme } from '../../types.ts';

interface ThemeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ThemeSelectorModal: React.FC<ThemeSelectorModalProps> = ({ isOpen, onClose }) => {
  const { theme, setTheme, availableThemes } = useTheme();

  if (!isOpen) return null;

  return (
    <div
      id="theme-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl shadow-black/80 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-800 bg-neutral-950/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Palette className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold font-display text-white">Visual Themes</h2>
              <p className="text-xs text-neutral-400">
                Personalize contrast, ambiance & biometric accents
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800/60 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Theme List */}
        <div className="p-6 space-y-3">
          <div className="grid grid-cols-1 gap-2.5">
            {availableThemes.map(opt => {
              const isSelected = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => {
                    setTheme(opt.id);
                  }}
                  className={`relative p-3.5 rounded-xl border text-left flex items-center justify-between transition-all group ${
                    isSelected
                      ? 'bg-neutral-800/90 border-emerald-500 shadow-md ring-1 ring-emerald-500/40'
                      : 'bg-neutral-950/60 border-neutral-800/90 hover:bg-neutral-800/50 hover:border-neutral-700'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    {/* Swatch Circle */}
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center border shadow-inner transition-transform group-hover:scale-105"
                      style={{
                        backgroundColor: opt.previewBg,
                        borderColor: opt.previewBorder,
                      }}
                    >
                      <div
                        className="w-4 h-4 rounded-full shadow"
                        style={{ backgroundColor: opt.accentColor }}
                      />
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                          {opt.name}
                        </span>
                        {opt.category === 'light' ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            <Sun className="w-2.5 h-2.5" /> Light Mode
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-neutral-800 text-neutral-400 border border-neutral-700">
                            <Moon className="w-2.5 h-2.5" /> Dark Mode
                          </span>
                        )}
                        {opt.id === 'cyan-titanium' && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-cyan-950 text-cyan-300 border border-cyan-700/50">
                            Active Choice
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-neutral-400 mt-0.5 line-clamp-1">
                        {opt.description}
                      </p>
                    </div>
                  </div>

                  {/* Check indicator */}
                  <div className="ml-3 shrink-0">
                    {isSelected ? (
                      <div className="w-6 h-6 rounded-full bg-emerald-500 text-black flex items-center justify-center font-bold shadow-sm">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    ) : (
                      <div className="w-6 h-6 rounded-full border border-neutral-700 flex items-center justify-center text-transparent group-hover:border-neutral-500">
                        •
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-neutral-800 bg-neutral-950/60 flex items-center justify-between text-xs text-neutral-400">
          <span className="flex items-center gap-1.5 text-[11px]">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            Applied instantly across all views & persisted in browser
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-white font-semibold rounded-lg transition-colors text-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
