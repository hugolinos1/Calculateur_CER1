/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Key, Save, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [jwt, setJwt] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const savedJwt = localStorage.getItem('JULES_JWT') || '';
      const savedApiKey = localStorage.getItem('JULES_API_KEY') || '';
      setJwt(savedJwt);
      setApiKey(savedApiKey);
    }
  }, [isOpen]);

  const handleSave = () => {
    localStorage.setItem('JULES_JWT', jwt);
    localStorage.setItem('JULES_API_KEY', apiKey);
    setShowSaved(true);
    setTimeout(() => {
      setShowSaved(false);
      onClose();
      // Reload to ensure services get the new values
      window.location.reload();
    }, 1000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />
          
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="relative w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b flex items-center justify-between bg-gray-50">
              <div className="flex items-center gap-2">
                <Key className="text-[#0178d4]" size={20} />
                <h2 className="font-bold text-gray-800 text-lg">Configuration API JULES</h2>
              </div>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Jeton JWT (Authorization)</label>
                <textarea 
                  value={jwt}
                  onChange={(e) => setJwt(e.target.value)}
                  placeholder="Bearer eyJra..."
                  className="w-full h-32 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#0178d4]/20 focus:border-[#0178d4] outline-none transition-all font-mono resize-none"
                />
                <p className="text-[10px] text-gray-400 italic">
                  Renouvelez ce jeton s'il expire pour garder les fonctions d'analyse IA actives.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Clé API (x-api-key)</label>
                <input 
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="3231BViz..."
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#0178d4]/20 focus:border-[#0178d4] outline-none transition-all font-mono"
                />
              </div>

              {showSaved && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-green-50 text-green-700 text-sm rounded-lg flex items-center gap-2"
                >
                  <AlertCircle size={16} />
                  Paramètres sauvegardés. Redémarrage...
                </motion.div>
              )}
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t flex justify-end gap-3">
              <button 
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800"
              >
                Annuler
              </button>
              <button 
                onClick={handleSave}
                disabled={showSaved}
                className="flex items-center gap-2 px-6 py-2 bg-[#0178d4] text-white rounded-lg text-sm font-bold shadow-md hover:bg-[#005a9e] transition-all disabled:opacity-50"
              >
                <Save size={16} />
                Enregistrer
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
