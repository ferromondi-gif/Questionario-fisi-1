/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { AnimatePresence } from 'motion/react';
import { auth, initAuth, googleSignIn, googleSignOut, setAccessToken } from './lib/firebaseAuth';
import { QuestionnaireData, initialQuestionnaireData } from './types';

import Header from './components/Header';
import WelcomePage from './components/WelcomePage';
import PersonalInfoPage from './components/PersonalInfoPage';
import InjuriesPage from './components/InjuriesPage';
import SportsReferencePage from './components/SportsReferencePage';
import QuestionsPage from './components/QuestionsPage';
import DescriptionPage from './components/DescriptionPage';
import CompletionPage from './components/CompletionPage';
import AdminPage from './components/AdminPage';

import { Loader2 } from 'lucide-react';

export default function App() {
  // Step navigation (1: Welcome, 2: PersonalInfo, 3: Injuries, 4: SportsRef, 5: YesNoQuestions, 6: Presentation/Auth, 7: Complete)
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [formData, setFormData] = useState<QuestionnaireData>(initialQuestionnaireData);

  // Auth States
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);

  // Administration view tracking
  const [isAdminMode, setIsAdminMode] = useState<boolean>(() => {
    return window.location.hash === '#admin';
  });

  useEffect(() => {
    const handleHashChange = () => {
      setIsAdminMode(window.location.hash === '#admin');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Submission States
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sheetUrl, setSheetUrl] = useState<string | null>(null);

  // Monitor auth changes on session boot
  useEffect(() => {
    // Standard listener pairing
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setIsAuthLoading(false);
      },
      () => {
        setUser(null);
        setIsAuthLoading(false);
      }
    );

    // Fallback standard auth observer to fetch initial state quickly
    const authUnsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setAccessToken(null);
        setIsAuthLoading(false);
      } else {
        setUser(currentUser);
        // Note: access token is loaded during googleSignIn trigger
      }
    });

    return () => {
      unsubscribe();
      authUnsubscribe();
    };
  }, []);

  const handleUpdateData = (updates: Partial<QuestionnaireData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  const handleLogin = async () => {
    try {
      setSubmitError(null);
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
      }
    } catch (err: any) {
      console.error(err);
      setSubmitError(err.message || 'Errore durante la connessione con Google.');
    }
  };

  const handleLogout = async () => {
    try {
      await googleSignOut();
      setUser(null);
    } catch (err) {
      console.error('Errore log out:', err);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ data: formData })
      });

      if (!response.ok) {
        throw new Error("Errore nell'invio delle risposte allo staff.");
      }

      const resData = await response.json();
      if (resData.error) {
        throw new Error(resData.error);
      }

      setSheetUrl(null); // Managed on Server-side synchronously / asynchronously
      setCurrentPage(7); // Transfer to Completion page
    } catch (err: any) {
      console.error("Errore di invio:", err);
      setSubmitError(
        err.message || "Si è verificato un errore durante l'invio delle risposte. Riprova o contatta lo staff."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData(initialQuestionnaireData);
    setSheetUrl(null);
    setSubmitError(null);
    setCurrentPage(1);
  };

  // Render loading screen if Firebase Auth is initializing
  if (isAuthLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 gap-3" id="app-loading-spinner">
        <Loader2 className="h-8 w-8 text-[#0b3c5d] animate-spin" />
        <p className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">
          Caricamento sessione FISI...
        </p>
      </div>
    );
  }

  const renderActiveStep = () => {
    switch (currentPage) {
      case 1:
        return (
          <WelcomePage
            data={formData}
            onUpdate={handleUpdateData}
            onStart={() => setCurrentPage(2)}
          />
        );
      case 2:
        return (
          <PersonalInfoPage
            data={formData}
            onUpdate={handleUpdateData}
            onNext={() => setCurrentPage(3)}
            onBack={() => setCurrentPage(1)}
          />
        );
      case 3:
        return (
          <InjuriesPage
            data={formData}
            onUpdate={handleUpdateData}
            onNext={() => setCurrentPage(4)}
            onBack={() => setCurrentPage(2)}
          />
        );
      case 4:
        return (
          <SportsReferencePage
            data={formData}
            onUpdate={handleUpdateData}
            onNext={() => setCurrentPage(5)}
            onBack={() => setCurrentPage(3)}
          />
        );
      case 5:
        return (
          <QuestionsPage
            data={formData}
            onUpdate={handleUpdateData}
            onNext={() => setCurrentPage(6)}
            onBack={() => setCurrentPage(4)}
          />
        );
      case 6:
        return (
          <DescriptionPage
            data={formData}
            onSubmit={handleSubmit}
            onBack={() => setCurrentPage(5)}
            onUpdate={handleUpdateData}
            isSubmitting={isSubmitting}
            submitError={submitError}
          />
        );
      case 7:
        return <CompletionPage sheetUrl={sheetUrl} onReset={handleReset} />;
      default:
        return (
          <WelcomePage
            data={formData}
            onUpdate={handleUpdateData}
            onStart={() => setCurrentPage(2)}
          />
        );
    }
  };

  const activeStepsCount = 5; // Step 1: Info (currentPage:2), Step 2: Infortuni (currentPage:3), Step 3: Riferimento (currentPage:4), Step 4: Domande (currentPage:5), Step 5: Presentazione (currentPage:6)
  const showProgress = currentPage > 1 && currentPage < 7;
  const currentStepIndex = currentPage - 2;

  if (isAdminMode) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans" id="app-root">
        {/* Brand Header */}
        <Header user={user} onLogout={handleLogout} isAdminMode={true} />

        {/* Main Admin Container */}
        <main className="flex-grow flex flex-col justify-center px-4 py-8 max-w-4xl mx-auto w-full relative z-10" id="app-main-content">
          <AdminPage
            user={user}
            onLogin={handleLogin}
            onLogout={handleLogout}
            onBackToForm={() => {
              window.location.hash = '';
            }}
          />
        </main>

        {/* Footer */}
        <footer className="w-full text-center py-6 text-slate-400 border-t border-slate-100/80 bg-white/40 mt-12" id="app-footer">
          <p className="text-[11px] font-mono tracking-wide">
            FISI • Federazione Italiana Sport Invernali © {new Date().getFullYear()}
          </p>
          <p className="text-[10px] text-slate-400/80 mt-1 flex justify-center items-center gap-1.5">
            <span>Progettato per Squadra C & Osservati • Amministrazione Protetta</span>
            <span>•</span>
            <button
              type="button"
              onClick={() => {
                window.location.hash = '';
              }}
              className="hover:text-slate-600 transition underline font-semibold cursor-pointer"
            >
              Esci da Admin
            </button>
          </p>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans" id="app-root">
       {/* Brand Header */}
       <Header user={user} onLogout={handleLogout} isAdminMode={false} />

      {/* Main Container */}
      <main className="flex-grow flex flex-col justify-center px-4 py-8 max-w-4xl mx-auto w-full relative z-10" id="app-main-content">
        {/* Progress tracker widget */}
        {showProgress && (
          <div className="w-full max-w-xl mx-auto mb-8 bg-white border border-slate-100 p-4 rounded-2xl shadow-sm flex flex-col gap-2" id="progress-indicator">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-400 font-mono">
              <span className="uppercase tracking-wider">Avanzamento test</span>
              <span className="text-[#0b3c5d] font-bold">
                {Math.round(((currentStepIndex + 1) / activeStepsCount) * 100)}%
              </span>
            </div>
            
            <div className="flex items-center gap-2 mt-1">
              {Array.from({ length: activeStepsCount }).map((_, idx) => {
                const isActive = idx === currentStepIndex;
                const isCompleted = idx < currentStepIndex;

                return (
                  <div
                    key={idx}
                    className={`h-2 flex-grow rounded-full transition-all duration-300 ${
                      isActive
                        ? 'bg-[#0b3c5d] shadow-sm shadow-[#0b3c5d]/20 scale-y-110'
                        : isCompleted
                        ? 'bg-fisi-green'
                        : 'bg-slate-200'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Dynamic transition layout */}
        <div className="relative">
          <AnimatePresence mode="wait">
            {renderActiveStep()}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full text-center py-6 text-slate-400 border-t border-slate-100/80 bg-white/40 mt-12" id="app-footer">
        <p className="text-[11px] font-mono tracking-wide">
          FISI • Federazione Italiana Sport Invernali © {new Date().getFullYear()}
        </p>
        <p className="text-[10px] text-slate-400/80 mt-1 flex justify-center items-center gap-1.5">
          <span>Progettato per Squadra C & Osservati • Portale Atleti</span>
          <span>•</span>
          <button
            type="button"
            onClick={() => {
              window.location.hash = '#admin';
            }}
            className="hover:text-slate-600 transition underline font-semibold cursor-pointer"
          >
            Staff Login
          </button>
        </p>
      </footer>
    </div>
  );
}
