/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User } from 'firebase/auth';
import { LogOut, UserCircle2 } from 'lucide-react';

interface HeaderProps {
  user: User | null;
  onLogout: () => void;
  isAdminMode?: boolean;
}

export default function Header({ user, onLogout, isAdminMode }: HeaderProps) {
  return (
    <header className="relative w-full bg-white border-b border-slate-100 shadow-sm z-30" id="app-header">
      {/* Italian tri-color stripes at the very top */}
      <div className="flex h-1.5 w-full">
        <div className="bg-fisi-green hover:opacity-90 w-1/3 transition" />
        <div className="bg-white w-1/3" />
        <div className="bg-fisi-red hover:opacity-90 w-1/3 transition" />
      </div>

      <div className="max-w-4xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* FISI official logo and brand titles */}
        <div className="flex items-center gap-4">
          <div className="flex-shrink-0 bg-slate-50 p-1.5 rounded-lg border border-slate-100 transition shadow-inner">
            <img 
              src="https://upload.wikimedia.org/wikipedia/it/c/ca/Logo_FISI.png" 
              referrerPolicy="no-referrer"
              alt="FISI Logo" 
              className="h-16 w-auto object-contain"
              onError={(e) => {
                // Return secure placeholder inline SVG in case of network loading failure
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
          <div className="text-center sm:text-left">
            <h1 className="font-display font-extrabold text-[22px] tracking-tight leading-6 text-[#0b3c5d]">
              FISI
            </h1>
            <p className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">
              Federazione Italiana Sport Invernali
            </p>
            <p className="text-sm font-semibold text-slate-600 mt-1">
              Squadra C / Osservati
            </p>
          </div>
        </div>

        {/* User Session status information and interactive trigger actions */}
        <div className="flex items-center gap-3">
          {!isAdminMode && (
            <a
              href="#admin"
              className="px-4 py-2 bg-sky-50 hover:bg-sky-100 text-[#0b3c5d] font-bold text-xs rounded-xl transition cursor-pointer border border-[#0b3c5d]/10 flex items-center gap-1.5"
            >
              <span>Area Staff / Vedi Risposte</span>
            </a>
          )}

          {user && (
            <div className="flex items-center gap-3 bg-slate-50 p-2 sm:p-2.5 rounded-xl border border-slate-200 shadow-sm max-w-full overflow-hidden transition-all">
              <UserCircle2 className="h-5 w-5 text-[#0b3c5d] flex-shrink-0" />
              <div className="flex flex-col text-left min-w-0 pr-1">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold">
                  Connesso come
                </span>
                <span className="text-xs font-semibold text-slate-700 truncate max-w-[150px] sm:max-w-[180px]">
                  {user.email}
                </span>
              </div>
              <button
                onClick={onLogout}
                className="p-1 px-2.5 rounded-lg hover:bg-slate-200 active:bg-slate-300 text-slate-500 hover:text-red-600 font-sans font-medium text-xs flex items-center gap-1 cursor-pointer transition-all border border-slate-200 hover:border-red-100"
                title="Scollega account Google"
                id="google-disconnect-button"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden xs:inline">Log out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
