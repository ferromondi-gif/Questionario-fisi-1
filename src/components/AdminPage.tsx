/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from 'firebase/auth';
import {
  ShieldCheck,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Database,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  X,
  UserCheck,
  MapPin,
  ClipboardList
} from 'lucide-react';

interface LocalSubmission {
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

interface AdminPageProps {
  user: User | null;
  onLogin: () => Promise<void>;
  onLogout: () => Promise<void>;
  onBackToForm: () => void;
}

export default function AdminPage({ user, onLogin, onLogout, onBackToForm }: AdminPageProps) {
  const [submissions, setSubmissions] = useState<LocalSubmission[]>([]);
  const [isBackupLoading, setIsBackupLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);

  // Sheets config on server
  const [sheetsConfig, setSheetsConfig] = useState<{
    configured: boolean;
    spreadsheetId: string | null;
    spreadsheetUrl: string | null;
  } | null>(null);

  // Selected submission details modal
  const [selectedSub, setSelectedSub] = useState<LocalSubmission | null>(null);

  const fetchSubmissionsAndConfig = async () => {
    try {
      setIsBackupLoading(true);
      const resSubs = await fetch("/api/admin/submissions");
      if (resSubs.ok) {
        const list = await resSubs.json();
        setSubmissions(list);
      }

      const resConfig = await fetch("/api/admin/config");
      if (resConfig.ok) {
        const conf = await resConfig.json();
        setSheetsConfig(conf);
      }
    } catch (error) {
      console.error("Errore caricamento dati admin:", error);
    } finally {
      setIsBackupLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissionsAndConfig();
  }, []);

  // Update server cache when user log-in occurs on client
  useEffect(() => {
    if (user) {
      // Get the memory access token and push it to server configuration
      import('../lib/firebaseAuth').then(async ({ getAccessToken }) => {
        const activeToken = getAccessToken();
        setGoogleToken(activeToken);
        if (activeToken) {
          const targetId = "18YBw2eZyKsmC2Ds1kguPRkf8WRRrTxV9dlbDchM6hPc";
          const targetUrl = "https://docs.google.com/spreadsheets/d/18YBw2eZyKsmC2Ds1kguPRkf8WRRrTxV9dlbDchM6hPc/edit";

          // Save token and info on database
          await fetch("/api/admin/config", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              accessToken: activeToken,
              spreadsheetId: targetId,
              spreadsheetUrl: targetUrl
            })
          });

          // Refresh config
          const resConfig = await fetch("/api/admin/config");
          if (resConfig.ok) {
            setSheetsConfig(await resConfig.json());
          }
        }
      });
    } else {
      setGoogleToken(null);
    }
  }, [user]);

  const handleManualSync = async () => {
    if (!user || !googleToken) {
      setSyncStatus("Autenticati con Google prima di effettuare la sincronizzazione guidata.");
      return;
    }

    setIsSyncing(true);
    setSyncStatus(null);
    try {
      const { getAccessToken } = await import('../lib/firebaseAuth');
      const activeToken = getAccessToken();

      if (!activeToken || !sheetsConfig?.spreadsheetId) {
        throw new Error("Configurazione o Token Google mancanti.");
      }

      const res = await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accessToken: activeToken,
          spreadsheetId: sheetsConfig.spreadsheetId
        })
      });

      if (!res.ok) {
        throw new Error("Errore durante la trasmissione dei dati al server.");
      }

      const result = await res.json();
      setSyncStatus(`Sincronizzazione completata! ${result.count} nuovi record inseriti in Google Sheets.`);
      fetchSubmissionsAndConfig(); // Refresh lists
    } catch (err: any) {
      console.error(err);
      setSyncStatus(`Errore di connessione: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleClearBackup = async () => {
    if (!window.confirm("Sei sicuro di voler ripulire tutte le risposte salvate localmente? Questa operazione riga i dati in-app (i dati su Google Sheet rimarranno inalterati).")) {
      return;
    }

    try {
      const res = await fetch("/api/admin/reset", { method: "POST" });
      if (res.ok) {
        setSubmissions([]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const pendingCount = submissions.filter(s => !s.syncedToSheets).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="max-w-4xl mx-auto w-full"
      id="admin-dashboard-root"
    >
      {/* Upper action bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-[#0b3c5d]" />
            Amministrazione Staff FISI
          </h2>
          <p className="text-xs text-slate-500">
            Pannello di controllo riservato per l'analisi dei questionari e la sincronizzazione con Google Sheets.
          </p>
        </div>
        <button
          onClick={onBackToForm}
          className="px-4 py-2 text-xs font-semibold text-[#0b3c5d] bg-sky-50 hover:bg-sky-100 rounded-xl transition cursor-pointer"
        >
          Visualizza Questionario Pubblico
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Sync Summary Card */}
        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Database Risposte</span>
            <Database className="h-5 w-5 text-slate-400" />
          </div>
          <div>
            <span className="text-3xl font-black text-slate-800">{submissions.length}</span>
            <span className="text-xs text-slate-400 block mt-1">
              Atleti totali registrati nell'app
            </span>
          </div>
          {submissions.length > 0 && (
            <button
              onClick={handleClearBackup}
              className="text-[10px] text-red-500 hover:underline text-left mt-3 font-mono cursor-pointer"
            >
              Ripristina database in-app
            </button>
          )}
        </div>

        {/* Pending Sync Card */}
        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Sincronizzazione</span>
            <FileSpreadsheet className={`h-5 w-5 ${pendingCount > 0 ? "text-amber-500" : "text-emerald-500"}`} />
          </div>
          <div>
            <span className="text-3xl font-black text-slate-800">{pendingCount}</span>
            <span className="text-xs text-slate-400 block mt-1">
              Risposte in attesa di Google Sheets
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-mono mt-3">
            {pendingCount === 0 ? "✓ Tutto allineato" : "⚡ Richiesta sincronizzazione manuale"}
          </p>
        </div>

        {/* Connected Google Sheets Status Card */}
        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Integrazione Google</span>
            <CheckCircle2 className={`h-5 w-5 ${sheetsConfig?.configured ? "text-emerald-500" : "text-slate-300"}`} />
          </div>
          <div>
            {sheetsConfig?.spreadsheetUrl ? (
              <a
                href={sheetsConfig.spreadsheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#0b3c5d] hover:underline flex items-center gap-1 leading-snug break-all"
              >
                <span>Foglio Google Attivo</span>
                <ExternalLink className="h-3.5 w-3.5 flex-shrink-0" />
              </a>
            ) : (
              <span className="text-sm font-semibold text-slate-400 leading-snug block">
                Nessun foglio configurato
              </span>
            )}
            <span className="text-xs text-slate-400 block mt-1">
              {sheetsConfig?.configured ? "Staff connesso con Google" : "Staff non connesso"}
            </span>
          </div>

          <div className="mt-3">
            {user && googleToken ? (
              <button
                onClick={onLogout}
                className="text-[10px] text-slate-500 hover:text-slate-800 underline font-mono cursor-pointer"
              >
                Disconnetti Google Staff
              </button>
            ) : (
              <button
                onClick={onLogin}
                className="text-xs font-bold text-sky-600 hover:underline text-left cursor-pointer"
              >
                Collega account Google
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sync Console */}
      <div className="bg-slate-100 border border-slate-200/50 p-5 rounded-2xl mb-8">
        <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mb-2">Google Sheets Sync Console</h4>
        <p className="text-xs text-slate-600 mb-4 leading-relaxed">
          Poiché il questionario è pubblico, gli atleti non effettuano il login con Google. Risposte e questionari sono caricati istantaneamente nel database interno. Per scrivere queste risposte sul tuo Google Sheet Staff, puoi connettere il tuo account qui sotto e sincronizzare in sicurezza le righe accumulate.
        </p>

        <div className="flex flex-wrap gap-3 items-center">
          {user && googleToken ? (
            <button
              onClick={handleManualSync}
              disabled={isSyncing}
              className="px-5 py-2.5 bg-[#0b3c5d] hover:bg-[#144d73] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isSyncing ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  <span>Sincronizzazione in corso...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Sincronizza {pendingCount} risposte su Google Sheets</span>
                </>
              )}
            </button>
          ) : (
            <button
              onClick={onLogin}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
            >
              <span>Accedi con Google per Sincronizzare</span>
            </button>
          )}

          <button
            onClick={fetchSubmissionsAndConfig}
            className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <span>Aggiorna Dati</span>
          </button>
        </div>

        {syncStatus && (
          <div className="mt-3.5 p-3 bg-white border border-slate-200 rounded-xl flex items-start gap-2 text-xs text-slate-700">
            <AlertCircle className="h-4.5 w-4.5 text-blue-500 flex-shrink-0 mt-0.5" />
            <span>{syncStatus}</span>
          </div>
        )}
      </div>

      {/* Submissions Section */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-[#0b3c5d]" />
            <span className="font-bold text-slate-800 text-sm">Archivio Risposte Presenti ({submissions.length})</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">Clicca su una riga per leggere il questionario</span>
        </div>

        {isBackupLoading ? (
          <div className="p-8 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
            <RefreshCw className="h-6 w-6 text-slate-400 animate-spin" />
            <span className="text-xs">Caricamento risposte in corso...</span>
          </div>
        ) : submissions.length === 0 ? (
          <div className="p-10 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
            <Database className="h-8 w-8 text-slate-300" />
            <span className="text-xs font-semibold text-slate-400">Nessuna risposta presente in archivio.</span>
            <span className="text-[10px] text-slate-400 max-w-xs mt-1">Quando gli atleti completano il modulo pubblico, le loro risposte appariranno qui.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead>
                <tr className="bg-slate-100/50 border-b border-slate-100 font-mono font-bold uppercase tracking-wider text-slate-400 text-[10px]">
                  <th className="px-5 py-3.5">Atleta</th>
                  <th className="px-5 py-3.5">Residenza</th>
                  <th className="px-5 py-3.5">Data Invio (UTC)</th>
                  <th className="px-5 py-3.5">Stato Sheets</th>
                  <th className="px-5 py-3.5 text-right">Dettaglio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {submissions.map((sub) => (
                  <tr
                    key={sub.id}
                    onClick={() => setSelectedSub(sub)}
                    className="hover:bg-slate-50/80 cursor-pointer transition select-none"
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-800">{sub.nome} {sub.cognome}</div>
                      {sub.soprannome && (
                        <div className="text-[10px] font-bold text-[#0b3c5d] bg-sky-100/60 px-1.5 py-0.5 rounded inline-block mt-1">
                          Soprannome: <span className="text-[#008c45] font-black">{sub.soprannome}</span>
                        </div>
                      )}
                      <div className="text-[10px] text-slate-400 font-mono mt-1">{sub.email} {sub.telefono && `• Tel: ${sub.telefono}`}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="text-slate-600">{sub.luogo}</div>
                      <div className="text-[10px] text-slate-400">
                        {sub.tipoComune === "paese" ? "Paese" : "Città"} • {sub.zonaComune === "tranquilla" ? "Zona Tranquilla" : "Centro"}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[10px] text-slate-400">
                      {new Date(sub.timestamp).toLocaleString("it-IT", { timeZone: "UTC" })}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        sub.syncedToSheets
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                          : "bg-amber-50 text-amber-700 border border-amber-100"
                      }`}>
                        {sub.syncedToSheets ? "Sincronizzato" : "In attesa"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right text-slate-400 font-bold text-base">
                      <ChevronRight className="h-4 w-4 ml-auto text-slate-300" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal Dialog */}
      <AnimatePresence>
        {selectedSub && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto backdrop-blur-xs" id="admin-detail-modal">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative border border-slate-100 my-8"
            >
              {/* Header */}
              <div className="p-6 border-b border-slate-100 bg-[#0b3c5d] text-white flex justify-between items-center">
                <div>
                  <div className="flex items-center gap-1.5 text-sky-200 text-xs font-mono font-bold uppercase tracking-wider mb-1">
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>Scheda Atleta Registrata</span>
                  </div>
                  <h3 className="text-xl font-bold tracking-tight">
                    {selectedSub.nome} {selectedSub.cognome}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedSub(null)}
                  className="p-1 bg-white/10 hover:bg-white/20 text-white rounded-full transition cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto max-h-[70vh] space-y-6 text-left">
                {/* Section 1: Anagrafica */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-100 p-4 rounded-xl text-slate-700">
                  {selectedSub.soprannome && (
                    <div className="sm:col-span-2 bg-sky-50 border border-sky-100/80 p-3 rounded-lg flex justify-between items-center">
                      <div>
                        <span className="block text-[9px] uppercase font-bold text-[#0b3c5d] font-mono leading-none mb-1">Soprannome d'Istituto (per i programmi)</span>
                        <span className="text-sm font-extrabold text-[#008c45]">{selectedSub.soprannome}</span>
                      </div>
                    </div>
                  )}
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-400 font-mono font-mono">Email Atleta</span>
                    <span className="text-xs font-semibold text-slate-800 break-all">{selectedSub.email}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-400 font-mono">Telefono</span>
                    <span className="text-xs font-semibold text-slate-800">{selectedSub.telefono || "-"}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-400 font-mono">Data di Nascita</span>
                    <span className="text-xs font-semibold text-slate-800">{selectedSub.dataNascita}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-400 font-mono">ID Invio</span>
                    <span className="text-xs font-mono text-slate-500">{selectedSub.id}</span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="block text-[10px] uppercase font-bold text-slate-400 font-mono flex items-center gap-0.5">
                      <MapPin className="h-3 w-3" /> Residenza
                    </span>
                    <span className="text-xs font-semibold text-slate-800">
                      {selectedSub.luogo} ({selectedSub.tipoComune === "paese" ? "Paese montano/agricolo" : "Città"}) • {selectedSub.zonaComune === "tranquilla" ? "Zona Tranquilla" : "Centro"}
                    </span>
                  </div>
                </div>

                {/* Section 1.5: Salute & Infortuni */}
                <div className="space-y-3.5">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1">
                    Condizione Fisica & Infortuni
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="border border-slate-100 p-3 rounded-lg bg-white">
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Infortuni Pregressi Gravi?</span>
                      <span className="text-xs font-bold text-[#0b3c5d] mt-0.5 block">
                        {selectedSub.infortuniPregressi === "si" ? "Sì" : selectedSub.infortuniPregressi === "no" ? "No" : selectedSub.infortuniPregressi === "non_rispondo" ? "Non risponde" : "-"}
                      </span>
                      {selectedSub.infortuniPregressiDettaglio && <span className="text-xs text-slate-600 block mt-1 bg-slate-50 p-2 rounded border border-slate-100/60 text-left whitespace-pre-wrap">{selectedSub.infortuniPregressiDettaglio}</span>}
                    </div>

                    <div className="border border-slate-100 p-3 rounded-lg bg-white">
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Infortuni in Corso attualmente?</span>
                      <span className="text-xs font-bold text-[#0b3c5d] mt-0.5 block">
                        {selectedSub.infortuniInCorso === "si" ? "Sì" : selectedSub.infortuniInCorso === "no" ? "No" : selectedSub.infortuniInCorso === "non_rispondo" ? "Non risponde" : "-"}
                      </span>
                      {selectedSub.infortuniInCorsoDettaglio && <span className="text-xs text-slate-600 block mt-1 bg-slate-50 p-2 rounded border border-slate-100/60 text-left whitespace-pre-wrap">{selectedSub.infortuniInCorsoDettaglio}</span>}
                    </div>
                  </div>
                </div>

                {/* Section 2: Supporti */}
                <div className="space-y-3.5">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1">
                    Figure di Riferimento & Professionisti
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="border border-slate-100 p-3 rounded-lg bg-white">
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Ha un Preparatore Atletica?</span>
                      <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                        {selectedSub.preparatore === "si" ? "Sì" : selectedSub.preparatore === "no" ? "No" : "Non risponde"}
                      </span>
                      {selectedSub.preparatoreChi && <span className="text-xs text-slate-500 italic mt-0.5 block">{selectedSub.preparatoreChi}</span>}
                    </div>

                    <div className="border border-slate-100 p-3 rounded-lg bg-white">
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Ha uno Psicologo/Mental Coach?</span>
                      <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                        {selectedSub.psicologo === "si" ? "Sì" : selectedSub.psicologo === "no" ? "No" : "Non risponde"}
                      </span>
                      {selectedSub.psicologoChi && <span className="text-xs text-slate-500 italic mt-0.5 block">{selectedSub.psicologoChi}</span>}
                    </div>

                    <div className="border border-slate-100 p-3 rounded-lg bg-white">
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Ha un Nutrizionista?</span>
                      <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                        {selectedSub.nutrizionista === "si" ? "Sì" : selectedSub.nutrizionista === "no" ? "No" : "Non risponde"}
                      </span>
                      {selectedSub.nutrizionistaChi && <span className="text-xs text-slate-500 italic mt-0.5 block">{selectedSub.nutrizionistaChi}</span>}
                    </div>

                    <div className="border border-slate-100 p-3 rounded-lg bg-white">
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Continuerà gli Studi?</span>
                      <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                        {selectedSub.continuaStudi === "si" ? "Sì" : selectedSub.continuaStudi === "no" ? "No" : "Non risponde"}
                      </span>
                      {selectedSub.continuaStudiChi && <span className="text-xs text-slate-500 italic mt-0.5 block">{selectedSub.continuaStudiChi}</span>}
                    </div>
                  </div>
                </div>

                {/* Section 3: Riferimento Sportivo */}
                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1">
                    Il suo Riferimento Sportivo ("Armadillo")
                  </h4>
                  <div className="p-4 bg-blue-50/40 rounded-xl border border-blue-50 text-slate-700 text-xs leading-normal whitespace-pre-wrap">
                    {selectedSub.riferimentoSportivo}
                  </div>
                </div>

                {/* Section 4: Presentazione Libera */}
                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1">
                    Presentazione Libera dell'Atleta
                  </h4>
                  <div className="p-4 bg-emerald-50/10 rounded-xl border border-emerald-50 text-slate-700 text-xs leading-normal whitespace-pre-wrap">
                    {selectedSub.descrizione}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-5 border-t border-slate-100 bg-slate-50 flex justify-end">
                <button
                  onClick={() => setSelectedSub(null)}
                  className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
                >
                  Chiudi Dettaglio
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
