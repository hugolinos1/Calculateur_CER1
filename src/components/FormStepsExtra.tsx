/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Section, Field, Select, TextArea, Input, Checkbox } from './ui/index.tsx';
import { FormData, CalculationResults } from '../types.ts';
import { formatCurrency } from '../utils.ts';
import { REDUCTION_FACTORS, INCREASE_FACTORS } from '../constants.ts';

interface StepProps {
  data: FormData;
  onChange: (field: keyof FormData, value: any) => void;
  onNext?: () => void;
  onPrev?: () => void;
  results?: CalculationResults;
}

export function CommercialStep({ data, onChange, onNext, onPrev }: StepProps) {
  const standards = [
    { value: "SMQ - ISO 9001:2015", label: "ISO 9001:2015 - Management Qualité" },
    { value: "SME - ISO 14001:2015", label: "ISO 14001:2015 - Environnement" },
    { value: "SMSST - ISO 45001:2018", label: "ISO 45001:2018 - Santé Sécurité" },
    { value: "EN 9100", label: "EN 9100 - Aéronautique" },
    { value: "Qualiopi", label: "Qualiopi - Formation" },
    { value: "SMI - ISO 9001:2015+ISO 14001:2015+ISO 45001:2018", label: "SMI (QSE Intégré)" },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <Section title="Standards et Accréditation" icon="📜">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Type d'audit" required>
            <Select value={data.typeAudit} onChange={(e) => onChange('typeAudit', e.target.value)}>
              <option value="">-- Sélectionnez --</option>
              <option value="Initial">Initial</option>
              <option value="Renouvellement">Renouvellement</option>
              <option value="Suivi">Suivi</option>
              <option value="Transfert">Transfert</option>
            </Select>
          </Field>
          <Field label="Standard(s) de certification" required hint="Maintenez Ctrl/Cmd pour sélection multiple">
            <select 
              multiple 
              className="w-full h-32 p-2 border-[1.5px] border-gray-200 rounded-md text-[13px] transition-all bg-white"
              value={data.standardCertification}
              onChange={(e) => {
                const options = e.target.options;
                const value: string[] = [];
                for (let i = 0, l = options.length; i < l; i++) {
                  if (options[i].selected) {
                    value.push(options[i].value);
                  }
                }
                onChange('standardCertification', value);
              }}
            >
              {standards.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </Field>
          <Field label="Accréditation">
            <Select value={data.accreditation} onChange={(e) => onChange('accreditation', e.target.value)}>
              <option value="">--</option>
              <option value="COFRAC">COFRAC</option>
              <option value="Non accrédité">Non accrédité</option>
            </Select>
          </Field>
          <Field label="Niveau d'intégration SMI">
            <Select value={data.niveauIntegration} onChange={(e) => onChange('niveauIntegration', e.target.value)}>
              <option value="">--</option>
              <option value="NA">Pas de SMI</option>
              <option value="Niveau 1">Niveau 1</option>
              <option value="Niveau 2">Niveau 2</option>
            </Select>
          </Field>
        </div>
      </Section>

      <Section title="Codes d'Activité" icon="🏷️">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Risque Qualité (9001)" required>
            <Select value={data.codeActiviteQualite} onChange={(e) => onChange('codeActiviteQualite', e.target.value)}>
              <option value="">--</option>
              <option value="Low">Bas Risque (Low)</option>
              <option value="Medium">Risque Moyen (Medium)</option>
              <option value="High">Risque Elevé (High)</option>
            </Select>
          </Field>
          <Field label="Risque Environnement (14001)">
            <Select value={data.codeActiviteEnvironnement} onChange={(e) => onChange('codeActiviteEnvironnement', e.target.value)}>
              <option value="">--</option>
              <option value="Low">Bas Risque (Low)</option>
              <option value="Medium">Risque Moyen (Medium)</option>
              <option value="High">Risque Elevé (High)</option>
              <option value="Limited">Risque Limité (Limited)</option>
            </Select>
          </Field>
          <Field label="Risque Sécurité (45001)">
            <Select value={data.codeActiviteSecurite} onChange={(e) => onChange('codeActiviteSecurite', e.target.value)}>
              <option value="">--</option>
              <option value="Low">Bas Risque (Low)</option>
              <option value="Medium">Risque Moyen (Medium)</option>
              <option value="High">Risque Elevé (High)</option>
            </Select>
          </Field>
        </div>
      </Section>

      <Section title="Contexte et Leadership" icon="🧭">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Field label="Parties intéressées">
            <TextArea value={data.partiesInteressees} onChange={(e) => onChange('partiesInteressees', e.target.value)} placeholder="Clients, salariés, partenaires..." />
          </Field>
          <Field label="Enjeux internes">
            <TextArea value={data.enjeuxInternes} onChange={(e) => onChange('enjeuxInternes', e.target.value)} placeholder="Croissance, innovation..." />
          </Field>
          <Field label="Enjeux externes">
            <TextArea value={data.enjeuxExternes} onChange={(e) => onChange('enjeuxExternes', e.target.value)} placeholder="Réglementation, concurrence..." />
          </Field>
          <Field label="Politique qualité formalisée">
            <Select value={data.politiqueQualiteFormalisee} onChange={(e) => onChange('politiqueQualiteFormalisee', e.target.value)}>
              <option value="">--</option>
              <option value="oui">Oui</option>
              <option value="non">Non</option>
              <option value="partiellement">Partiellement</option>
            </Select>
          </Field>
          <Field label="Objectifs qualité mesurables">
            <Select value={data.objectifsQualiteMesurables} onChange={(e) => onChange('objectifsQualiteMesurables', e.target.value)}>
              <option value="">--</option>
              <option value="oui">Oui</option>
              <option value="non">Non</option>
            </Select>
          </Field>
          <Field label="Fréquence revue de direction">
            <Select value={data.frequenceRevueDirection} onChange={(e) => onChange('frequenceRevueDirection', e.target.value)}>
              <option value="">--</option>
              <option value="annuelle">Annuelle</option>
              <option value="semestrielle">Semestrielle</option>
              <option value="trimestrielle">Trimestrielle</option>
            </Select>
          </Field>
        </div>
      </Section>

      <Section title="Risques et Opportunités" icon="⚠️">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Field label="Démarche risques formalisée">
            <Select value={data.demarcheRisquesFormalisee} onChange={(e) => onChange('demarcheRisquesFormalisee', e.target.value)}>
              <option value="">--</option>
              <option value="oui">Oui</option>
              <option value="non">Non</option>
            </Select>
          </Field>
          <Field label="Méthode d'analyse">
            <Input value={data.methodeAnalyseRisques} onChange={(e) => onChange('methodeAnalyseRisques', e.target.value)} placeholder="AMDEC, SWOT..." />
          </Field>
          <Field label="Principaux risques identifiés" className="md:col-span-2">
            <TextArea value={data.principauxRisquesIdentifies} onChange={(e) => onChange('principauxRisquesIdentifies', e.target.value)} />
          </Field>
        </div>
      </Section>

      <Section title="Ressources et Support" icon="📚">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Field label="Compétences formalisées">
            <Select value={data.competencesFormalisees} onChange={(e) => onChange('competencesFormalisees', e.target.value)}>
              <option value="">--</option>
              <option value="oui">Oui</option>
              <option value="non">Non</option>
            </Select>
          </Field>
          <Field label="Documentation SMS">
            <Select value={data.documentationSMS} onChange={(e) => onChange('documentationSMS', e.target.value)}>
              <option value="">--</option>
              <option value="oui">Oui</option>
              <option value="non">Non</option>
            </Select>
          </Field>
          <Field label="Outil gestion documentaire">
            <Input value={data.outilGestionDocumentaire} onChange={(e) => onChange('outilGestionDocumentaire', e.target.value)} placeholder="SharePoint, ERP..." />
          </Field>
        </div>
      </Section>

      <Section title="Réalisation des activités" icon="🔧">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Field label="Processus achat formalisé">
            <Select value={data.processusAchatFormalise} onChange={(e) => onChange('processusAchatFormalise', e.target.value)}>
              <option value="">--</option>
              <option value="oui">Oui</option>
              <option value="non">Non</option>
            </Select>
          </Field>
          <Field label="Évaluation fournisseurs">
            <Select value={data.evaluationFournisseursRealisee} onChange={(e) => onChange('evaluationFournisseursRealisee', e.target.value)}>
              <option value="">--</option>
              <option value="oui">Oui</option>
              <option value="non">Non</option>
            </Select>
          </Field>
          <Field label="Nb fournisseurs évalués">
            <Input type="number" value={data.nombreFournisseursEvalues} onChange={(e) => onChange('nombreFournisseursEvalues', e.target.value)} />
          </Field>
          <Field label="Traitement réclamations">
            <Select value={data.traitementReclamationsFormalise} onChange={(e) => onChange('traitementReclamationsFormalise', e.target.value)}>
              <option value="">--</option>
              <option value="oui">Oui</option>
              <option value="non">Non</option>
            </Select>
          </Field>
          <Field label="Nb réclamations (12 mois)">
            <Input type="number" value={data.nombreReclamationsClients} onChange={(e) => onChange('nombreReclamationsClients', e.target.value)} />
          </Field>
          <Field label="Satisfaction client mesurée">
            <Select value={data.satisfactionClientMesuree} onChange={(e) => onChange('satisfactionClientMesuree', e.target.value)}>
              <option value="">--</option>
              <option value="oui">Oui</option>
              <option value="non">Non</option>
            </Select>
          </Field>
          <Field label="Méthode satisfaction">
            <Input value={data.methodeMesureSatisfactionClient} onChange={(e) => onChange('methodeMesureSatisfactionClient', e.target.value)} placeholder="Méthode de mesure..." />
          </Field>
        </div>
      </Section>

      <Section title="Évaluation des performances" icon="📈">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Field label="Audits internes réalisés">
            <Select value={data.auditsInternesRealises} onChange={(e) => onChange('auditsInternesRealises', e.target.value)}>
              <option value="">--</option>
              <option value="oui">Oui</option>
              <option value="non">Non</option>
            </Select>
          </Field>
          <Field label="Indicateurs performance définis">
            <Select value={data.indicateursPerformanceDefinis} onChange={(e) => onChange('indicateursPerformanceDefinis', e.target.value)}>
              <option value="">--</option>
              <option value="oui">Oui</option>
              <option value="non">Non</option>
            </Select>
          </Field>
          <Field label="Nb actions correctives">
            <Input type="number" value={data.nombreActionsCorrectives} onChange={(e) => onChange('nombreActionsCorrectives', e.target.value)} />
          </Field>
        </div>
      </Section>

      {/* Standard-specific sections (dynamically active based on selection) */}
      {(data.standardCertification.some(s => s.includes('14001')) || data.standardCertification.some(s => s.includes('SMI'))) && (
        <Section title="Aspects Environnementaux (ISO 14001)" icon="🌿" className="bg-green-50/30 p-4 rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Aspects env. identifiés">
              <Select value={data.aspectsEnvironnementauxIdentifies} onChange={(e) => onChange('aspectsEnvironnementauxIdentifies', e.target.value)}>
                <option value="">--</option><option value="oui">Oui</option><option value="non">Non</option>
              </Select>
            </Field>
            <Field label="Obligations conformité">
              <Select value={data.obligationsConformiteIdentifiees} onChange={(e) => onChange('obligationsConformiteIdentifiees', e.target.value)}>
                <option value="">--</option><option value="oui">Oui</option><option value="non">Non</option>
              </Select>
            </Field>
            <Field label="Plan gestion déchets">
              <Select value={data.planGestionDechets} onChange={(e) => onChange('planGestionDechets', e.target.value)}>
                <option value="">--</option><option value="oui">Oui</option><option value="non">Non</option>
              </Select>
            </Field>
          </div>
        </Section>
      )}

      {(data.standardCertification.some(s => s.includes('45001')) || data.standardCertification.some(s => s.includes('SMI'))) && (
        <Section title="Santé et Sécurité (ISO 45001)" icon="🦺" className="bg-orange-50/30 p-4 rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="DUER à jour">
              <Select value={data.duerTenueAJour} onChange={(e) => onChange('duerTenueAJour', e.target.value)}>
                <option value="">--</option><option value="oui">Oui</option><option value="non">Non</option>
              </Select>
            </Field>
            <Field label="Nombre Accidents (12 mois)">
              <Input type="number" value={data.nombreAccidentsAvecArret} onChange={(e) => onChange('nombreAccidentsAvecArret', e.target.value)} />
            </Field>
            <Field label="Plan prévention risques">
              <Select value={data.planPreventionRisques} onChange={(e) => onChange('planPreventionRisques', e.target.value)}>
                <option value="">--</option><option value="oui">Oui</option><option value="non">Non</option>
              </Select>
            </Field>
          </div>
        </Section>
      )}

      {data.standardCertification.some(s => s.includes('EN 9100')) && (
        <Section title="Exigences EN 9100" icon="✈️" className="bg-blue-50/30 p-4 rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Gestion configuration">
              <Select value={data.systemeGestionConfiguration} onChange={(e) => onChange('systemeGestionConfiguration', e.target.value)}>
                <option value="">--</option><option value="oui">Oui</option><option value="non">Non</option>
              </Select>
            </Field>
            <Field label="Traçabilité aérospatiale">
              <Select value={data.tracabiliteProduitsAerospatiaux} onChange={(e) => onChange('tracabiliteProduitsAerospatiaux', e.target.value)}>
                <option value="">--</option><option value="oui">Oui</option><option value="non">Non</option>
              </Select>
            </Field>
          </div>
        </Section>
      )}

      {data.standardCertification.some(s => s.includes('Qualiopi')) && (
        <Section title="Exigences Qualiopi" icon="🎓" className="bg-purple-50/30 p-4 rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Accueil publics">
              <Select value={data.conditionsAccueilPublics} onChange={(e) => onChange('conditionsAccueilPublics', e.target.value)}>
                <option value="">--</option><option value="oui">Oui</option><option value="non">Non</option>
              </Select>
            </Field>
            <Field label="Adéquation locaux/moyens">
              <Select value={data.adequationLocauxMoyens} onChange={(e) => onChange('adequationLocauxMoyens', e.target.value)}>
                <option value="">--</option><option value="oui">Oui</option><option value="non">Non</option>
              </Select>
            </Field>
          </div>
        </Section>
      )}

      <div className="flex justify-between mt-8">
        <button onClick={onPrev} className="px-6 py-2 border border-gray-300 rounded font-bold hover:bg-gray-50">← Précédent</button>
        <button onClick={onNext} className="px-6 py-2 bg-[#0178d4] text-white font-bold rounded hover:bg-[#015a9e] shadow-md">Suivant →</button>
      </div>
    </div>
  );
}

export function CalculsStep({ data, onChange, onNext, onPrev, results }: StepProps) {
  if (!results) return null;

  const toggleFactor = (fid: string) => {
    const current = data.selectedFactors || [];
    if (current.includes(fid)) {
      onChange('selectedFactors', current.filter(x => x !== fid));
    } else {
      // Logic for maturity levels (R-C20 vs R-C30) - they are mutually exclusive
      if (fid === 'R-C20') {
         onChange('selectedFactors', [...current.filter(x => x !== 'R-C30'), 'R-C20']);
      } else if (fid === 'R-C30') {
         onChange('selectedFactors', [...current.filter(x => x !== 'R-C20'), 'R-C30']);
      } else {
         onChange('selectedFactors', [...current, fid]);
      }
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <Section title="Paramètres de base" icon="⚙️">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-3 bg-gray-50 rounded">
            <p className="text-[10px] text-gray-500 font-bold uppercase">Risque Global</p>
            <p className="text-lg font-bold text-[#0178d4]">{results.risk}</p>
          </div>
          <div className="p-3 bg-gray-50 rounded">
            <p className="text-[10px] text-gray-500 font-bold uppercase">Effectif Total</p>
            <p className="text-lg font-bold text-[#0178d4]">
              {data.effectifTotal || 0} pers.
            </p>
          </div>
          <Field label="Réd. SMI" hint="Ex: 0.2 pour 20%">
            <Select value={data.smiReduction} onChange={(e) => onChange('smiReduction', e.target.value)}>
              <option value="0">Aucune</option>
              <option value="0.05">5%</option>
              <option value="0.1">10%</option>
              <option value="0.15">15%</option>
              <option value="0.2">20%</option>
              <option value="0.25">25%</option>
              <option value="0.3">30%</option>
            </Select>
          </Field>
          <div className="p-3 bg-[#0178d4]/10 rounded flex flex-col justify-center border-l-4 border-[#0178d4]">
            <p className="text-[10px] text-[#0178d4] font-bold uppercase">Audit Estimé</p>
            <p className="text-2xl font-black text-[#0178d4]">{results.totalTime.toFixed(2)} j</p>
          </div>
        </div>
      </Section>

      <Section title="Facteurs de Réduction (IAF MD 5)" icon="📉">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
          {REDUCTION_FACTORS.map((f) => (
            <div key={f.id} className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded transition-colors border-b border-gray-50">
               <Checkbox 
                checked={data.selectedFactors?.includes(f.id)}
                onChange={() => toggleFactor(f.id)}
               />
               <div>
                  <p className="text-sm font-bold text-gray-800">{f.title}</p>
                  <div className="flex gap-2 mt-1">
                    {f.qms !== 0 && <span className="text-[10px] px-1 bg-blue-100 text-blue-700 rounded">QMS: {f.qms}%</span>}
                    {f.ems !== 0 && <span className="text-[10px] px-1 bg-green-100 text-green-700 rounded">EMS: {f.ems}%</span>}
                    {f.ohsms !== 0 && <span className="text-[10px] px-1 bg-orange-100 text-orange-700 rounded">OHSMS: {f.ohsms}%</span>}
                  </div>
               </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Facteurs de Majoration (IAF MD 5)" icon="📈">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
          {INCREASE_FACTORS.map((f) => (
            <div key={f.id} className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded transition-colors border-b border-gray-50">
               <Checkbox 
                checked={data.selectedFactors?.includes(f.id)}
                onChange={() => toggleFactor(f.id)}
               />
               <div>
                  <p className="text-sm font-bold text-gray-800">{f.title}</p>
                  <div className="flex gap-2 mt-1">
                    {f.qms !== 0 && <span className="text-[10px] px-1 bg-blue-100 text-blue-700 rounded">QMS: +{f.qms}%</span>}
                    {f.ems !== 0 && <span className="text-[10px] px-1 bg-green-100 text-green-700 rounded">EMS: +{f.ems}%</span>}
                    {f.ohsms !== 0 && <span className="text-[10px] px-1 bg-orange-100 text-orange-700 rounded">OHSMS: +{f.ohsms}%</span>}
                  </div>
               </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Facteurs Additionnels ISO 9001" icon="🧩">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { id: 'fTiny', label: 'Petite taille (IAF)', desc: 'Appliquer -10% sur QMS' },
            { id: 'fNoDesign', label: 'Absence Conception (§8.3)', desc: 'Appliquer -20% sur QMS' },
            { id: 'fAuto', label: 'Automatisation', desc: 'Appliquer -10% sur QMS' }
          ].map((f) => (
            <div key={f.id} className="p-3 bg-blue-50/50 rounded border-l-4 border-blue-400 flex items-center justify-between">
              <div>
                <p className="font-bold text-sm text-blue-900">{f.label}</p>
                <p className="text-[11px] text-blue-700">{f.desc}</p>
              </div>
              <Checkbox 
                checked={(data as any)[f.id]}
                onChange={() => onChange(f.id as keyof FormData, !(data as any)[f.id])}
              />
            </div>
          ))}
        </div>
      </Section>

      <div className="flex justify-between mt-8">
        <button onClick={onPrev} className="px-6 py-2 border border-gray-300 rounded font-bold hover:bg-gray-50">← Précédent</button>
        <button onClick={onNext} className="px-6 py-2 bg-[#0178d4] text-white font-bold rounded hover:bg-[#015a9e] shadow-md">Calculer les résultats →</button>
      </div>
    </div>
  );
}

export function ResultsStep({ data, results, onPrev }: { data: FormData, results?: CalculationResults, onPrev: () => void }) {
  if (!results) return null;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-[#0178d4] p-5 rounded-xl text-white shadow-lg overflow-hidden relative group transition-transform hover:-translate-y-1">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full group-hover:scale-125 transition-transform" />
          <p className="text-[10px] uppercase font-bold tracking-widest opacity-80 mb-1">Temps Total Audit</p>
          <p className="text-4xl font-black">{results.totalTime.toFixed(2)} <span className="text-lg opacity-80 font-normal">jours</span></p>
        </div>
        <div className="bg-green-600 p-5 rounded-xl text-white shadow-lg overflow-hidden relative group transition-transform hover:-translate-y-1">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full group-hover:scale-125 transition-transform" />
          <p className="text-[10px] uppercase font-bold tracking-widest opacity-80 mb-1">Coût Estimé HT</p>
          <p className="text-4xl font-black">{formatCurrency(results.cost)}</p>
        </div>
        <div className="bg-white border-2 border-orange-100 p-5 rounded-xl shadow-sm overflow-hidden relative group transition-transform hover:-translate-y-1">
          <p className="text-[10px] uppercase font-bold tracking-widest text-gray-500 mb-1">Niveau de Risque</p>
          <p className="text-4xl font-black text-orange-600">{results.risk.split(' ')[0]}</p>
        </div>
      </div>

      <Section title="Détail par Standard" icon="📊">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100 text-gray-600">
                <th className="p-3 text-left">Standard</th>
                <th className="p-3 text-left">Base (j)</th>
                <th className="p-3 text-left">Facteur</th>
                <th className="p-3 text-left">Réd. SMI</th>
                <th className="p-3 text-right">Final (j)</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(results.standards).map(([key, res]) => (
                <tr key={key} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="p-3 font-bold">ISO {key}</td>
                  <td className="p-3 text-gray-400">{res.base.toFixed(2)}</td>
                  <td className="p-3 text-gray-400">{res.factor.toFixed(4)}</td>
                  <td className="p-3 text-gray-400">{res.reduction}%</td>
                  <td className="p-3 text-right font-black text-[#0178d4]">{res.final.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <div className="flex justify-between mt-8">
        <button onClick={onPrev} className="px-6 py-2 border border-gray-300 rounded font-bold hover:bg-gray-50">← Retour aux calculs</button>
      </div>
    </div>
  );
}
