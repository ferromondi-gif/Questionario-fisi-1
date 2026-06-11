/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { motion } from 'motion/react';
import { QuestionnaireData } from '../types';
import { ArrowLeft, ArrowRight, ShieldCheck, HelpCircle } from 'lucide-react';

interface SportsReferencePageProps {
  data: QuestionnaireData;
  onUpdate: (updates: Partial<QuestionnaireData>) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function SportsReferencePage({ data, onUpdate, onNext, onBack }: SportsReferencePageProps) {
  const [error, setError] = useState<string>('');

  const handleNextSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!data.riferimentoSportivo.trim()) {
      setError("Fornisci almeno un piccolo pensiero o un riferimento sportivo prima di continuare.");
      return;
    }
    setError('');
    onNext();
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-xl mx-auto"
      id="sports-reference-page"
    >
      <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-2 mb-2">
          <ShieldCheck className="h-4 w-4 text-[#008c45]" />
          <span className="text-xs font-mono font-bold tracking-wider text-[#008c45] uppercase">
            Passo 2 di 4 • Figure di Sostegno
          </span>
        </div>

        <h3 className="font-display font-black text-2xl text-slate-800 tracking-tight leading-7 mb-2">
          Chi è il tuo riferimento sportivo?
        </h3>
        <p className="text-slate-500 text-sm mb-6 leading-relaxed">
          Ovvero, con chi ti relazioni e ti è vicino nelle vittorie e ti sostiene nei momenti difficili.
        </p>

        <form onSubmit={handleNextSubmit} className="space-y-5" noValidate>
          <div className="relative">
            <textarea
              id="riferimento-sportivo-textarea"
              value={data.riferimentoSportivo}
              onChange={(e) => {
                onUpdate({ riferimentoSportivo: e.target.value });
                if (error) setError('');
              }}
              rows={5}
              maxLength={1000}
              placeholder="Raccontaci qui di questa persona (genitore, allenatore, amico, compagno di squadra...) e della sua importanza per te nel percorso atletico e morale..."
              className={`w-full px-4 py-3 bg-slate-50 border ${error ? 'border-red-400 focus:border-red-500 bg-red-50/10' : 'border-slate-200 focus:border-[#0b3c5d] focus:bg-white'} rounded-xl focus:ring-1 focus:ring-[#0b3c5d]/20 outline-none text-slate-800 text-sm resize-none`}
            />
            <div className="flex justify-between items-center mt-1 px-1">
              <span className="text-xs text-slate-400 font-mono">
                {data.riferimentoSportivo.length}/1000 caratteri
              </span>
              <div className="flex items-center gap-1 text-slate-400 text-xs">
                <HelpCircle className="h-3 w-3" />
                <span>Massimo 1000 parole</span>
              </div>
            </div>
            {error && (
              <p className="text-xs text-red-500 mt-2 pl-1 font-medium">{error}</p>
            )}
          </div>

          <div className="bg-blue-50/50 rounded-2xl p-4 border border-blue-100/60 text-slate-600 text-xs leading-normal">
            <strong>Consiglio:</strong> Sembra una domanda complessa ma ognuno di noi ha qualcuno con cui confrontarsi, il nostro "Armadillo".
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-3 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all text-sm"
              id="sports-reference-back-btn"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Indietro</span>
            </button>

            <button
              type="submit"
              className="px-6 py-3 bg-[#0b3c5d] hover:bg-[#144d73] active:bg-[#062c47] text-white font-semibold rounded-xl flex items-center gap-1.5 shadow hover:shadow-md cursor-pointer transition-all text-sm"
              id="sports-reference-next-btn"
            >
              <span>Continua</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
