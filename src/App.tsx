/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header.tsx';
import { ProgressBar } from './components/ProgressBar.tsx';
import { ClientStep, EffectifsStep } from './components/FormSteps.tsx';
import { CommercialStep, CalculsStep, ResultsStep } from './components/FormStepsExtra.tsx';
import { IREImportModal, JSONImportModal } from './components/Modals.tsx';
import { FormData, Site, CalculationResults } from './types.ts';
import { INITIAL_FORM_DATA, INITIAL_SITE } from './constants.ts';
import { calculateAuditTimes } from './utils.ts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { analyzeReportWithJules, AnalysisStatus, analyzeIREWithJules } from './services/julesService.ts';
import { exportIREPdf } from './services/irePdfService.ts';

export default function App() {
  const [step, setStep] = useState(0); // 0 = Welcome / Selection
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM_DATA);
  const [sites, setSites] = useState<Site[]>([INITIAL_SITE]);
  const [isSaving, setIsSaving] = useState(false);
  const [showIRE, setShowIRE] = useState(false);
  const [showJSON, setShowJSON] = useState(false);
  const [analysisStatus, setAnalysisStatus] = useState<AnalysisStatus | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Persistence
  useEffect(() => {
    const saved = localStorage.getItem('bv_tool_data');
    if (saved) {
      try {
        const { formData: f, sites: s, currentStep } = JSON.parse(saved);
        setFormData({ ...INITIAL_FORM_DATA, ...f });
        setSites(s || [INITIAL_SITE]);
        // Only restore if it's a valid workflow step
        if (typeof currentStep === 'number' && currentStep >= 0 && currentStep <= 5) {
           setStep(currentStep);
        }
      } catch (err) {
        console.error("Failed to load saved data", err);
      }
    }
  }, []);

  useEffect(() => {
    setIsSaving(true);
    const timer = setTimeout(() => {
      localStorage.setItem('bv_tool_data', JSON.stringify({ formData, sites, currentStep: step }));
      setIsSaving(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, [formData, sites, step]);

  const updateField = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const results = calculateAuditTimes(formData, sites);

  const handleIREConfirm = (d: any) => {
    setFormData(prev => ({
      ...prev,
      societeNom: d.id?.nom || prev.societeNom,
      societeAdresse: d.id?.adresse || prev.societeAdresse,
      contactNom: d.resp?.nom || prev.contactNom,
      contactEmail: d.resp?.email || prev.contactEmail,
      perimetreCertification: d.perim?.souhaite || prev.perimetreCertification,
      typeAudit: d.ctx?.type || prev.typeAudit,
      standardCertification: d.refs || prev.standardCertification,
      codeSIRET: d.id?.siret || prev.codeSIRET,
      codeNACE: d.id?.nafc || prev.codeNACE,
      nbProcessus: d.tech?.nbProcessus?.toString() || prev.nbProcessus,
      procExt: d.tech?.procExt?.toString() || prev.procExt,
      auditsInternesRealises: d.tech?.auditInterne || prev.auditsInternesRealises,
      revueDirectionRealisee: d.tech?.revueDir || prev.revueDirectionRealisee,
      fNoDesign: d.tech?.cap83 === "non",
      fAuto: d.tech?.auto === "oui",
      hasPersonnelTemporaire: d.tech?.sitesTemp || prev.hasPersonnelTemporaire,
      commerciauxItinerants: d.tech?.commerciauxItinerants || prev.commerciauxItinerants,
      fMature: d.ctx?.cycle === "Renouvellement",
      conseilHas: d.conseil?.has || prev.conseilHas,
      conseilNom: d.conseil?.nom || prev.conseilNom,
      conseilDate: d.conseil?.date || prev.conseilDate,
    }));
    if (d.id?.eff) {
      setSites([{ ...INITIAL_SITE, pQ_Journee: d.id.eff, pNQ_Journee: 0 }]);
    }
    setStep(1);
    setShowIRE(false);
  };

  const handleJSONConfirm = (d: any) => {
    const map: any = {
      '1': 'societeNom', '2': 'societeAdresse', '3': 'codeSIRET', '4': 'codeNACE',
      '5': 'effectifTotal', '6': 'contactNom', '7': 'contactEmail', '69': 'grandCompte',
      '70': 'dateDemande', '71': 'numeroQuestionnaire', '8': 'perimetreCertification',
      '72': 'periodeAuditSouhaitee', '73': 'hasSousTraitants', '74': 'hasEquipesPoste',
      '75': 'hasPersonnelTemporaire', '76': 'hasPersonnelNonQualifie', '77': 'sitesExclusJustifications',
      '9': 'listeSites', '10': 'sitesExclusJustifications', '11': 'activitesSousTraitees',
      '78': 'commentConnuBV', '79': 'raisonsCertification', '12': 'partiesInteressees',
      '13': 'enjeuxInternes', '14': 'enjeuxExternes', '15': 'politiqueQualiteFormalisee',
      '16': 'objectifsQualiteMesurables', '17': 'exemplesObjectifsQualite',
      '18': 'frequenceRevueDirection', '19': 'demarcheRisquesFormalisee',
      '20': 'methodeAnalyseRisques', '21': 'principauxRisquesIdentifies',
      '22': 'opportunitesAmelioration', '23': 'competencesFormalisees',
      '24': 'dispositifFormation', '25': 'documentationSMS', '26': 'maitriseDocumentsExternes',
      '27': 'outilGestionDocumentaire', '28': 'processusAchatFormalise',
      '29': 'evaluationFournisseursRealisee', '30': 'nombreFournisseursEvalues',
      '31': 'traitementReclamationsFormalise', '32': 'nombreReclamationsClients',
      '33': 'satisfactionClientMesuree', '34': 'methodeMesureSatisfactionClient',
      '35': 'auditsInternesRealises', '36': 'frequenceAuditsInternes',
      '37': 'nombreAuditsInternes', '38': 'indicateursPerformanceDefinis',
      '39': 'exemplesIndicateursPerformance', '40': 'nombreActionsCorrectives',
      '41': 'aspectsEnvironnementauxIdentifies', '42': 'obligationsConformiteIdentifiees',
      '43': 'objectifsEnvironnementauxDefinis', '44': 'planGestionDechets',
      '45': 'consommationsEnergetiquesSuivies', '46': 'programmeReductionImpacts',
      '47': 'duerTenueAJour', '48': 'dateDerniereMiseAJourDUER',
      '49': 'nombreAccidentsAvecArret', '50': 'planPreventionRisques',
      '51': 'formationsSSTDispensees', '52': 'procedureUrgenceSSTFormalisee',
      '53': 'travailleursConsultesSST', '54': 'systemeGestionConfiguration',
      '55': 'tracabiliteProduitsAerospatiaux', '56': 'verificationPremierePiece',
      '57': 'gestionOutillagesSpeciaux', '58': 'certificationsSupplementaires',
      '59': 'conditionsAccueilPublics', '60': 'adequationLocauxMoyens',
      '61': 'modalitesEvaluationAcquis', '62': 'priseEnCompteHandicap',
      '63': 'enquetesSatisfactionBeneficiaires', '64': 'contenusFormationActualises',
      '65': 'qualificationEquipePedagogique', '66': 'systemesManagementIntegres',
      '67': 'auditCombineSouhaite', '68': 'commentairesComplementaires'
    };
    
    const newForm = { ...formData };
    Object.entries(d.reponses || {}).forEach(([k, v]) => {
      if (map[k]) (newForm as any)[map[k]] = v;
    });

    if (d.referentiels && Array.isArray(d.referentiels)) {
      newForm.standardCertification = d.referentiels.map((r: string) => r.split(':')[0].trim());
    }

    setFormData(newForm);
    
    const site1 = { ...INITIAL_SITE };
    if (d.reponses?.['1']) site1.nom = d.reponses['1'];
    if (d.reponses?.['2']) site1.adresse = d.reponses['2'];
    if (d.reponses?.['8']) site1.perimetre = d.reponses['8'];
    if (d.reponses?.['5']) {
      const eff = parseInt(d.reponses['5']);
      if (!isNaN(eff)) site1.pQ_Journee = eff;
    }
    setSites([site1]);
    setStep(1);
    setShowJSON(false);
  };

  const handleReportUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const results = await analyzeReportWithJules(file, (status) => {
        setAnalysisStatus(status);
      }, "IDs Questions: 1:Nom, 2:Adresse, 3:SIRET, 4:NAF, 5:Effectif, 8:Périmètre, 12:Parties intéressées, 13:Enjeux internes, etc.");
      
      handleJSONConfirm(results);
      setAnalysisStatus(null);
    } catch (err) {
      console.error("AI Analysis failed", err);
    }
  };

  const handleReset = () => {
    localStorage.removeItem('bv_tool_data');
    setFormData(INITIAL_FORM_DATA);
    setSites([{ ...INITIAL_SITE, id: Date.now() }]);
    setStep(0);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-36">
      <Header 
        isSaving={isSaving} 
        onReset={handleReset} 
        onOpenJSON={() => setShowJSON(true)}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8">
        {step > 0 && <ProgressBar currentStep={step} onStepClick={(s) => setStep(s)} />}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 min-h-[60vh] flex flex-col p-6 md:p-8">
          <div className="flex-1">
            {step === 0 && (
              <div className="max-w-5xl mx-auto text-center space-y-12 py-10 animate-in fade-in slide-in-from-bottom-5 duration-500">
                <div className="space-y-4">
                  <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight">Initialisation du calculateur</h2>
                  <p className="text-gray-500 text-lg max-w-2xl mx-auto">
                    Importez vos documents pour que l'IA assiste votre chiffrage ou commencez une saisie manuelle.
                  </p>
                </div>

                {analysisStatus ? (
                  <div className="p-12 border-2 border-dashed border-[#0178d4] rounded-3xl bg-[#0178d405] space-y-8 max-w-lg mx-auto shadow-2xl shadow-blue-100">
                    <div className="relative w-24 h-24 mx-auto">
                      <div className="absolute inset-0 border-4 border-[#0178d420] rounded-full"></div>
                      <div className="absolute inset-0 border-4 border-[#0178d4] rounded-full border-t-transparent animate-spin"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-[#0178d4] font-black text-xl">{analysisStatus.progress}%</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <p className="text-2xl font-black text-gray-900 tracking-tight">{analysisStatus.label}</p>
                      <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
                        <div className="bg-[#0178d4] h-full transition-all duration-500 ease-out shadow-[0_0_10px_rgba(1,120,212,0.5)]" style={{ width: `${analysisStatus.progress}%` }}></div>
                      </div>
                      {analysisStatus.error && (
                        <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100 animate-in shake duration-500">
                          <p className="flex items-center justify-center gap-2">
                             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                             {analysisStatus.error}
                          </p>
                          <p className="mt-2 text-xs opacity-70">Assurez-vous que votre jeton JULES_JWT est à jour.</p>
                        </div>
                      )}
                    </div>
                    {!analysisStatus.error && (
                       <div className="flex items-center justify-center gap-2 text-primary">
                          <span className="text-[10px] font-black uppercase tracking-widest">Calculated by Claude 4.5</span>
                       </div>
                    )}
                    <button onClick={() => setAnalysisStatus(null)} className="text-gray-400 text-xs hover:text-red-500 font-bold uppercase tracking-wider transition-colors">Abandonner</button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* OPTION 1: IA RAPPORT */}
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="group relative p-8 border-2 border-[#0178d420] rounded-3xl hover:border-[#0178d4] hover:bg-gradient-to-b hover:from-blue-50/50 hover:to-white transition-all text-center space-y-6 bg-white shadow-sm hover:shadow-2xl hover:-translate-y-2 overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 p-3">
                         <span className="text-[9px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-black uppercase tracking-tighter shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-colors">Nouveau</span>
                      </div>
                      <div className="w-20 h-20 bg-blue-50 text-[#0178d4] rounded-full flex items-center justify-center mx-auto group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                        <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                        </svg>
                      </div>
                      <div className="space-y-2">
                        <p className="text-xl font-black text-gray-900 leading-tight">Analyser un Rapport PDF</p>
                        <p className="text-xs text-gray-400 font-medium leading-relaxed">Extraction automatique des données par Jules Assistant IA.</p>
                      </div>
                      <div className="pt-4">
                         <span className="inline-flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-xl group-hover:bg-blue-700">Lancer l'IA</span>
                      </div>
                      <input type="file" ref={fileInputRef} className="hidden" accept=".pdf" onChange={handleReportUpload} />
                    </button>

                    {/* OPTION 2: IRE */}
                    <button 
                      onClick={() => setShowIRE(true)}
                      className="group relative p-8 border-2 border-gray-100 rounded-3xl hover:border-green-500 hover:bg-gradient-to-b hover:from-green-50/50 hover:to-white transition-all text-center space-y-6 bg-white shadow-sm hover:shadow-2xl hover:-translate-y-2"
                    >
                      <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto group-hover:bg-green-600 group-hover:text-white transition-all duration-300">
                        <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div className="space-y-2">
                        <p className="text-xl font-black text-gray-900 leading-tight">Importer un Fichier IRE</p>
                        <p className="text-xs text-gray-400 font-medium leading-relaxed">Charger un document IRE officiel (PDF ou JSON).</p>
                      </div>
                      <div className="pt-4">
                         <span className="inline-flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-xl group-hover:bg-green-700">Charger IRE</span>
                      </div>
                    </button>

                    {/* OPTION 3: JSON / MANUEL */}
                    <div className="space-y-4">
                      <button 
                        onClick={() => setShowJSON(true)}
                        className="w-full group relative p-6 border-2 border-gray-100 rounded-3xl hover:border-[#0178d4] hover:bg-blue-50 transition-all text-left flex items-center gap-4 bg-white"
                      >
                        <div className="w-12 h-12 bg-gray-50 text-gray-600 rounded-2xl flex items-center justify-center group-hover:bg-[#0178d4] group-hover:text-white transition-colors">
                           <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                        </div>
                        <div>
                           <p className="font-black text-gray-900 text-sm">Charger un JSON</p>
                           <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Sauvegarde logicielle</p>
                        </div>
                      </button>

                      <button 
                        onClick={() => setStep(1)}
                        className="w-full group relative p-6 border-2 border-gray-100 rounded-3xl hover:border-orange-500 hover:bg-orange-50 transition-all text-left flex items-center gap-4 bg-white"
                      >
                        <div className="w-12 h-12 bg-gray-50 text-gray-600 rounded-2xl flex items-center justify-center group-hover:bg-orange-600 group-hover:text-white transition-colors">
                           <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </div>
                        <div>
                           <p className="font-black text-gray-900 text-sm">Saisie Manuelle</p>
                           <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Création de zéro</p>
                        </div>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
            {step === 1 && <ClientStep data={formData} onChange={updateField} onNext={() => setStep(2)} />}
            {step === 2 && <EffectifsStep sites={sites} setSites={setSites} onNext={() => setStep(3)} onPrev={() => setStep(1)} />}
            {step === 3 && <CommercialStep data={formData} onChange={updateField} onNext={() => setStep(4)} onPrev={() => setStep(2)} />}
            {step === 4 && <CalculsStep data={formData} onChange={updateField} results={results} onNext={() => setStep(5)} onPrev={() => setStep(3)} />}
            {step === 5 && <ResultsStep data={formData} results={results} onPrev={() => setStep(4)} />}
          </div>

          {step === 5 && (
            <div className="mt-8 pt-8 border-t flex flex-wrap gap-3 justify-center">
              <button 
                onClick={() => exportPDF(formData, results)}
                className="flex items-center gap-2 px-4 py-2 bg-[#0178d4] text-white font-bold rounded shadow hover:bg-[#015a9e] transition"
              >
                Calcul Temps PDF
              </button>
              <button 
                onClick={() => exportIREPdf(formData, sites)}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white font-bold rounded shadow hover:bg-red-700 transition"
              >
                Exporter IRE PDF
              </button>
              <button 
                onClick={() => exportExcel(formData, sites, results)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white font-bold rounded shadow hover:bg-green-700 transition"
              >
                Exporter en Excel
              </button>
            </div>
          )}
        </div>
      </main>

      <IREImportModal 
        isOpen={showIRE} 
        onClose={() => setShowIRE(false)} 
        onConfirm={handleIREConfirm} 
        title="Importer un fichier IRE"
      />
      <JSONImportModal 
        isOpen={showJSON} 
        onClose={() => setShowJSON(false)} 
        onConfirm={handleJSONConfirm} 
        title="Importer un JSON de sauvegarde"
      />

      <footer className="p-8 text-center text-gray-400 text-xs">
        &copy; {new Date().getFullYear()} Bureau Veritas - Calculateur Temps et Prix CER
      </footer>
    </div>
  );
}

// PDF/Excel export functions stay same or slightly adjusted
function exportPDF(data: FormData, results: CalculationResults) {
  const doc = new jsPDF() as any;
  const bleu: [number, number, number] = [1, 120, 212];
  
  doc.setFontSize(22);
  doc.setTextColor(bleu[0], bleu[1], bleu[2]);
  doc.text("Rapport d'Audit Prévisionnel", 14, 25);
  
  doc.setFontSize(10);
  doc.setTextColor(120);
  doc.text(`Client : ${data.societeNom || 'N/A'}`, 14, 35);
  doc.text(`Généré le : ${new Date().toLocaleDateString('fr-FR')}`, 14, 40);

  autoTable(doc, {
    startY: 50,
    head: [['Détails Audit', 'Valeur']],
    body: [
      ['Raison Sociale', data.societeNom],
      ['Adresse', data.societeAdresse],
      ['Type d\'audit', data.typeAudit],
      ['Risque', results.risk],
      ['Temps Total', `${results.totalTime.toFixed(2)} jours`],
      ['Coût HT', `${results.cost.toFixed(0)} €`]
    ],
    theme: 'striped',
    headStyles: { fillColor: bleu }
  });

  if (data.certificationHistory && data.certificationHistory.some(h => h.nomOC)) {
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 10,
      head: [['Norme', 'Organisme (OC)', 'Accréditation', 'Depuis', 'Échéance']],
      body: data.certificationHistory
        .filter(h => h.nomOC || h.certifieDepuis)
        .map(h => [h.norme, h.nomOC, h.accreditation, h.certifieDepuis, h.echeanceCertificat]),
      headStyles: { fillColor: [100, 100, 100] as [number, number, number] }
    });
  }

  autoTable(doc, {
    startY: (doc as any).lastAutoTable.finalY + 10,
    head: [['Standard', 'Base (j)', 'Facteur', 'Réduction', 'Total (j)']],
    body: Object.entries(results.standards).map(([k, s]) => [
      `ISO ${k}`, 
      s.base.toFixed(2), 
      s.factor.toFixed(3), 
      `${s.reduction}%`, 
      s.final.toFixed(2)
    ]),
    headStyles: { fillColor: bleu }
  });

  doc.save(`Audit_BV_${data.societeNom || 'Client'}.pdf`);
}

function exportExcel(data: FormData, sites: Site[], results: CalculationResults) {
  const wb = XLSX.utils.book_new();
  
  const summaryData = [
    ["Bureau Veritas - Rapport d'Audit"],
    [],
    ["Client", data.societeNom],
    ["Adresse", data.societeAdresse],
    ["N° Questionnaire", data.numeroQuestionnaire],
    [],
    ["RESULTATS"],
    ["Temps Total Audit (jours)", results.totalTime.toFixed(2)],
    ["Coût Estimé HT", results.cost.toFixed(0) + " €"],
    ["Niveau de Risque", results.risk]
  ];
  
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, wsSummary, "Synthèse");

  const siteHeaders = [["Nom Site", "Adresse", "Journée Qual.", "Journée Répét.", "Equipe Qual.", "Equipe Répét.", "Statut Temp.", "Total"]];
  const sitesData = sites.map(s => [
    s.nom, 
    s.adresse, 
    s.pQ_Journee, 
    s.pNQ_Journee, 
    s.pQ_Equipe, 
    s.pNQ_Equipe, 
    `${s.tempNbPers} pers / ${s.tempNbMois}m`,
    (Number(s.pQ_Journee)||0) + (Number(s.pNQ_Journee)||0) + (Number(s.pQ_Equipe)||0) + (Number(s.pNQ_Equipe)||0) + (Number(s.tempNbPers)||0)
  ]);
  const wsSites = XLSX.utils.aoa_to_sheet([...siteHeaders, ...sitesData]);
  XLSX.utils.book_append_sheet(wb, wsSites, "Sites & Effectifs");

  if (data.certificationHistory) {
    const historyHeaders = [["Norme", "Organisme (OC)", "Accréditation", "Certifié depuis", "Échéance certificat"]];
    const historyData = data.certificationHistory.map(h => [h.norme, h.nomOC, h.accreditation, h.certifieDepuis, h.echeanceCertificat]);
    const wsHistory = XLSX.utils.aoa_to_sheet([...historyHeaders, ...historyData]);
    XLSX.utils.book_append_sheet(wb, wsHistory, "Historique Certif.");
  }

  XLSX.writeFile(wb, `Audit_BV_${data.societeNom || 'Client'}.xlsx`);
}
