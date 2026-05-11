/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Section, Field, Input, Select, TextArea } from './ui/index.tsx';
import { FormData, Site } from '../types.ts';
import { Trash2, Plus } from 'lucide-react';

interface StepProps {
  data: FormData;
  onChange: (field: keyof FormData, value: any) => void;
  onNext?: () => void;
  onPrev?: () => void;
}

export function ClientStep({ data, onChange, onNext }: StepProps) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <Section title="Identité de l'organisme" icon="🏢">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Field label="Nom de l'entreprise" required>
            <Input 
              value={data.societeNom} 
              onChange={(e) => onChange('societeNom', e.target.value)} 
              placeholder="Raison sociale" 
            />
          </Field>
          <Field label="Adresse du siège social" required>
            <TextArea 
              value={data.societeAdresse} 
              onChange={(e) => onChange('societeAdresse', e.target.value)} 
              placeholder="Adresse complète" 
            />
          </Field>
          <Field label="Code SIRET">
            <Input 
              value={data.codeSIRET} 
              onChange={(e) => onChange('codeSIRET', e.target.value)} 
              placeholder="XXX XXX XXX XXXXX" 
            />
          </Field>
          <Field label="Code NAF/APE">
            <Input 
              value={data.codeNACE} 
              onChange={(e) => onChange('codeNACE', e.target.value)} 
              placeholder="Ex: 6202A" 
            />
          </Field>
          <Field label="Effectif déclaré">
            <Input 
              type="number" 
              value={data.effectifTotal} 
              onChange={(e) => onChange('effectifTotal', e.target.value)} 
              placeholder="Nombre total" 
            />
          </Field>
          <Field label="Responsable Qualité">
            <Input 
              value={data.contactNom} 
              onChange={(e) => onChange('contactNom', e.target.value)} 
              placeholder="Nom et fonction" 
            />
          </Field>
          <Field label="Coordonnées responsable">
            <Input 
              value={data.contactEmail} 
              onChange={(e) => onChange('contactEmail', e.target.value)} 
              placeholder="Email | Téléphone" 
            />
          </Field>
          <Field label="Date de demande">
            <Input 
              type="date"
              value={data.dateDemande} 
              onChange={(e) => onChange('dateDemande', e.target.value)} 
            />
          </Field>
          <Field label="N° Questionnaire">
            <Input 
              value={data.numeroQuestionnaire} 
              onChange={(e) => onChange('numeroQuestionnaire', e.target.value)} 
              placeholder="Référence" 
            />
          </Field>
        </div>
      </Section>
      
      <Section title="Historique de certification" icon="📜">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs mb-4 min-w-[800px]">
            <thead>
              <tr className="bg-gray-100 text-[#0178d4] font-bold uppercase">
                <th className="p-2 border border-gray-200 text-left w-1/4">Historique de certification</th>
                <th className="p-2 border border-gray-200">Nom OC</th>
                <th className="p-2 border border-gray-200">Accréditation</th>
                <th className="p-2 border border-gray-200">Certifié depuis</th>
                <th className="p-2 border border-gray-200 text-red-600">Échéance du certificat</th>
              </tr>
            </thead>
            <tbody>
              {data.certificationHistory?.map((entry, index) => (
                <tr key={index}>
                  <td className="p-2 border border-gray-200 font-bold text-[#0178d4] bg-gray-50/30">
                    {entry.norme.includes('Autre') ? (
                      <input 
                        className="w-full bg-transparent p-1 outline-none border-b border-gray-300 focus:border-[#0178d4]"
                        value={entry.norme}
                        onChange={(e) => {
                          const newHistory = [...data.certificationHistory];
                          newHistory[index] = { ...newHistory[index], norme: e.target.value };
                          onChange('certificationHistory', newHistory);
                        }}
                      />
                    ) : entry.norme}
                  </td>
                  <td className="p-1 border border-gray-200">
                    <input 
                      className="w-full p-2 outline-none focus:bg-blue-50 transition-colors"
                      value={entry.nomOC}
                      onChange={(e) => {
                        const newHistory = [...data.certificationHistory];
                        newHistory[index] = { ...newHistory[index], nomOC: e.target.value };
                        onChange('certificationHistory', newHistory);
                      }}
                    />
                  </td>
                  <td className="p-1 border border-gray-200">
                    <input 
                      className="w-full p-2 outline-none focus:bg-blue-50 transition-colors"
                      value={entry.accreditation}
                      onChange={(e) => {
                        const newHistory = [...data.certificationHistory];
                        newHistory[index] = { ...newHistory[index], accreditation: e.target.value };
                        onChange('certificationHistory', newHistory);
                      }}
                    />
                  </td>
                  <td className="p-1 border border-gray-200">
                    <input 
                      className="w-full p-2 outline-none focus:bg-blue-50 transition-colors"
                      value={entry.certifieDepuis}
                      onChange={(e) => {
                        const newHistory = [...data.certificationHistory];
                        newHistory[index] = { ...newHistory[index], certifieDepuis: e.target.value };
                        onChange('certificationHistory', newHistory);
                      }}
                    />
                  </td>
                  <td className="p-1 border border-gray-200">
                    <input 
                      className="w-full p-2 outline-none focus:bg-blue-50 transition-colors"
                      value={entry.echeanceCertificat}
                      onChange={(e) => {
                        const newHistory = [...data.certificationHistory];
                        newHistory[index] = { ...newHistory[index], echeanceCertificat: e.target.value };
                        onChange('certificationHistory', newHistory);
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Périmètre de certification" icon="🎯">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Field label="Périmètre souhaité" required className="md:col-span-2">
            <TextArea 
              value={data.perimetreCertification} 
              onChange={(e) => onChange('perimetreCertification', e.target.value)} 
              placeholder="Description détaillée" 
            />
          </Field>
          <Field label="Période d'audit souhaitée">
            <Input 
              value={data.periodeAuditSouhaitee} 
              onChange={(e) => onChange('periodeAuditSouhaitee', e.target.value)} 
              placeholder="Ex: T2 2026" 
            />
          </Field>
          <Field label="Personnel sous-traitant">
            <Select value={data.hasSousTraitants} onChange={(e) => onChange('hasSousTraitants', e.target.value)}>
              <option value="">--</option>
              <option value="oui">Oui</option>
              <option value="non">Non</option>
            </Select>
          </Field>
          <Field label="Équipes / Postes">
            <Select value={data.hasEquipesPoste} onChange={(e) => onChange('hasEquipesPoste', e.target.value)}>
              <option value="">--</option>
              <option value="oui">Oui</option>
              <option value="non">Non</option>
            </Select>
          </Field>
          <Field label="Sites temporaires">
            <Select value={data.hasPersonnelTemporaire} onChange={(e) => onChange('hasPersonnelTemporaire', e.target.value)}>
              <option value="">--</option>
              <option value="oui">Oui</option>
              <option value="non">Non</option>
            </Select>
          </Field>
          <Field label="Tâches répétitives / Non qualifié">
            <Select value={data.hasPersonnelNonQualifie} onChange={(e) => onChange('hasPersonnelNonQualifie', e.target.value)}>
              <option value="">--</option>
              <option value="oui">Oui</option>
              <option value="non">Non</option>
            </Select>
          </Field>
          <Field label="Grand compte">
            <Select value={data.grandCompte} onChange={(e) => onChange('grandCompte', e.target.value)}>
              <option value="">--</option>
              <option value="oui">Oui</option>
              <option value="non">Non</option>
            </Select>
          </Field>
          <Field label="Sites exclus" className="md:col-span-2">
            <TextArea 
              value={data.sitesExclusJustifications} 
              onChange={(e) => onChange('sitesExclusJustifications', e.target.value)} 
              placeholder="Sites exclus et justifications" 
            />
          </Field>
          <Field label="Liste des sites" className="md:col-span-2">
            <TextArea 
              value={data.listeSites} 
              onChange={(e) => onChange('listeSites', e.target.value)} 
              placeholder="Un site par ligne" 
            />
          </Field>
          <Field label="Activités sous-traitées" className="md:col-span-4">
            <TextArea 
              value={data.activitesSousTraitees} 
              onChange={(e) => onChange('activitesSousTraitees', e.target.value)} 
              placeholder="Description des activités sous-traitées" 
            />
          </Field>
        </div>
      </Section>

      <Section title="Informations complémentaires" icon="ℹ️">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Comment avez-vous connu BV ?">
            <Input 
              value={data.commentConnuBV} 
              onChange={(e) => onChange('commentConnuBV', e.target.value)} 
            />
          </Field>
          <Field label="Raisons de la certification">
            <TextArea 
              value={data.raisonsCertification} 
              onChange={(e) => onChange('raisonsCertification', e.target.value)} 
            />
          </Field>
        </div>
      </Section>

      <div className="flex justify-end gap-3 mt-6">
        <button 
          onClick={onNext}
          className="px-6 py-2 bg-[#0178d4] text-white font-bold rounded hover:bg-[#015a9e] transition shadow-md"
        >
          Suivant →
        </button>
      </div>
    </div>
  );
}

export function EffectifsStep({ sites, setSites, onNext, onPrev }: { sites: Site[], setSites: (s: Site[]) => void, onNext: () => void, onPrev: () => void }) {
  const addSite = () => {
    setSites([...sites, {
      id: Date.now(),
      nom: `Site ${sites.length + 1}`,
      adresse: '',
      perimetre: '',
      nbEq: 1,
      pQ_Journee: 0,
      pNQ_Journee: 0,
      pQ_Equipe: 0,
      pNQ_Equipe: 0,
      tempNbPers: 0,
      tempNbMois: 0
    }]);
  };

  const updateSite = (id: number, field: keyof Site, value: any) => {
    setSites(sites.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const deleteSite = (id: number) => {
    if (sites.length > 1) setSites(sites.filter(s => s.id !== id));
  };

  const handleSiteCountChange = (count: number) => {
    const n = Math.max(1, count);
    if (n > sites.length) {
      const newSites = [...sites];
      for (let i = sites.length; i < n; i++) {
        newSites.push({
          id: Date.now() + i,
          nom: `Site ${i + 1}`,
          adresse: '',
          perimetre: '',
          nbEq: 1,
          pQ_Journee: 0,
          pNQ_Journee: 0,
          pQ_Equipe: 0,
          pNQ_Equipe: 0,
          tempNbPers: 0,
          tempNbMois: 0
        });
      }
      setSites(newSites);
    } else if (n < sites.length) {
      setSites(sites.slice(0, n));
    }
  };

  const totals = sites.reduce((acc, s) => {
    const q = (Number(s.pQ_Journee) || 0) + (Number(s.pQ_Equipe) || 0);
    const nq = (Number(s.pNQ_Journee) || 0) + (Number(s.pNQ_Equipe) || 0);
    const temp = (Number(s.tempNbPers) || 0);
    const total = q + nq + temp;
    return {
      qe: acc.qe + q,
      qa: acc.qa, 
      nq: acc.nq + nq,
      total: acc.total + total
    };
  }, { qe: 0, qa: 0, nq: 0, total: 0 });

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <Section title="Détail des Effectifs par Site" icon="👥">
        <div className="mb-4 max-w-[200px]">
          <Field label="Nombre de sites">
            <Input 
              type="number" 
              min="1" 
              value={sites.length} 
              onChange={(e) => handleSiteCountChange(parseInt(e.target.value) || 1)} 
            />
          </Field>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[10px] mb-4 min-w-[1200px]">
            <thead>
              <tr className="bg-gray-100 text-gray-700 font-bold uppercase">
                <th rowSpan={2} className="p-2 border border-gray-300 w-8">N°</th>
                <th rowSpan={2} className="p-2 border border-gray-300 min-w-[150px]">Nom site</th>
                <th rowSpan={2} className="p-2 border border-gray-300 min-w-[200px]">Adresse du site</th>
                <th rowSpan={2} className="p-2 border border-gray-300 min-w-[200px]">Périmètre - Spécifique par site</th>
                <th rowSpan={2} className="p-2 border border-gray-300 w-16 text-center">Nb d'équi.</th>
                <th colSpan={2} className="p-2 border border-gray-300 bg-green-100/50 text-center">EN JOURNEE</th>
                <th colSpan={2} className="p-2 border border-gray-300 bg-blue-100/50 text-center">EN EQUIPE</th>
                <th rowSpan={2} className="w-4 bg-gray-50 border-x border-gray-300"></th>
                <th colSpan={2} className="p-2 border border-gray-300 bg-purple-100/50 text-center">SUR SITE TEMPORAIRE</th>
                <th rowSpan={2} className="p-2 border border-gray-300 w-16 text-center uppercase">Total Effectif</th>
                <th rowSpan={2} className="p-2 border border-gray-300 w-8"></th>
              </tr>
              <tr className="bg-gray-50 text-[9px] font-semibold">
                <th className="p-1 border border-gray-300 bg-green-50/30 text-center w-24">Personnel qualifié Encadrement ou autre</th>
                <th className="p-1 border border-gray-300 bg-green-50/30 text-center w-24 text-red-600">Personnel répétitif / Non qualifié</th>
                <th className="p-1 border border-gray-300 bg-blue-50/30 text-center w-24">Personnel qualifié Encadrement ou autre</th>
                <th className="p-1 border border-gray-300 bg-blue-50/30 text-center w-24 text-red-600">Personnel répétitif / Non qualifié</th>
                <th className="p-1 border border-gray-300 bg-purple-50/30 text-center w-24">Nb de personnes concernées</th>
                <th className="p-1 border border-gray-300 bg-purple-50/30 text-center w-24">Nb de mois sur site temp.</th>
              </tr>
            </thead>
            <tbody>
              {sites.map((site, index) => {
                const siteTotal = (Number(site.pQ_Journee)||0) + (Number(site.pNQ_Journee)||0) + (Number(site.pQ_Equipe)||0) + (Number(site.pNQ_Equipe)||0) + (Number(site.tempNbPers)||0);
                return (
                  <tr key={site.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-1 border border-gray-200 text-center font-medium text-gray-500">{index + 1}</td>
                    <td className="p-1 border border-gray-200">
                      <input className="w-full p-1 border-none outline-none focus:ring-1 focus:ring-[#0178d4] rounded" value={site.nom} onChange={e => updateSite(site.id, 'nom', e.target.value)} />
                    </td>
                    <td className="p-1 border border-gray-200">
                      <input className="w-full p-1 border-none outline-none focus:ring-1 focus:ring-[#0178d4] rounded" value={site.adresse} onChange={e => updateSite(site.id, 'adresse', e.target.value)} />
                    </td>
                    <td className="p-1 border border-gray-200">
                      <input className="w-full p-1 border-none outline-none focus:ring-1 focus:ring-[#0178d4] rounded" value={site.perimetre} onChange={e => updateSite(site.id, 'perimetre', e.target.value)} />
                    </td>
                    <td className="p-1 border border-gray-200 text-center">
                      <input type="number" className="w-10 text-center p-1 border-none outline-none" value={site.nbEq} onChange={e => updateSite(site.id, 'nbEq', e.target.value)} />
                    </td>
                    {/* EN JOURNEE */}
                    <td className="p-1 border border-gray-200 bg-green-50/10">
                      <input type="number" className="w-full text-center p-1 border-none outline-none" value={site.pQ_Journee} onChange={e => updateSite(site.id, 'pQ_Journee', e.target.value)} />
                    </td>
                    <td className="p-1 border border-gray-200 bg-green-50/10">
                      <input type="number" className="w-full text-center p-1 border-none outline-none" value={site.pNQ_Journee} onChange={e => updateSite(site.id, 'pNQ_Journee', e.target.value)} />
                    </td>
                    {/* EN EQUIPE */}
                    <td className="p-1 border border-gray-200 bg-blue-50/10">
                      <input type="number" className="w-full text-center p-1 border-none outline-none" value={site.pQ_Equipe} onChange={e => updateSite(site.id, 'pQ_Equipe', e.target.value)} />
                    </td>
                    <td className="p-1 border border-gray-200 bg-blue-50/10">
                      <input type="number" className="w-full text-center p-1 border-none outline-none" value={site.pNQ_Equipe} onChange={e => updateSite(site.id, 'pNQ_Equipe', e.target.value)} />
                    </td>
                    <td className="bg-gray-50 border-x border-gray-200"></td>
                    {/* SUR SITE TEMPORAIRE */}
                    <td className="p-1 border border-gray-200 bg-purple-50/10">
                      <input type="number" className="w-full text-center p-1 border-none outline-none" value={site.tempNbPers} onChange={e => updateSite(site.id, 'tempNbPers', e.target.value)} />
                    </td>
                    <td className="p-1 border border-gray-200 bg-purple-50/10">
                      <input type="number" className="w-full text-center p-1 border-none outline-none" value={site.tempNbMois} onChange={e => updateSite(site.id, 'tempNbMois', e.target.value)} />
                    </td>
                    <td className="p-1 border border-gray-200 text-center font-bold bg-gray-50/50">
                      {siteTotal}
                    </td>
                    <td className="p-1 border border-gray-200 text-center">
                      <button onClick={() => deleteSite(site.id)} className="text-red-400 hover:text-red-600">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <button onClick={addSite} className="w-full py-3 border-2 border-dashed border-[#0178d4] text-[#0178d4] rounded-lg font-bold text-xs hover:bg-blue-50 transition-all flex items-center justify-center gap-2">
          + Ajouter un site
        </button>
      </Section>

      <Section title="Résumé des Effectifs" icon="📊">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
          <div className="bg-white border-2 border-l-4 border-l-[#0178d4] border-gray-100 p-5 rounded-lg shadow-sm relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-16 h-16 bg-[#0178d4]/5 rounded-full" />
            <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-2">Effectif Total</p>
            <p className="text-4xl font-black text-[#0178d4]">{totals.total}</p>
          </div>
          <div className="bg-white border-2 border-l-4 border-l-green-500 border-gray-100 p-5 rounded-lg shadow-sm relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-16 h-16 bg-green-500/5 rounded-full" />
            <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-2">Qualifiés</p>
            <p className="text-4xl font-black text-green-600">{totals.qe + totals.qa}</p>
          </div>
          <div className="bg-white border-2 border-l-4 border-l-orange-500 border-gray-100 p-5 rounded-lg shadow-sm relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-16 h-16 bg-orange-500/5 rounded-full" />
            <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-2">Encadrement</p>
            <p className="text-4xl font-black text-orange-600">{totals.qe}</p>
          </div>
          <div className="bg-white border-2 border-l-4 border-l-red-500 border-gray-100 p-5 rounded-lg shadow-sm relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-16 h-16 bg-red-500/5 rounded-full" />
            <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-2">Non Qualifiés</p>
            <p className="text-4xl font-black text-red-600">{totals.nq}</p>
          </div>
        </div>
      </Section>

      <div className="flex justify-between mt-8">
        <button onClick={onPrev} className="px-6 py-2 border border-gray-300 rounded font-bold hover:bg-gray-50">← Précédent</button>
        <button onClick={onNext} className="px-6 py-2 bg-[#0178d4] text-white font-bold rounded hover:bg-[#015a9e] shadow-md">Suivant →</button>
      </div>
    </div>
  );
}
