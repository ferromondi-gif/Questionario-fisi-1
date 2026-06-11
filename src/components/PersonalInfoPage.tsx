/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { motion } from 'motion/react';
import { QuestionnaireData } from '../types';
import { ArrowLeft, ArrowRight, MapPin, Building2, TreePine, Sparkles } from 'lucide-react';

interface PersonalInfoPageProps {
  data: QuestionnaireData;
  onUpdate: (updates: Partial<QuestionnaireData>) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function PersonalInfoPage({ data, onUpdate, onNext, onBack }: PersonalInfoPageProps) {
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validate = () => {
    const tempErrors: { [key: string]: string } = {};
    if (!data.nome.trim()) tempErrors.nome = "Il nome è obbligatorio";
    if (!data.cognome.trim()) tempErrors.cognome = "Il cognome è obbligatorio";
    if (!data.email.trim()) {
      tempErrors.email = "L'email è obbligatoria";
    } else if (!/\S+@\S+\.\S+/.test(data.email)) {
      tempErrors.email = "Inserisci un indirizzo email valido";
    }
    if (!data.telefono.trim()) {
      tempErrors.telefono = "Il numero di telefono è obbligatorio";
    }
    if (!data.dataNascita) tempErrors.dataNascita = "La data di nascita è obbligatoria";
    if (!data.luogo.trim()) tempErrors.luogo = "Il luogo di residenza è obbligatorio";
    if (!data.tipoComune) tempErrors.tipoComune = "Seleziona se abiti in paese o in città";
    if (!data.zonaComune) tempErrors.zonaComune = "Seleziona se abiti in centro o in una zona tranquilla";

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleNextSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onNext();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-xl mx-auto"
      id="personal-info-page"
    >
      <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="h-4 w-4 text-[#008c45]" />
          <span className="text-xs font-mono font-bold tracking-wider text-[#008c45] uppercase">
            Passo 1 di 4 • Informazioni Generali
          </span>
        </div>
        
        <h3 className="font-display font-black text-2xl text-slate-800 tracking-tight leading-7 mb-6">
          Chi sei e dove risiedi?
        </h3>

        <form onSubmit={handleNextSubmit} className="space-y-5" noValidate>
          {/* Nome e Cognome */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="nome-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 pl-1">
                Nome
              </label>
              <input
                id="nome-input"
                type="text"
                placeholder="Inserisci il tuo nome"
                value={data.nome}
                onChange={(e) => {
                  onUpdate({ nome: e.target.value });
                  if (errors.nome) setErrors(prev => ({ ...prev, nome: '' }));
                }}
                className={`w-full px-4 py-3 bg-slate-50 border ${errors.nome ? 'border-red-400 focus:border-red-500 bg-red-50/10' : 'border-slate-200 focus:border-[#0b3c5d] focus:bg-white'} rounded-xl focus:ring-1 focus:ring-[#0b3c5d]/20 outline-none text-slate-800 text-sm`}
              />
              {errors.nome && (
                <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.nome}</p>
              )}
            </div>

            <div>
              <label htmlFor="cognome-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 pl-1">
                Cognome
              </label>
              <input
                id="cognome-input"
                type="text"
                placeholder="Inserisci il tuo cognome"
                value={data.cognome}
                onChange={(e) => {
                  onUpdate({ cognome: e.target.value });
                  if (errors.cognome) setErrors(prev => ({ ...prev, cognome: '' }));
                }}
                className={`w-full px-4 py-3 bg-slate-50 border ${errors.cognome ? 'border-red-400 focus:border-red-500 bg-red-50/10' : 'border-slate-200 focus:border-[#0b3c5d] focus:bg-white'} rounded-xl focus:ring-1 focus:ring-[#0b3c5d]/20 outline-none text-slate-800 text-sm`}
              />
              {errors.cognome && (
                <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.cognome}</p>
              )}
            </div>
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 pl-1">
              Indirizzo Email
            </label>
            <input
              id="email-input"
              type="email"
              placeholder="Inserisci la tua email (es. mario.rossi@gmail.com)"
              value={data.email}
              onChange={(e) => {
                onUpdate({ email: e.target.value });
                if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
              }}
              className={`w-full px-4 py-3 bg-slate-50 border ${errors.email ? 'border-red-400 focus:border-red-500 bg-red-50/10' : 'border-slate-200 focus:border-[#0b3c5d] focus:bg-white'} rounded-xl focus:ring-1 focus:ring-[#0b3c5d]/20 outline-none text-slate-800 text-sm`}
            />
            {errors.email && (
              <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.email}</p>
            )}
          </div>

          {/* Telefono */}
          <div>
            <label htmlFor="telefono-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 pl-1">
              Numero di Telefono
            </label>
            <input
              id="telefono-input"
              type="tel"
              placeholder="Inserisci il tuo numero di cellulare (es. +39 333 1234567)"
              value={data.telefono}
              onChange={(e) => {
                onUpdate({ telefono: e.target.value });
                if (errors.telefono) setErrors(prev => ({ ...prev, telefono: '' }));
              }}
              className={`w-full px-4 py-3 bg-slate-50 border ${errors.telefono ? 'border-red-400 focus:border-red-500 bg-red-50/10' : 'border-slate-200 focus:border-[#0b3c5d] focus:bg-white'} rounded-xl focus:ring-1 focus:ring-[#0b3c5d]/20 outline-none text-slate-800 text-sm`}
            />
            {errors.telefono && (
              <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.telefono}</p>
            )}
          </div>

          {/* Data di nascita */}
          <div>
            <label htmlFor="dob-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 pl-1">
              Data di nascita
            </label>
            <input
              id="dob-input"
              type="date"
              value={data.dataNascita}
              onChange={(e) => {
                onUpdate({ dataNascita: e.target.value });
                if (errors.dataNascita) setErrors(prev => ({ ...prev, dataNascita: '' }));
              }}
              className={`w-full px-4 py-3 bg-slate-50 border ${errors.dataNascita ? 'border-red-400 focus:border-red-500 bg-red-50/10' : 'border-slate-200 focus:border-[#0b3c5d] focus:bg-white'} rounded-xl focus:ring-1 focus:ring-[#0b3c5d]/20 outline-none text-slate-800 text-sm`}
            />
            {errors.dataNascita && (
              <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.dataNascita}</p>
            )}
          </div>

          {/* Luogo (Città, Provincia, Comune) */}
          <div>
            <label htmlFor="luogo-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 pl-1 flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              <span>Dove abiti? (Comune / Provincia)</span>
            </label>
            <input
              id="luogo-input"
              type="text"
              placeholder="Es. Milano (MI), Bormio (SO)"
              value={data.luogo}
              onChange={(e) => {
                onUpdate({ luogo: e.target.value });
                if (errors.luogo) setErrors(prev => ({ ...prev, luogo: '' }));
              }}
              className={`w-full px-4 py-3 bg-slate-50 border ${errors.luogo ? 'border-red-400 focus:border-red-500 bg-red-50/10' : 'border-slate-200 focus:border-[#0b3c5d] focus:bg-white'} rounded-xl focus:ring-1 focus:ring-[#0b3c5d]/20 outline-none text-slate-800 text-sm`}
            />
            {errors.luogo && (
              <p className="text-xs text-red-500 mt-1 pl-1 font-medium">{errors.luogo}</p>
            )}
          </div>

          {/* Tipo di Comune (Citta o Paese) - Custom selectors styled as modern cards */}
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 pl-1">
              Il luogo in cui vivi è un Paese o una Città?
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  onUpdate({ tipoComune: 'paese' });
                  if (errors.tipoComune) setErrors(prev => ({ ...prev, tipoComune: '' }));
                }}
                className={`flex flex-col items-center justify-center p-4 rounded-2xl border text-center relative cursor-pointer transition ${
                  data.tipoComune === 'paese'
                    ? 'border-[#0b3c5d] bg-sky-50/30 text-[#0b3c5d] ring-1 ring-[#0b3c5d]'
                    : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                }`}
                id="tipo-comune-paese"
              >
                <TreePine className={`h-6 w-6 mb-2 ${data.tipoComune === 'paese' ? 'text-[#0b3c5d]' : 'text-slate-400'}`} />
                <span className="text-sm font-bold">In un Paese</span>
                <span className="text-[10px] text-slate-400 mt-1">Regioni montane o agricole</span>
                {data.tipoComune === 'paese' && (
                  <span className="absolute top-2 right-2 flex h-2 w-2 rounded-full bg-[#0b3c5d]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onUpdate({ tipoComune: 'citta' });
                  if (errors.tipoComune) setErrors(prev => ({ ...prev, tipoComune: '' }));
                }}
                className={`flex flex-col items-center justify-center p-4 rounded-2xl border text-center relative cursor-pointer transition ${
                  data.tipoComune === 'citta'
                    ? 'border-[#0b3c5d] bg-sky-50/30 text-[#0b3c5d] ring-1 ring-[#0b3c5d]'
                    : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                }`}
                id="tipo-comune-citta"
              >
                <Building2 className={`h-6 w-6 mb-2 ${data.tipoComune === 'citta' ? 'text-[#0b3c5d]' : 'text-slate-400'}`} />
                <span className="text-sm font-bold">In una Città</span>
                <span className="text-[10px] text-slate-400 mt-1">Aree urbane, medie o grandi</span>
                {data.tipoComune === 'citta' && (
                  <span className="absolute top-2 right-2 flex h-2 w-2 rounded-full bg-[#0b3c5d]" />
                )}
              </button>
            </div>
            {errors.tipoComune && (
              <p className="text-xs text-red-500 mt-1.5 pl-1 font-medium">{errors.tipoComune}</p>
            )}
          </div>

          {/* Zona del Comune (Tranquilla o Centro) */}
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 pl-1">
              In quale zona si trova la tua abitazione?
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  onUpdate({ zonaComune: 'tranquilla' });
                  if (errors.zonaComune) setErrors(prev => ({ ...prev, zonaComune: '' }));
                }}
                className={`flex flex-col items-center justify-center p-4 rounded-2xl border text-center relative cursor-pointer transition ${
                  data.zonaComune === 'tranquilla'
                    ? 'border-[#0b3c5d] bg-sky-50/30 text-[#0b3c5d] ring-1 ring-[#0b3c5d]'
                    : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                }`}
                id="zona-comune-tranquilla"
              >
                <span className="text-sm font-bold">Zona Tranquilla</span>
                <span className="text-[10px] text-slate-400 mt-1">Periferia, residenziale o isolata</span>
                {data.zonaComune === 'tranquilla' && (
                  <span className="absolute top-2 right-2 flex h-2 w-2 rounded-full bg-[#0b3c5d]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onUpdate({ zonaComune: 'centro' });
                  if (errors.zonaComune) setErrors(prev => ({ ...prev, zonaComune: '' }));
                }}
                className={`flex flex-col items-center justify-center p-4 rounded-2xl border text-center relative cursor-pointer transition ${
                  data.zonaComune === 'centro'
                    ? 'border-[#0b3c5d] bg-sky-50/30 text-[#0b3c5d] ring-1 ring-[#0b3c5d]'
                    : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                }`}
                id="zona-comune-centro"
              >
                <span className="text-sm font-bold">In Centro</span>
                <span className="text-[10px] text-slate-400 mt-1">Zona centrale, trafficata o attiva</span>
                {data.zonaComune === 'centro' && (
                  <span className="absolute top-2 right-2 flex h-2 w-2 rounded-full bg-[#0b3c5d]" />
                )}
              </button>
            </div>
            {errors.zonaComune && (
              <p className="text-xs text-red-500 mt-1.5 pl-1 font-medium">{errors.zonaComune}</p>
            )}
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-3 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer transition-all text-sm"
              id="personal-info-back-btn"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Indietro</span>
            </button>

            <button
              type="submit"
              className="px-6 py-3 bg-[#0b3c5d] hover:bg-[#144d73] active:bg-[#062c47] text-white font-semibold rounded-xl flex items-center gap-1.5 shadow hover:shadow-md cursor-pointer transition-all text-sm"
              id="personal-info-next-btn"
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
