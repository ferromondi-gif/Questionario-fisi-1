/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Trophy, Sparkles, AlertCircle } from 'lucide-react';
import { QuestionnaireData } from '../types';

interface WelcomePageProps {
  data: QuestionnaireData;
  onUpdate: (updates: Partial<QuestionnaireData>) => void;
  onStart: () => void;
}

export default function WelcomePage({ data, onUpdate, onStart }: WelcomePageProps) {
  const [errorWord, setErrorWord] = useState<string | null>(null);

  const handleStartSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!data.soprannome || !data.soprannome.trim()) {
      setErrorWord("Inserisci un soprannome prima di iniziare.");
      return;
    }
    setErrorWord(null);
    onStart();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.4 }}
      className="max-w-xl mx-auto"
      id="welcome-page-container"
    >
      <div className="bg-white rounded-3xl border border-slate-100 p-8 sm:p-10 shadow-xl relative overflow-hidden">
        {/* Subtle decorative background gradients */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-50/40 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-emerald-50/40 rounded-full blur-2xl pointer-events-none" />

        <div className="relative flex flex-col items-center text-center">
          {/* Decorative sport icon ring */}
          <div className="bg-[#0b3c5d]/5 p-4 rounded-full border border-[#0b3c5d]/10 mb-4 relative">
            <Trophy className="h-10 w-10 text-[#0b3c5d]" />
            <span className="absolute -top-1 -right-1 bg-fisi-gold h-4 w-4 rounded-full border border-white flex items-center justify-center text-[10px] font-bold text-white shadow" />
          </div>

          <p className="text-[10px] font-mono font-bold tracking-widest text-[#008c45] uppercase mb-1">
            Questionario Conoscitivo • Squadra C & Osservati
          </p>
          <h2 className="font-display font-black text-3xl text-slate-800 tracking-tight leading-8 mb-5">
            Ciao, iniziamo insieme!
          </h2>

          <div className="h-[2px] w-12 bg-slate-200 mb-6" />

          {/* Nickname Input Section - The user's main requirement */}
          <form onSubmit={handleStartSubmit} className="w-full text-left bg-slate-50 border border-slate-200/60 rounded-2xl p-6 mb-6 relative">
            <div className="flex items-center gap-1.5 mb-1">
              <Sparkles className="h-3.5 w-3.5 text-fisi-gold" />
              <label htmlFor="soprannome-input" className="text-sm font-bold text-[#0b3c5d]">
                Inserisci Soprannome
              </label>
            </div>
            
            <p className="text-xs font-semibold text-slate-500 mb-3 leading-relaxed">
              * sarà quello che useremo per tutto l'anno nei programmi
            </p>

            <input
              type="text"
              id="soprannome-input"
              placeholder="Esempio: Pippo, SuperPippo, FastAlex..."
              value={data.soprannome}
              onChange={(e) => {
                onUpdate({ soprannome: e.target.value });
                if (errorWord) setErrorWord(null);
              }}
              className={`w-full px-4 py-3 bg-white border ${
                errorWord ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-[#0b3c5d]'
              } rounded-xl outline-none text-slate-800 text-sm font-semibold transition shadow-sm`}
              maxLength={40}
              required
            />

            {errorWord && (
              <div className="flex items-center gap-1.5 text-red-500 text-xs mt-2 pl-1 font-semibold">
                <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                <span>{errorWord}</span>
              </div>
            )}
          </form>

          <p className="font-sans text-sm text-slate-500 leading-relaxed max-w-sm mb-6">
            Questo breve questionario ci aiuterà a impostare percorsi e programmi di supporto durante tutta la stagione agonistica. Richiede circa 5 minuti.
          </p>

          <button
            onClick={handleStartSubmit}
            className="w-full sm:w-auto px-10 py-4 bg-[#0b3c5d] hover:bg-[#144d73] active:bg-[#062c47] text-white font-semibold rounded-2xl flex items-center justify-center gap-2 shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] cursor-pointer transition-all"
            id="start-button"
          >
            <span>Inizia il test</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
