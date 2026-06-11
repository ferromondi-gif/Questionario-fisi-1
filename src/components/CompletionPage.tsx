/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Award, ExternalLink, CalendarDays, RefreshCw } from 'lucide-react';

interface CompletionPageProps {
  sheetUrl: string | null;
  onReset: () => void;
}

export default function CompletionPage({ sheetUrl, onReset }: CompletionPageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-xl mx-auto"
      id="completion-page"
    >
      <div className="bg-white rounded-3xl border border-slate-100 p-8 sm:p-10 shadow-xl relative overflow-hidden text-center">
        {/* Confetti decoration / Italian color accent ring */}
        <div className="absolute top-0 left-0 w-full h-2 flex">
          <div className="bg-fisi-green w-1/3" />
          <div className="bg-white w-1/3" />
          <div className="bg-fisi-red w-1/3" />
        </div>

        <div className="absolute top-10 right-10 w-32 h-32 bg-emerald-50/50 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-32 h-32 bg-sky-50/50 rounded-full blur-2xl pointer-events-none" />

        <div className="relative flex flex-col items-center">
          {/* Completion Icon */}
          <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-full text-emerald-600 mb-6 shadow-inner animate-bounce">
            <Award className="h-12 w-12" />
          </div>

          <p className="text-xs font-mono font-bold tracking-widest text-[#0b3c5d] uppercase mb-2">
            Salvataggio Completato!
          </p>
          <h2 className="font-display font-black text-3xl sm:text-4xl text-slate-800 tracking-tight leading-tight mb-4">
            Grazie mille, buoni test!
          </h2>
          <p className="font-sans text-sm sm:text-base text-slate-500 max-w-md leading-relaxed mb-8">
            Le tue risposte conoscitive sono state registrate con successo e trasmesse in via riservata allo staff tecnico della Squadra C.
          </p>

          <div className="w-full flex flex-col sm:flex-row gap-3 justify-center mb-8">
            {sheetUrl ? (
              <a
                href={sheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold rounded-2xl flex items-center justify-center gap-2 hover:shadow hover:scale-[1.01] active:scale-[0.99] transition cursor-pointer text-sm"
                id="view-sheets-btn"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Apri Google Sheet</span>
              </a>
            ) : (
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 p-3 px-5 rounded-2xl text-slate-500 text-xs">
                <CalendarDays className="h-4 w-4 text-emerald-600" />
                <span>Archiviato in sicurezza dallo staff</span>
              </div>
            )}

            <button
              onClick={onReset}
              className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 font-semibold rounded-2xl flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition cursor-pointer text-sm"
              id="restart-questionnaire-btn"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Compila un altro test</span>
            </button>
          </div>

          <p className="text-[10px] text-slate-400 font-mono">
            {sheetUrl ? (
              <span>Il file si chiama <strong className="text-slate-500 font-semibold">Squadra C - Risposte Questionario</strong> nel tuo Google Drive.</span>
            ) : (
              <span>Federazione Italiana Sport Invernali • Squadra C & Osservati</span>
            )}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
