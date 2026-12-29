import React from 'react';
import { User } from 'firebase/auth';
import { Cloud, CloudOff, LogOut, ShieldCheck, X } from 'lucide-react';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  syncState: 'local' | 'syncing' | 'synced' | 'error';
  isFirebaseConfigured: boolean;
  authError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  onClose,
  user,
  syncState,
  isFirebaseConfigured,
  authError,
  onSignIn,
  onSignOut,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs animate-fade-up"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-[#FAF7F2] dark:bg-[#221F24] p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B85D6E] dark:text-[#D67A8C]">
              Pilvisynkronointi & tili
            </p>
            <h2 className="mt-1 text-xl font-bold text-[#232326] dark:text-[#F4EFEA]">
              {user ? 'Olet kirjautunut sisään' : 'Tallenna edistymisesi'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Sulje"
            className="rounded-full p-2 text-[#5E5A57] hover:bg-[#F3ECE4] dark:text-[#C4BCB5] dark:hover:bg-[#2B272D] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {user ? (
            <div className="rounded-2xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#2B272D] p-4">
              <div className="flex items-center gap-3">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Käyttäjä'}
                    className="h-11 w-11 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#B85D6E]/15 text-[#B85D6E] font-bold">
                    A
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-[#232326] dark:text-[#F4EFEA]">
                    {user.displayName || 'Alma'}
                  </p>
                  <p className="truncate text-xs text-[#5E5A57] dark:text-[#C4BCB5]">{user.email}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#5E8C6A]/15 px-2.5 py-1 text-xs font-medium text-[#467052] dark:text-[#86BD95]">
                  <Cloud size={13} />
                  {syncState === 'syncing' ? 'Synkataan…' : 'Synkattu'}
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#5E5A57] dark:text-[#C4BCB5]">
                Putkesi, sanakorttiesi kertausaikataulu, suosikit ja omat sanasi pysyvät tallessa puhelimen ja tietokoneen välillä.
              </p>
              <button
                type="button"
                onClick={onSignOut}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#E7DFD5] dark:border-[#3E3742] px-4 py-2.5 text-sm font-medium text-[#232326] dark:text-[#F4EFEA] hover:bg-[#F3ECE4] dark:hover:bg-[#353039] cursor-pointer"
              >
                <LogOut size={16} />
                Kirjaudu ulos
              </button>
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#2B272D] p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#232326] dark:text-[#F4EFEA]">
                  <ShieldCheck size={17} className="text-[#5E8C6A]" />
                  <span>Vierastila on aktiivinen</span>
                </div>
                <p className="text-xs leading-relaxed text-[#5E5A57] dark:text-[#C4BCB5]">
                  Kaikki oppitunnit, putkesi, sanakortit, suosikit ja omat sanasi tallentuvat automaattisesti tälle laitteelle ilman kirjautumista.
                </p>
              </div>

              {isFirebaseConfigured ? (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#B85D6E] hover:bg-[#A24C5D] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors cursor-pointer"
                >
                  <Cloud size={17} />
                  <span>Kirjaudu Google-tilillä (synkronoi laitteet)</span>
                </button>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#D8CBBF] dark:border-[#443C47] bg-[#F3ECE4]/60 dark:bg-[#2B272D]/60 p-4 text-xs leading-relaxed text-[#5E5A57] dark:text-[#C4BCB5]">
                  <div className="flex items-center gap-2 font-semibold text-[#232326] dark:text-[#F4EFEA]">
                    <CloudOff size={15} className="text-[#B85D6E]" />
                    <span>Paikallinen tallennus käytössä</span>
                  </div>
                  <p className="mt-1.5">
                    Google-kirjautuminen (Firebase Auth & Firestore) aktivoituu automaattisesti, kun ympäristömuuttujat{' '}
                    <code className="rounded bg-black/5 dark:bg-white/10 px-1 py-0.5">VITE_FIREBASE_*</code> lisätään. Siihen asti kaikki tallentuu sujuvasti selaimeen!
                  </p>
                </div>
              )}

              {authError && (
                <p className="rounded-xl bg-[#B85D6E]/12 px-3 py-2 text-xs text-[#984454] dark:text-[#E8A1AF]">
                  {authError}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
