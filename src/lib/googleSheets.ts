/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QuestionnaireData } from '../types';

interface SheetResponse {
  spreadsheetId: string;
  spreadsheetUrl: string;
}

const SHEET_NAME = "Squadra C - Risposte Questionario";

const HEADERS = [
  "Data Registrazione (UTC)",
  "Email Atleta",
  "Nome",
  "Cognome",
  "Data di Nascita",
  "Luogo di Residenza",
  "Tipologia Area (Città/Paese)",
  "Zona Residenza (Centro/Tranquilla)",
  "Riferimento Sportivo",
  "Preparatore?",
  "Chi Preparatore",
  "Psicologo/Mental Coach?",
  "Chi Psicologo/Mental Coach",
  "Nutrizionista?",
  "Chi Nutrizionista",
  "Continuerà Studi?",
  "Dettaglio Studi (Cosa / Dove)",
  "Presentazione Personale"
];

/**
 * Searches the user's active Google Drive folder for an existing spreadsheet matching our exact title.
 * Returns the spreadsheet ID and URL if found, or null otherwise.
 */
export async function findExistingSpreadsheet(accessToken: string): Promise<SheetResponse | null> {
  const query = encodeURIComponent(`name = '${SHEET_NAME}' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false`);
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,webViewLink)&pageSize=1`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Errore durante la ricerca di Google Sheets: ${response.statusText}`);
    }

    const data = await response.json();
    if (data.files && data.files.length > 0) {
      return {
        spreadsheetId: data.files[0].id,
        spreadsheetUrl: data.files[0].webViewLink,
      };
    }
  } catch (error) {
    console.error("Errore durante la ricerca nel Drive:", error);
  }
  return null;
}

/**
 * Creates a brand-new Google Spreadsheet with the name of our questionnaire in the user's Active Drive.
 */
export async function createNewSpreadsheet(accessToken: string): Promise<{ id: string; url: string; firstSheetTitle: string }> {
  const url = 'https://sheets.googleapis.com/v4/spreadsheets';

  const body = {
    properties: {
      title: SHEET_NAME,
    },
    sheets: [
      {
        properties: {
          title: "Risposte",
        },
      },
    ],
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Impossibile creare Google Sheet: ${response.status} - ${errText}`);
  }

  const data = await response.json();
  const firstSheetTitle = data.sheets?.[0]?.properties?.title || "Risposte";

  return {
    id: data.spreadsheetId,
    url: data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    firstSheetTitle,
  };
}

/**
 * Fetches sheet properties metadata to dynamically resolve the first sheet's name.
 */
export async function getFirstSheetTitle(spreadsheetId: string, accessToken: string): Promise<string> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=sheets(properties(title))`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Impossibile recuperare metadati del foglio: ${response.statusText}`);
  }

  const data = await response.json();
  return data.sheets?.[0]?.properties?.title || "Risposte";
}

/**
 * Appends rows dynamically to a target Google Spreadsheet
 */
export async function appendRowToSpreadsheet(
  spreadsheetId: string,
  sheetTitle: string,
  rowValues: any[],
  accessToken: string
): Promise<void> {
  const range = `${sheetTitle}!A1`;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED`;

  const body = {
    range,
    majorDimension: "ROWS",
    values: [rowValues],
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Impossibile inserire i dati nel foglio di calcolo: ${response.status} - ${errText}`);
  }
}

/**
 * High-level orchestration that connects the sheet flow.
 * Search, create if empty with titles, format rows and submit safely.
 */
export async function saveQuestionnaireResponse(
  data: QuestionnaireData,
  athleteEmail: string,
  accessToken: string
): Promise<string> {
  let spreadsheetId = "";
  let spreadsheetUrl = "";
  let sheetTitle = "";

  // 1. Look for existing Sheets File
  const existingSheet = await findExistingSpreadsheet(accessToken);

  if (existingSheet) {
    spreadsheetId = existingSheet.spreadsheetId;
    spreadsheetUrl = existingSheet.spreadsheetUrl;
    sheetTitle = await getFirstSheetTitle(spreadsheetId, accessToken);
  } else {
    // 2. Create a new Sheet
    const newSheet = await createNewSpreadsheet(accessToken);
    spreadsheetId = newSheet.id;
    spreadsheetUrl = newSheet.url;
    sheetTitle = newSheet.firstSheetTitle;

    // 3. Populate newly created sheet with top Header columns
    await appendRowToSpreadsheet(spreadsheetId, sheetTitle, HEADERS, accessToken);
  }

  // 4. Transform Form payload into column cell values
  const dateStr = new Date().toISOString();
  const formatChoice = (val: 'si' | 'no' | 'non_rispondo' | '') => {
    if (val === 'si') return 'Sì';
    if (val === 'no') return 'No';
    if (val === 'non_rispondo') return 'Non voglio rispondere';
    return '';
  };

  const areaChoice = (val: 'paese' | 'citta' | '') => {
    if (val === 'paese') return 'Paese';
    if (val === 'citta') return 'Città';
    return '';
  };

  const zoneChoice = (val: 'tranquilla' | 'centro' | '') => {
    if (val === 'tranquilla') return 'Zona Tranquilla';
    if (val === 'centro') return 'Centro';
    return '';
  };

  const record = [
    dateStr,
    athleteEmail,
    data.nome,
    data.cognome,
    data.dataNascita,
    data.luogo,
    areaChoice(data.tipoComune),
    zoneChoice(data.zonaComune),
    data.riferimentoSportivo,
    formatChoice(data.preparatore),
    data.preparatoreChi || "-",
    formatChoice(data.psicologo),
    data.psicologoChi || "-",
    formatChoice(data.nutrizionista),
    data.nutrizionistaChi || "-",
    formatChoice(data.continuaStudi),
    data.continuaStudiChi || "-",
    data.descrizione || "-"
  ];

  // 5. Append values row sequentially
  await appendRowToSpreadsheet(spreadsheetId, sheetTitle, record, accessToken);

  return spreadsheetUrl;
}
