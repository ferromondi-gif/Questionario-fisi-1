/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QuestionnaireData } from '../types';
import { ArrowLeft, ArrowRight, ClipboardCheck, Sparkles } from 'lucide-react';

interface QuestionsPageProps {
  data: QuestionnaireData;
  onUpdate: (updates: Partial<QuestionnaireData>) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function QuestionsPage({ data, onUpdate, onNext, onBack }: QuestionsPageProps) {
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validate = () => {
    const tempErrors: { [key: string]: string } = {};
    if (!data.preparatore) tempErrors.preparatore = "Rispondi alla domanda sulla preparazione atletica.";
    if (!data.psicologo) tempErrors.psicologo = "Rispondi alla domanda sullo psicologo/mental coach.";
    if (!data.nutrizionista) tempErrors.nutrizionista = "Rispondi alla domanda sul nutrizionista.";
    if (!data.continuaStudi) tempErrors.continuaStudi = "Rispondi alla domanda sul proseguimento degli studi.";

    // Conditional details checking (only if Si and empty text)
    if (data.preparatore === 'si' && !data.preparatoreChi.trim()) {
      tempErrors.preparatoreChi = "Specifica chi è il tuo preparatore.";
    }
    if (data.psicologo === 'si' && !data.psicologoChi.trim()) {
      tempErrors.psicologoChi = "Specifica il nome del tuo psicologo o mental coach.";
    }
    if (data.nutrizionista === 'si' && !data.nutrizionistaChi.trim()) {
      tempErrors.nutrizionistaChi = "Specifica il nome del tuo nutrizionista.";
    }
    if (data.continuaStudi === 'si' && !data.continuaStudiChi.trim()) {
      tempErrors.continuaStudiChi = "Specifica cosa e dove intendi studiare.";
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
    field: 'preparatore' | 'psicologo' | 'nutrizionista' | 'continuaStudi',
    errorKey: string
  ) => {
    const options = [
      { label: 'Sì', value: 'si' as const, color: 'hover:border-emerald-500 checked:bg-emerald-50 focus:ring-emerald-200' },
      { label: 'No', value: 'no' as const, color: 'hover:border-red-400 focus:ring-red-100' },
      { label: 'Non rispondo', value: 'non_rispondo' as const, color: 'hover:border-slate-400 focus:ring-slate-100' }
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
                if (errors[errorKey]) setErrors(prev => ({ ...prev, [errorKey]: '' }));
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
      id="questions-page"
    >
      <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-2 mb-2">
          <ClipboardCheck className="h-4 w-4 text-[#008c45]" />
          <span className="text-xs font-mono font-bold tracking-wider text-[#008c45] uppercase">
            Passo 3 di 4 • Approfondimento
          </span>
        </div>

        <h3 className="font-display font-black text-2xl text-slate-800 tracking-tight leading-7 mb-6">
          Il tuo team e il tuo futuro
        </h3>

        <form onSubmit={handleNextSubmit} className="space-y-6" noValidate>
          {/* Question 1: Preparatore */}
          <div className="p-1 rounded-2xl">
            <label className="block text-sm font-semibold text-slate-700">
              Sei seguito da un preparatore atletico?
            </label>
            {renderChoiceButtons('preparatore', 'preparatore')}
            {errors.preparatore && (
              <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.preparatore}</p>
            )}

            <AnimatePresence initial={false}>
              {data.preparatore === 'si' && (
                <motion.div
                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                  animate={{ height: 'auto', opacity: 1, marginTop: 10 }}
                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden bg-slate-50 rounded-2xl p-4 border border-slate-100"
                >
                  <label htmlFor="preparatore-chi" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1 pl-1 flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-fisi-gold" />
                    <span>Se sì, quale figura ti segue? (Nome e cognome)</span>
                  </label>
                  <input
                    id="preparatore-chi"
                    type="text"
                    placeholder="Es. Prof. Mario Rossi"
                    value={data.preparatoreChi}
                    onChange={(e) => {
                      onUpdate({ preparatoreChi: e.target.value });
                      if (errors.preparatoreChi) setErrors(prev => ({ ...prev, preparatoreChi: '' }));
                    }}
                    className={`w-full px-4 py-2.5 bg-white border ${errors.preparatoreChi ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-[#0b3c5d]'} rounded-xl outline-none text-slate-800 text-sm`}
                  />
                  {errors.preparatoreChi && (
                    <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.preparatoreChi}</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Question 2: Psicologo / Mental coach */}
          <div className="p-1 rounded-2xl">
            <label className="block text-sm font-semibold text-slate-700">
              Sei seguito da uno psicologo o mental coach?
            </label>
            {renderChoiceButtons('psicologo', 'psicologo')}
            {errors.psicologo && (
              <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.psicologo}</p>
            )}

            <AnimatePresence initial={false}>
              {data.psicologo === 'si' && (
                <motion.div
                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                  animate={{ height: 'auto', opacity: 1, marginTop: 10 }}
                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden bg-slate-50 rounded-2xl p-4 border border-slate-100"
                >
                  <label htmlFor="psicologo-chi" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1 pl-1 flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-fisi-gold" />
                    <span>Se sì, chi? (Nome della figura professionale / società)</span>
                  </label>
                  <input
                    id="psicologo-chi"
                    type="text"
                    placeholder="Es. Dott.ssa Clara Bianchi"
                    value={data.psicologoChi}
                    onChange={(e) => {
                      onUpdate({ psicologoChi: e.target.value });
                      if (errors.psicologoChi) setErrors(prev => ({ ...prev, psicologoChi: '' }));
                    }}
                    className={`w-full px-4 py-2.5 bg-white border ${errors.psicologoChi ? 'border-red-400' : 'border-slate-200 focus:border-[#0b3c5d]'} rounded-xl outline-none text-slate-800 text-sm`}
                  />
                  {errors.psicologoChi && (
                    <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.psicologoChi}</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Question 3: Nutrizionista */}
          <div className="p-1 rounded-2xl">
            <label className="block text-sm font-semibold text-slate-700">
              Sei seguito da un nutrizionista?
            </label>
            {renderChoiceButtons('nutrizionista', 'nutrizionista')}
            {errors.nutrizionista && (
              <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.nutrizionista}</p>
            )}

            <AnimatePresence initial={false}>
              {data.nutrizionista === 'si' && (
                <motion.div
                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                  animate={{ height: 'auto', opacity: 1, marginTop: 10 }}
                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden bg-slate-50 rounded-2xl p-4 border border-slate-100"
                >
                  <label htmlFor="nutrizionista-chi" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1 pl-1 flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-fisi-gold" />
                    <span>Se sì, chi? (Nome dello specialista)</span>
                  </label>
                  <input
                    id="nutrizionista-chi"
                    type="text"
                    placeholder="Es. Dott. Rossi / Dott.ssa Verde"
                    value={data.nutrizionistaChi}
                    onChange={(e) => {
                      onUpdate({ nutrizionistaChi: e.target.value });
                      if (errors.nutrizionistaChi) setErrors(prev => ({ ...prev, nutrizionistaChi: '' }));
                    }}
                    className={`w-full px-4 py-2.5 bg-white border ${errors.nutrizionistaChi ? 'border-red-400' : 'border-slate-200 focus:border-[#0b3c5d]'} rounded-xl outline-none text-slate-800 text-sm`}
                  />
                  {errors.nutrizionistaChi && (
                    <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.nutrizionistaChi}</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Question 4: Continuità degli studi */}
          <div className="p-1 rounded-2xl">
            <label className="block text-sm font-semibold text-slate-700">
              Finite le superiori continuerai il percorso di studi?
            </label>
            {renderChoiceButtons('continuaStudi', 'continuaStudi')}
            {errors.continuaStudi && (
              <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.continuaStudi}</p>
            )}

            <AnimatePresence initial={false}>
              {data.continuaStudi === 'si' && (
                <motion.div
                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                  animate={{ height: 'auto', opacity: 1, marginTop: 10 }}
                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden bg-slate-50 rounded-2xl p-4 border border-slate-100"
                >
                  <label htmlFor="continua-studi-chi" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1 pl-1 flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-fisi-gold" />
                    <span>Se sì, cosa / dove progetti di studiare?</span>
                  </label>
                  <input
                    id="continua-studi-chi"
                    type="text"
                    placeholder="Es. Facoltà di Scienze Motorie all'Università degli studi di Torino"
                    value={data.continuaStudiChi}
                    onChange={(e) => {
                      onUpdate({ continuaStudiChi: e.target.value });
                      if (errors.continuaStudiChi) setErrors(prev => ({ ...prev, continuaStudiChi: '' }));
                    }}
                    className={`w-full px-4 py-2.5 bg-white border ${errors.continuaStudiChi ? 'border-red-400' : 'border-slate-200 focus:border-[#0b3c5d]'} rounded-xl outline-none text-slate-800 text-sm`}
                  />
                  {errors.continuaStudiChi && (
                    <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.continuaStudiChi}</p>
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
              id="questions-back-btn"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Indietro</span>
            </button>

            <button
              type="submit"
              className="px-6 py-3 bg-[#0b3c5d] hover:bg-[#144d73] active:bg-[#062c47] text-white font-semibold rounded-xl flex items-center gap-1.5 shadow hover:shadow-md cursor-pointer transition-all text-sm"
              id="questions-next-btn"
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
