import express from "express";
import path from "path";
import fs from "fs";

interface Submission {
  id: string;
  timestamp: string;
  soprannome: string;
  nome: string;
  cognome: string;
  email: string;
  telefono: string;
  dataNascita: string;
  luogo: string;
  tipoComune: string;
  zonaComune: string;
  infortuniPregressi: string;
  infortuniPregressiDettaglio: string;
  infortuniInCorso: string;
  infortuniInCorsoDettaglio: string;
  riferimentoSportivo: string;
  preparatore: string;
  preparatoreChi: string;
  psicologo: string;
  psicologoChi: string;
  nutrizionista: string;
  nutrizionistaChi: string;
  continuaStudi: string;
  continuaStudiChi: string;
  descrizione: string;
  syncedToSheets: boolean;
}

// Ensure data folder exists
const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const SUBMISSIONS_FILE = path.join(DATA_DIR, "submissions.json");
const CONFIG_FILE = path.join(DATA_DIR, "config.json");

// Load local files safely
function loadSubmissions(): Submission[] {
  try {
    if (fs.existsSync(SUBMISSIONS_FILE)) {
      const content = fs.readFileSync(SUBMISSIONS_FILE, "utf-8");
      return JSON.parse(content);
    }
  } catch (error) {
    console.error("Errore lettura database locale:", error);
  }
  return [];
}

function saveSubmissions(list: Submission[]) {
  try {
    fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify(list, null, 2), "utf-8");
  } catch (error) {
    console.error("Errore scrittura database locale:", error);
  }
}

interface ServerConfig {
  adminAccessToken: string | null;
  spreadsheetId: string | null;
  spreadsheetUrl: string | null;
}

function loadConfig(): ServerConfig {
  const defaultId = "18YBw2eZyKsmC2Ds1kguPRkf8WRRrTxV9dlbDchM6hPc";
  const defaultUrl = "https://docs.google.com/spreadsheets/d/18YBw2eZyKsmC2Ds1kguPRkf8WRRrTxV9dlbDchM6hPc/edit";
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const content = fs.readFileSync(CONFIG_FILE, "utf-8");
      const cfg = JSON.parse(content);
      cfg.spreadsheetId = defaultId;
      cfg.spreadsheetUrl = defaultUrl;
      return cfg;
    }
  } catch (err) {
    console.error("Errore lettura config:", err);
  }
  return { 
    adminAccessToken: null, 
    spreadsheetId: defaultId, 
    spreadsheetUrl: defaultUrl 
  };
}

function saveConfig(cfg: ServerConfig) {
  try {
    cfg.spreadsheetId = "18YBw2eZyKsmC2Ds1kguPRkf8WRRrTxV9dlbDchM6hPc";
    cfg.spreadsheetUrl = "https://docs.google.com/spreadsheets/d/18YBw2eZyKsmC2Ds1kguPRkf8WRRrTxV9dlbDchM6hPc/edit";
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2), "utf-8");
  } catch (err) {
    console.error("Errore salvataggio config:", err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Anonymous Form Submission
  app.post("/api/submit", (req, res) => {
    try {
      const { data } = req.body;
      if (!data) {
        return res.status(400).json({ error: "Dati mancanti nell'invio" });
      }

      const submissions = loadSubmissions();
      const newSubmission: Submission = {
        id: Math.random().toString(36).substring(2, 11),
        timestamp: new Date().toISOString(),
        soprannome: data.soprannome || "",
        nome: data.nome || "",
        cognome: data.cognome || "",
        email: data.email || "",
        telefono: data.telefono || "",
        dataNascita: data.dataNascita || "",
        luogo: data.luogo || "",
        tipoComune: data.tipoComune || "",
        zonaComune: data.zonaComune || "",
        infortuniPregressi: data.infortuniPregressi || "",
        infortuniPregressiDettaglio: data.infortuniPregressiDettaglio || "",
        infortuniInCorso: data.infortuniInCorso || "",
        infortuniInCorsoDettaglio: data.infortuniInCorsoDettaglio || "",
        riferimentoSportivo: data.riferimentoSportivo || "",
        preparatore: data.preparatore || "",
        preparatoreChi: data.preparatoreChi || "",
        psicologo: data.psicologo || "",
        psicologoChi: data.psicologoChi || "",
        nutrizionista: data.nutrizionista || "",
        nutrizionistaChi: data.nutrizionistaChi || "",
        continuaStudi: data.continuaStudi || "",
        continuaStudiChi: data.continuaStudiChi || "",
        descrizione: data.descrizione || "",
        syncedToSheets: false,
      };

      submissions.push(newSubmission);
      saveSubmissions(submissions);

      // Attempt background flow to append directly to spreadsheet if active administrative token exists
      const config = loadConfig();
      if (config.adminAccessToken && config.spreadsheetId) {
        // We do not wait for the Google write to block the client response. It's fully asynchronous!
        appendRowToSheetsBackground(newSubmission, config.adminAccessToken, config.spreadsheetId)
          .then((success) => {
            if (success) {
              const updated = loadSubmissions();
              const found = updated.find(s => s.id === newSubmission.id);
              if (found) {
                found.syncedToSheets = true;
                saveSubmissions(updated);
                console.log(`[Google Sheets] Sincronizzato con successo: ${newSubmission.nome} ${newSubmission.cognome}`);
              }
            }
          })
          .catch(err => {
            console.warn("[Google Sheets] Impossibile inviare in sincrono background:", err.message);
          });
      }

      res.json({ success: true, submissionId: newSubmission.id });
    } catch (e: any) {
      console.error("Errore durante submit:", e);
      res.status(500).json({ error: "Errore interno durante il salvataggio." });
    }
  });

  // API Route: Admin Retrieve Submissions
  app.get("/api/admin/submissions", (req, res) => {
    const list = loadSubmissions();
    res.json(list);
  });

  // API Route: Reset submissions (Admin utility)
  app.post("/api/admin/reset", (req, res) => {
    saveSubmissions([]);
    res.json({ success: true });
  });

  // API Route: Retrieve Active Admin Credentials
  app.get("/api/admin/config", (req, res) => {
    const config = loadConfig();
    res.json({
      configured: !!config.adminAccessToken,
      spreadsheetId: config.spreadsheetId,
      spreadsheetUrl: config.spreadsheetUrl,
    });
  });

  // API Route: Set Active Admin Token & Spreadsheet
  app.post("/api/admin/config", (req, res) => {
    const { accessToken, spreadsheetId, spreadsheetUrl } = req.body;
    const config = loadConfig();

    if (accessToken !== undefined) config.adminAccessToken = accessToken;
    if (spreadsheetId !== undefined) config.spreadsheetId = spreadsheetId;
    if (spreadsheetUrl !== undefined) config.spreadsheetUrl = spreadsheetUrl;

    saveConfig(config);
    res.json({ success: true, spreadsheetUrl: config.spreadsheetUrl });
  });

  // API Route: Attempt manual sync of all unsynced rows
  app.post("/api/admin/sync", async (req, res) => {
    const { accessToken, spreadsheetId } = req.body;
    if (!accessToken || !spreadsheetId) {
      return res.status(400).json({ error: "Access token o spreadsheetId mancanti" });
    }

    const config = loadConfig();
    config.adminAccessToken = accessToken;
    config.spreadsheetId = spreadsheetId;
    saveConfig(config);

    const submissions = loadSubmissions();
    const unsynced = submissions.filter(s => !s.syncedToSheets);

    if (unsynced.length === 0) {
      return res.json({ success: true, count: 0 });
    }

    let successCount = 0;
    for (const sub of unsynced) {
      const ok = await appendRowToSheetsBackground(sub, accessToken, spreadsheetId);
      if (ok) {
        sub.syncedToSheets = true;
        successCount++;
      }
    }

    saveSubmissions(submissions);
    res.json({ success: true, count: successCount });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// Helper function to dynamically fetch sheet tab title by index (0-based)
async function fetchSheetTitleForIndex(spreadsheetId: string, token: string, targetIndex: number): Promise<string> {
  try {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=sheets(properties(title,index))`;
    const res = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    if (res.ok) {
      const data = await res.json();
      const sheets = data.sheets || [];
      const sorted = [...sheets].sort((a: any, b: any) => (a.properties?.index || 0) - (b.properties?.index || 0));
      if (sorted[targetIndex]) {
        return sorted[targetIndex].properties.title;
      }
      if (sorted.length > 0) {
        return sorted[0].properties.title;
      }
    } else {
      console.warn(`[Google Sheets API] Errore nel recupero metadati: ${res.status}`);
    }
  } catch (error) {
    console.error(`Errore nel recupero della scheda all'indice ${targetIndex}:`, error);
  }
  return "Foglio3"; // Fallback alignment
}

// Background utility helper to write data to sheets API
async function appendRowToSheetsBackground(submission: Submission, token: string, spreadsheetId: string): Promise<boolean> {
  const targetSpreadsheetId = spreadsheetId || "18YBw2eZyKsmC2Ds1kguPRkf8WRRrTxV9dlbDchM6hPc";
  const sheetTitle = await fetchSheetTitleForIndex(targetSpreadsheetId, token, 2); // index 2 is "foglio 3"
  const range = `${sheetTitle}!A1`;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${targetSpreadsheetId}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED`;

  const formatChoice = (val: string) => {
    if (val === "si") return "Sì";
    if (val === "no") return "No";
    if (val === "non_rispondo") return "Non voglio rispondere";
    return "";
  };

  const rowValues = [
    submission.timestamp,
    submission.soprannome || "-",
    submission.email,
    submission.telefono,
    submission.nome,
    submission.cognome,
    submission.dataNascita,
    submission.luogo,
    submission.tipoComune === "paese" ? "Paese" : submission.tipoComune === "citta" ? "Città" : "",
    submission.zonaComune === "tranquilla" ? "Zona Tranquilla" : submission.zonaComune === "centro" ? "Centro" : "",
    formatChoice(submission.infortuniPregressi),
    submission.infortuniPregressiDettaglio || "-",
    formatChoice(submission.infortuniInCorso),
    submission.infortuniInCorsoDettaglio || "-",
    submission.riferimentoSportivo,
    formatChoice(submission.preparatore),
    submission.preparatoreChi || "-",
    formatChoice(submission.psicologo),
    submission.psicologoChi || "-",
    formatChoice(submission.nutrizionista),
    submission.nutrizionistaChi || "-",
    formatChoice(submission.continuaStudi),
    submission.continuaStudiChi || "-",
    submission.descrizione || "-"
  ];

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        range,
        majorDimension: "ROWS",
        values: [rowValues],
      }),
    });

    return res.ok;
  } catch (error) {
    console.error("Errore scrittura manuale background su sheets:", error);
    return false;
  }
}

startServer();
