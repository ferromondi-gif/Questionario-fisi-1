/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { motion } from 'motion/react';
import { QuestionnaireData } from '../types';
import { ArrowLeft, Send, Sparkles, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';

interface DescriptionPageProps {
  data: QuestionnaireData;
  onSubmit: () => void;
  onBack: () => void;
  onUpdate: (updates: Partial<QuestionnaireData>) => void;
  isSubmitting: boolean;
  submitError: string | null;
}

export default function DescriptionPage({
  data,
  onSubmit,
  onBack,
  onUpdate,
  isSubmitting,
  submitError,
}: DescriptionPageProps) {
  const [error, setError] = useState<string>('');

  const handleFinalSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!data.descrizione.trim()) {
      setError("Inserisci almeno qualche parola di presentazione prima di trasmettere il modulo.");
      return;
    }
    setError('');
    onSubmit();
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-xl mx-auto"
      id="description-page"
    >
      <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="h-4 w-4 text-[#cd212a]" />
          <span className="text-xs font-mono font-bold tracking-wider text-[#cd212a] uppercase">
            Passo 4 di 4 • Presentazione Libera
          </span>
        </div>

        <h3 className="font-display font-black text-2xl text-slate-800 tracking-tight leading-7 mb-2">
          Raccontaci qualcosa su di te
        </h3>
        <p className="text-slate-500 text-sm mb-6 leading-relaxed">
          Per adesso non ci conosciamo, se hai voglia mi sarebbe d’aiuto una breve descrizione su di te...
        </p>

        <form onSubmit={handleFinalSubmit} className="space-y-6" noValidate>
          {/* Description Text Area */}
          <div className="relative">
            <textarea
              id="descrizione-textarea"
              value={data.descrizione}
              onChange={(e) => {
                onUpdate({ descrizione: e.target.value });
                if (error) setError('');
              }}
              rows={5}
              maxLength={1500}
              placeholder="Puoi inserire le tue passioni, quali sono i tuoi sogni nello sport e nella vita, i tuoi punti di forza o altro che desideri farci sapere..."
              className={`w-full px-4 py-3 bg-slate-50 border ${error ? 'border-red-400 focus:border-red-500 bg-red-50/10' : 'border-slate-200 focus:border-[#0b3c5d] focus:bg-white'} rounded-xl focus:ring-1 focus:ring-[#0b3c5d]/20 outline-none text-slate-800 text-sm resize-none`}
            />
            <div className="flex justify-between items-center mt-1 px-1">
              <span className="text-xs text-slate-400 font-mono">
                {data.descrizione.length}/1500 caratteri
              </span>
            </div>
            {error && (
              <p className="text-xs text-red-500 mt-2 pl-1 font-medium">{error}</p>
            )}
          </div>

          <div className="h-[1px] w-full bg-slate-100 my-6" />

          {/* Privacy Statement and Staff Notice Card */}
          <div className="bg-sky-50/50 border border-sky-100 rounded-2xl p-5 text-left" id="privacy-notice-panel">
            <h4 className="text-sm font-bold text-[#0b3c5d] mb-2 flex items-center gap-1.5 font-sans">
              <CheckCircle className="h-4 w-4 text-emerald-600" />
              Informativa sulla Riservatezza
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              La compilazione è del tutto riservata. <strong>I dati non saranno diffusi e rimarranno solo allo staff</strong> della Federazione Italiana Sport Invernali (FISI). Le tue risposte verranno utilizzate esclusivamente per supportare l'attività sportiva e la crescita degli atleti.
            </p>
          </div>

          {/* Form Submit Error Notification */}
          {submitError && (
            <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-700 text-xs text-left" id="submit-error-banner">
              <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">Impossibile completare il salvataggio</p>
                <p className="leading-relaxed">{submitError}</p>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onBack}
              className="px-5 py-3 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              id="description-back-btn"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Indietro</span>
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-3 bg-[#0b3c5d] hover:bg-[#144d73] active:bg-[#062c47] text-white font-semibold rounded-xl flex items-center gap-1.5 shadow hover:shadow-md cursor-pointer transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              id="description-submit-btn"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Invio in corso...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Trasmetti Questionario</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
