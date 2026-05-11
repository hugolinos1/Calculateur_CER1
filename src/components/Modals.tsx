/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, AlertCircle, FileText, Download } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import { parseIREText } from '../utils.ts';
import { motion, AnimatePresence } from 'motion/react';

import { analyzeIREWithJules, AnalysisStatus } from '../services/julesService.ts';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: any) => void;
  title: string;
}

export function IREImportModal({ isOpen, onClose, onConfirm, title }: ModalProps) {
  const [extracted, setExtracted] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [aiStatus, setAiStatus] = useState<AnalysisStatus | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.name.endsWith('.json')) {
      try {
        const text = await file.text();
        setExtracted(JSON.parse(text));
      } catch (err) {
        alert("JSON invalide");
      }
      return;
    }

    // PDF Analysis with AI
    setLoading(true);
    setAiStatus({ step: 1, label: "Lancement de l'analyse IA...", progress: 5 });
    
    try {
      const data = await analyzeIREWithJules(file, (status) => {
        setAiStatus(status);
      });
      setExtracted(data);
    } catch (err: any) {
      console.error(err);
      setAiStatus({ step: 0, label: "Erreur d'analyse", progress: 0, error: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b flex justify-between items-center bg-gray-50">
              <h2 className="text-xl font-bold text-[#0178d4] flex items-center gap-2">
                <FileText size={22} /> {title}
              </h2>
              <button 
                onClick={() => {
                  onClose();
                  setExtracted(null);
                  setAiStatus(null);
                }} 
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6">
              {!loading && !aiStatus?.error && (
                <p className="text-sm text-gray-500 mb-4">
                  Sélectionnez un fichier IRE (PDF ou JSON). L'IA Jules analysera le document pour extraire les données.
                </p>
              )}
              
              {!loading && !extracted && !aiStatus?.error && (
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center bg-gray-50/50 hover:bg-gray-50 transition-colors">
                  <input 
                    type="file" 
                    className="hidden" 
                    id="ire-upload" 
                    accept=".pdf,.json" 
                    onChange={handleFile}
                  />
                  <label 
                    htmlFor="ire-upload"
                    className="px-6 py-3 bg-white border border-gray-300 rounded-lg shadow-sm font-bold text-sm cursor-pointer hover:shadow-md hover:border-[#0178d4] transition-all flex items-center gap-2"
                  >
                    <Download size={16} /> Analyser avec Jules IA
                  </label>
                  <p className="mt-2 text-xs text-gray-400">Transférez le PDF de l'IRE ici</p>
                </div>
              )}

              {loading && aiStatus && (
                <div className="py-10 flex flex-col items-center gap-6">
                  <div className="relative w-20 h-20">
                    <div className="absolute inset-0 border-4 border-gray-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-[#0178d4] rounded-full border-t-transparent animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center font-bold text-[#0178d4]">
                      {aiStatus.progress}%
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-gray-800">{aiStatus.label}</p>
                    <p className="text-xs text-gray-400 mt-1 italic">Traitement cloud sécurisé</p>
                  </div>
                </div>
              )}

              {aiStatus?.error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 space-y-3">
                  <div className="flex items-center gap-2 font-bold">
                    <AlertCircle size={18} /> Erreur lors de l'analyse
                  </div>
                  <p className="text-xs font-mono">{aiStatus.error}</p>
                  <button 
                    onClick={() => { setAiStatus(null); setLoading(false); }}
                    className="text-xs underline font-bold"
                  >
                    Réessayer
                  </button>
                </div>
              )}

              {extracted && (
                <div className="mt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-gray-700 uppercase tracking-tight">Données extraites par l'IA</h3>
                    <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold rounded-full uppercase">Prêt à l'import</span>
                  </div>
                  <div className="bg-[#0178d408] p-5 rounded-xl border border-[#0178d420] text-sm leading-relaxed space-y-3">
                    <div>
                      <span className="text-gray-400 text-xs font-bold uppercase block mb-1">Entreprise</span>
                      <p className="font-bold text-gray-900">{extracted.id?.nom || 'Non détecté'}</p>
                    </div>
                    <div>
                      <span className="text-gray-400 text-xs font-bold uppercase block mb-1">Adresse</span>
                      <p className="text-gray-700">{extracted.id?.adresse || 'Non détectée'}</p>
                    </div>
                    <div>
                      <span className="text-gray-400 text-xs font-bold uppercase block mb-1">Périmètre souhaité</span>
                      <p className="text-gray-700 italic">"{extracted.perim?.souhaite || 'Non renseigné'}"</p>
                    </div>
                    <div>
                      <span className="text-gray-400 text-xs font-bold uppercase block mb-1">Référentiels détectés</span>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {extracted.refs?.map((r: string) => (
                          <span key={r} className="px-2 py-1 bg-white border border-gray-200 rounded text-xs font-bold text-[#0178d4] shadow-sm">
                            {r}
                          </span>
                        )) || <span className="text-gray-400 italic">Aucun standard détecté</span>}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t flex justify-end gap-3">
              <button 
                onClick={() => {
                  onClose();
                  setExtracted(null);
                  setAiStatus(null);
                }} 
                className="px-4 py-2 font-bold text-gray-500 hover:bg-gray-100 rounded"
              >
                Annuler
              </button>
              <button 
                disabled={!extracted || loading}
                onClick={() => { onConfirm(extracted); onClose(); setExtracted(null); setAiStatus(null); }}
                className="px-8 py-2 bg-[#0178d4] text-white font-bold rounded shadow-lg hover:bg-[#015a9e] disabled:opacity-50 transition-all active:scale-95"
              >
                Confirmer l'importation
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function JSONImportModal({ isOpen, onClose, onConfirm, title }: ModalProps) {
  const [data, setData] = useState<any>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.name.endsWith('.json')) return;
    try {
      const text = await file.text();
      setData(JSON.parse(text));
    } catch (err) {
      alert("Format JSON invalide.");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden"
          >
            <div className="px-6 py-4 border-b flex justify-between items-center bg-gray-50">
              <h2 className="text-xl font-bold text-[#0178d4] flex items-center gap-2">
                <FileText size={22} /> {title}
              </h2>
              <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <input type="file" accept=".json" onChange={handleFile} className="w-full text-sm border p-2 rounded" />
              {data && (
                <div className="mt-4 p-3 bg-green-50 text-green-700 text-sm rounded border border-green-200">
                  Fichier chargé avec succès. {Object.keys(data.reponses || {}).length} réponses détectées.
                </div>
              )}
            </div>
            <div className="px-6 py-4 bg-gray-50 border-t flex justify-end gap-3">
              <button onClick={onClose} className="px-4 py-2 font-bold text-gray-500 hover:bg-gray-100 rounded">Annuler</button>
              <button 
                disabled={!data}
                onClick={() => { onConfirm(data); onClose(); }}
                className="px-6 py-2 bg-[#0178d4] text-white font-bold rounded shadow-md hover:bg-[#015a9e] disabled:opacity-50 transition-all"
              >
                Importer
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
