import React from 'react';
import { User } from 'firebase/auth';
import {
  BookOpen,
  Cloud,
  GraduationCap,
  Home,
  Languages,
  Layers,
  MessageCircleHeart,
  Moon,
  Sparkles,
  Sun,
  UserCircle2,
  X,
} from 'lucide-react';
import { NavTab } from '../types/learning';

interface LayoutProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  showPhonetics: boolean;
  onTogglePhonetics: () => void;
  user: User | null;
  syncState: 'local' | 'syncing' | 'synced' | 'error';
  onOpenAuth: () => void;
  audioNotice: string | null;
  onDismissAudioNotice: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavTab; label: string; shortLabel: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: 'home', label: 'Koti', shortLabel: 'Koti', icon: Home },
  { id: 'lessons', label: 'Oppitunnit', shortLabel: 'Tunnit', icon: GraduationCap },
  { id: 'flashcards', label: 'Sanakortit', shortLabel: 'Kortit', icon: Layers },
  { id: 'dialogues', label: 'Keskustelut', shortLabel: 'Chat', icon: MessageCircleHeart },
  { id: 'alphabet', label: 'Aakkoset', shortLabel: 'Aakkoset', icon: Languages },
  { id: 'grammar', label: 'Kielioppinurkka', shortLabel: 'Opas', icon: BookOpen },
];

export const Layout: React.FC<LayoutProps> = ({
  activeTab,
  onTabChange,
  darkMode,
  onToggleDarkMode,
  showPhonetics,
  onTogglePhonetics,
  user,
  syncState,
  onOpenAuth,
  audioNotice,
  onDismissAudioNotice,
  children,
}) => {
  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#171518] text-[#232326] dark:text-[#F4EFEA] transition-colors duration-200">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-68 lg:flex-col border-r border-[#E7DFD5] dark:border-[#302B33] bg-[#F6F0E8]/90 dark:bg-[#1D1A1F]/95 backdrop-blur-md">
        <div className="px-6 pt-7 pb-5">
          <button
            type="button"
            onClick={() => onTabChange('home')}
            className="flex items-center gap-3 text-left cursor-pointer group"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#B85D6E] text-[#FAF7F2] font-display text-xl font-bold shadow-sm transition-transform group-hover:scale-105">
              П
            </div>
            <div>
              <span className="block font-display text-xl font-extrabold tracking-tight text-[#232326] dark:text-[#F4EFEA]">
                Privet!
              </span>
              <span className="block text-xs text-[#8A837D] dark:text-[#9E9690]">
                Alman venäjä • A0 → A1
              </span>
            </div>
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 px-4 py-2" aria-label="Päävalikko">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[#B85D6E] text-white shadow-sm'
                    : 'text-[#5E5A57] dark:text-[#C4BCB5] hover:bg-[#ECE3D8] dark:hover:bg-[#2A252C] hover:text-[#232326] dark:hover:text-[#F4EFEA]'
                }`}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#E7DFD5] dark:border-[#302B33] p-4 space-y-2.5">
          <button
            type="button"
            onClick={onTogglePhonetics}
            className="flex w-full items-center justify-between rounded-2xl border border-[#E7DFD5] dark:border-[#38323B] bg-white/80 dark:bg-[#242026] px-3.5 py-2.5 text-xs font-medium text-[#232326] dark:text-[#F4EFEA] hover:border-[#B85D6E]/50 transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Sparkles size={15} className="text-[#B85D6E] dark:text-[#D67A8C]" />
              <span>Ääntämisohjeet</span>
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                showPhonetics
                  ? 'bg-[#5E8C6A]/15 text-[#467052] dark:text-[#86BD95]'
                  : 'bg-[#E7DFD5] text-[#5E5A57] dark:bg-[#38323B] dark:text-[#A69E97]'
              }`}
            >
              {showPhonetics ? 'Päällä' : 'Piilossa'}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="flex items-center justify-center gap-2 rounded-2xl border border-[#E7DFD5] dark:border-[#38323B] bg-white/80 dark:bg-[#242026] px-3 py-2.5 text-xs font-medium text-[#232326] dark:text-[#F4EFEA] hover:border-[#B85D6E]/50 transition-colors cursor-pointer"
            >
              {darkMode ? <Sun size={15} className="text-[#E0A85C]" /> : <Moon size={15} className="text-[#5E5A57]" />}
              <span>{darkMode ? 'Vaalea' : 'Tumma'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenAuth}
              className="flex items-center justify-center gap-2 rounded-2xl border border-[#E7DFD5] dark:border-[#38323B] bg-white/80 dark:bg-[#242026] px-3 py-2.5 text-xs font-medium text-[#232326] dark:text-[#F4EFEA] hover:border-[#B85D6E]/50 transition-colors cursor-pointer"
            >
              {user ? (
                <Cloud size={15} className="text-[#5E8C6A]" />
              ) : (
                <UserCircle2 size={15} className="text-[#B85D6E]" />
              )}
              <span className="truncate">{user ? (syncState === 'synced' ? 'Synkattu' : 'Tili') : 'Tili'}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E7DFD5]/80 dark:border-[#302B33] bg-[#FAF7F2]/92 dark:bg-[#171518]/92 px-4 py-3 backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => onTabChange('home')}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B85D6E] text-[#FAF7F2] font-display text-lg font-bold shadow-xs">
            П
          </div>
          <div className="text-left">
            <span className="block font-display text-base font-extrabold leading-tight">Privet!</span>
            <span className="block text-[11px] text-[#8A837D] dark:text-[#9E9690]">Alman venäjä</span>
          </div>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onTogglePhonetics}
            aria-label="Vaihda ääntämisohjeet päälle tai pois"
            title={showPhonetics ? 'Piilota ääntämisohjeet' : 'Näytä ääntämisohjeet'}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
              showPhonetics
                ? 'border-[#5E8C6A]/35 bg-[#5E8C6A]/12 text-[#467052] dark:text-[#86BD95]'
                : 'border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] text-[#5E5A57] dark:text-[#C4BCB5]'
            }`}
          >
            <Sparkles size={13} />
            <span>äänt.</span>
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Vaihda vaaleaan tilaan' : 'Vaihda tummaan tilaan'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] text-[#232326] dark:text-[#F4EFEA] cursor-pointer"
          >
            {darkMode ? <Sun size={16} className="text-[#E0A85C]" /> : <Moon size={16} />}
          </button>

          <button
            type="button"
            onClick={onOpenAuth}
            aria-label="Tili ja pilvisynkronointi"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] text-[#B85D6E] dark:text-[#D67A8C] cursor-pointer"
          >
            {user ? <Cloud size={16} className="text-[#5E8C6A]" /> : <UserCircle2 size={18} />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="lg:pl-68">
        <div className="mx-auto max-w-4xl px-4 pt-5 pb-28 sm:px-6 lg:px-10 lg:pt-8 lg:pb-12">
          {audioNotice && (
            <div className="mb-4 flex items-start justify-between gap-3 rounded-2xl border border-[#C68B3C]/30 bg-[#C68B3C]/10 px-4 py-3 text-xs leading-relaxed text-[#6E4A16] dark:text-[#EBC184] animate-fade-up">
              <p>{audioNotice}</p>
              <button
                type="button"
                onClick={onDismissAudioNotice}
                aria-label="Sulje ilmoitus"
                className="rounded-full p-1 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
          )}
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Alavalikko"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E7DFD5] dark:border-[#302B33] bg-[#FAF7F2]/96 dark:bg-[#1A171C]/96 px-1.5 pt-2 pb-safe backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-6 gap-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#B85D6E] dark:text-[#DF8395]'
                    : 'text-[#8A837D] dark:text-[#938B85] hover:text-[#232326] dark:hover:text-[#F4EFEA]'
                }`}
              >
                <span
                  className={`flex h-7 w-10 items-center justify-center rounded-full transition-colors ${
                    active ? 'bg-[#B85D6E]/14 dark:bg-[#D67A8C]/18' : ''
                  }`}
                >
                  <Icon size={18} />
                </span>
                <span className={`text-[10px] leading-none ${active ? 'font-bold' : 'font-medium'}`}>
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
