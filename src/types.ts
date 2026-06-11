/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface QuestionnaireData {
  // Page 1: Soprannome
  soprannome: string;

  // Page 2: Personal Info
  nome: string;
  cognome: string;
  email: string;
  telefono: string;
  dataNascita: string;
  luogo: string;
  tipoComune: 'paese' | 'citta' | '';
  zonaComune: 'tranquilla' | 'centro' | '';

  // New Page: Infortuni
  infortuniPregressi: 'si' | 'no' | 'non_rispondo' | '';
  infortuniPregressiDettaglio: string;
  infortuniInCorso: 'si' | 'no' | 'non_rispondo' | '';
  infortuniInCorsoDettaglio: string;

  // Page 3: Sports Reference
  riferimentoSportivo: string;

  // Page 4: Yes/No/Declined questions + textual expansions
  preparatore: 'si' | 'no' | 'non_rispondo' | '';
  preparatoreChi: string;

  psicologo: 'si' | 'no' | 'non_rispondo' | '';
  psicologoChi: string;

  nutrizionista: 'si' | 'no' | 'non_rispondo' | '';
  nutrizionistaChi: string;

  continuaStudi: 'si' | 'no' | 'non_rispondo' | '';
  continuaStudiChi: string; // Cosa/dove continuerai a studiare

  // Page 5: Description
  descrizione: string;
}

export const initialQuestionnaireData: QuestionnaireData = {
  soprannome: '',
  nome: '',
  cognome: '',
  email: '',
  telefono: '',
  dataNascita: '',
  luogo: '',
  tipoComune: '',
  zonaComune: '',
  infortuniPregressi: '',
  infortuniPregressiDettaglio: '',
  infortuniInCorso: '',
  infortuniInCorsoDettaglio: '',
  riferimentoSportivo: '',
  preparatore: '',
  preparatoreChi: '',
  psicologo: '',
  psicologoChi: '',
  nutrizionista: '',
  nutrizionistaChi: '',
  continuaStudi: '',
  continuaStudiChi: '',
  descrizione: '',
};
