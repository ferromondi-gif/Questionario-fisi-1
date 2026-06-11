/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QuestionnaireData } from '../types';
import { ArrowLeft, ArrowRight, Activity, Sparkles } from 'lucide-react';

interface InjuriesPageProps {
  data: QuestionnaireData;
  onUpdate: (updates: Partial<QuestionnaireData>) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function InjuriesPage({ data, onUpdate, onNext, onBack }: InjuriesPageProps) {
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validate = () => {
    const tempErrors: { [key: string]: string } = {};
    if (!data.infortuniPregressi) {
      tempErrors.infortuniPregressi = "Rispondi alla domanda sugli infortuni pregressi.";
    }
    if (!data.infortuniInCorso) {
      tempErrors.infortuniInCorso = "Rispondi alla domanda sugli infortuni attualmente in corso.";
    }

    // Conditional details checking
    if (data.infortuniPregressi === 'si' && !data.infortuniPregressiDettaglio.trim()) {
      tempErrors.infortuniPregressiDettaglio = "Ti chiediamo di specificare i dettagli degli infortuni pregressi gravi.";
    }
    if (data.infortuniInCorso === 'si' && !data.infortuniInCorsoDettaglio.trim()) {
      tempErrors.infortuniInCorsoDettaglio = "Ti chiediamo di descrivere l'infortunio in corso.";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleNextSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onNext();
    }
  };

  const renderChoiceButtons = (
    field: 'infortuniPregressi' | 'infortuniInCorso',
    errorKey: string
  ) => {
    const options = [
      { label: 'Sì', value: 'si' as const },
      { label: 'No', value: 'no' as const },
      { label: 'Non rispondo', value: 'non_rispondo' as const }
    ];

    return (
      <div className="flex flex-col sm:flex-row gap-2 mt-2">
        {options.map((opt) => {
          const isSelected = data[field] === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onUpdate({ [field]: opt.value });
                // Reset errors for this field
                if (errors[errorKey]) {
                  setErrors(prev => ({ ...prev, [errorKey]: '' }));
                }
              }}
              className={`flex-1 py-2.5 px-4 rounded-xl border text-sm font-semibold text-center cursor-pointer transition-all ${
                isSelected
                  ? 'border-[#0b3c5d] bg-sky-50/40 text-[#0b3c5d] font-bold shadow-sm'
                  : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
              }`}
              id={`choice-${field}-${opt.value}`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-xl mx-auto"
      id="injuries-page"
    >
      <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-2 mb-2">
          <Activity className="h-4 w-4 text-[#008c45]" />
          <span className="text-xs font-mono font-bold tracking-wider text-[#008c45] uppercase">
            Passo 2 di 5 • Salute e Condizione Fisica
          </span>
        </div>

        <h3 className="font-display font-black text-2xl text-slate-800 tracking-tight leading-7 mb-6">
          Infortuni e Condizione Medica
        </h3>

        <form onSubmit={handleNextSubmit} className="space-y-6" noValidate>
          {/* Question 1: Infortuni Pregressi */}
          <div className="p-1 rounded-2xl">
            <label className="block text-sm font-semibold text-slate-700">
              Hai avuto infortuni pregressi gravi nel corso della tua carriera?
            </label>
            {renderChoiceButtons('infortuniPregressi', 'infortuniPregressi')}
            {errors.infortuniPregressi && (
              <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.infortuniPregressi}</p>
            )}

            <AnimatePresence initial={false}>
              {data.infortuniPregressi === 'si' && (
                <motion.div
                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                  animate={{ height: 'auto', opacity: 1, marginTop: 10 }}
                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden bg-slate-50 rounded-2xl p-4 border border-slate-100"
                >
                  <label htmlFor="infortuni-pregressi-dettaglio" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 pl-1 flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-fisi-gold" />
                    <span>Dettagli infortuni pregressi (Cosa è successo e quando)</span>
                  </label>
                  <textarea
                    id="infortuni-pregressi-dettaglio"
                    rows={3}
                    placeholder="Es. Rottura del legamento crociato anteriore del ginocchio destro a Gennaio 2024. Operato e recuperato completamente."
                    value={data.infortuniPregressiDettaglio}
                    onChange={(e) => {
                      onUpdate({ infortuniPregressiDettaglio: e.target.value });
                      if (errors.infortuniPregressiDettaglio) {
                        setErrors(prev => ({ ...prev, infortuniPregressiDettaglio: '' }));
                      }
                    }}
                    className={`w-full px-4 py-2.5 bg-white border ${errors.infortuniPregressiDettaglio ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-[#0b3c5d]'} rounded-xl outline-none text-slate-800 text-sm resize-none`}
                  />
                  {errors.infortuniPregressiDettaglio && (
                    <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.infortuniPregressiDettaglio}</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Question 2: Infortuni in Corso */}
          <div className="p-1 rounded-2xl">
            <label className="block text-sm font-semibold text-slate-700">
              Hai infortuni attualmente in corso o in fase di recupero?
            </label>
            {renderChoiceButtons('infortuniInCorso', 'infortuniInCorso')}
            {errors.infortuniInCorso && (
              <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.infortuniInCorso}</p>
            )}

            <AnimatePresence initial={false}>
              {data.infortuniInCorso === 'si' && (
                <motion.div
                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                  animate={{ height: 'auto', opacity: 1, marginTop: 10 }}
                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden bg-slate-50 rounded-2xl p-4 border border-slate-100"
                >
                  <label htmlFor="infortuni-in-corso-dettaglio" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 pl-1 flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-fisi-gold" />
                    <span>Dettagli infortunio in corso (Stato attuale e tempi previsti)</span>
                  </label>
                  <textarea
                    id="infortuni-in-corso-dettaglio"
                    rows={3}
                    placeholder="Es. Leggera infiammazione al tendine d'Achille sinistro. Attualmente sotto fisioterapia, rientro previsto fra 2 settimane."
                    value={data.infortuniInCorsoDettaglio}
                    onChange={(e) => {
                      onUpdate({ infortuniInCorsoDettaglio: e.target.value });
                      if (errors.infortuniInCorsoDettaglio) {
                        setErrors(prev => ({ ...prev, infortuniInCorsoDettaglio: '' }));
                      }
                    }}
                    className={`w-full px-4 py-2.5 bg-white border ${errors.infortuniInCorsoDettaglio ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-[#0b3c5d]'} rounded-xl outline-none text-slate-800 text-sm resize-none`}
                  />
                  {errors.infortuniInCorsoDettaglio && (
                    <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.infortuniInCorsoDettaglio}</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-3 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all text-sm"
              id="injuries-back-btn"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Indietro</span>
            </button>

            <button
              type="submit"
              className="px-6 py-3 bg-[#0b3c5d] hover:bg-[#144d73] active:bg-[#062c47] text-white font-semibold rounded-xl flex items-center gap-1.5 shadow hover:shadow-md cursor-pointer transition-all text-sm"
              id="injuries-next-btn"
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
