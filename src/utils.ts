/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AUDIT_RULES, REDUCTION_FACTORS, INCREASE_FACTORS } from './constants.ts';
import { FormData, Site, CalculationResults } from './types.ts';

export function getRangeObject(effectif: number) {
  return AUDIT_RULES.personnel_ranges.find(r => effectif >= r.min && effectif <= r.max) 
    || AUDIT_RULES.personnel_ranges[AUDIT_RULES.personnel_ranges.length - 1];
}

function getRiskForStandard(data: FormData, std: 'QMS' | 'EMS' | 'OHSMS'): 'High' | 'Medium' | 'Low' | 'Limited' {
  let code = '';
  if (std === 'QMS') code = data.codeActiviteQualite || '';
  if (std === 'EMS') code = data.codeActiviteEnvironnement || '';
  if (std === 'OHSMS') code = data.codeActiviteSecurite || '';

  if (code.includes('High')) return 'High';
  if (code.includes('Medium')) return 'Medium';
  if (code.includes('Limited') && std === 'EMS') return 'Limited';
  return 'Low';
}

export function calculateAuditTimes(data: FormData, sites: Site[]): CalculationResults {
  const totalEmployees = sites.reduce((sum, s) => 
    sum + (Number(s.pQ_Journee) || 0) + (Number(s.pNQ_Journee) || 0) + (Number(s.pQ_Equipe) || 0) + (Number(s.pNQ_Equipe) || 0) + (Number(s.tempNbPers) || 0)
  , 0);

  const rangeObj = getRangeObject(totalEmployees);
  const standards = data.standardCertification;
  const standardResults: CalculationResults['standards'] = {};
  
  const type = data.typeAudit; 
  const smiReductionVal = parseFloat(data.smiReduction) || 0;
  const hasSMI = data.systemesManagementIntegres === 'oui';

  let finalTotalTime = 0;

  const stdSpecs: { key: string, name: 'QMS' | 'EMS' | 'OHSMS', factor: number }[] = [
    { key: '9001', name: 'QMS', factor: 1.0 },
    { key: '14001', name: 'EMS', factor: parseFloat(data.tFact14001) || 1.0 },
    { key: '45001', name: 'OHSMS', factor: parseFloat(data.tFact45001) || 1.0 },
  ];

  // Old legacy factors (keeping for backward compatibility or if user still wants them)
  let legacyF9001 = 1.0;
  if (data.fTiny) legacyF9001 *= 0.9; // Tiny site factor from JSON was -10%
  if (data.fNoDesign) legacyF9001 *= 0.8; // No design was -20%

  stdSpecs.forEach(spec => {
    const isPresent = standards.some(s => s.includes(spec.key));
    if (isPresent) {
      const risk = getRiskForStandard(data, spec.name);
      const host = rangeObj[spec.name] as any;
      
      let baseTime = 0;
      if (type === 'Initial' || !type) {
        baseTime = host.initial[risk] || 0;
      } else if (type === 'Renouvellement') {
        baseTime = host.recert ? (host.recert[risk] || 0) : (host.initial[risk] || 0) * 0.8;
      } else if (type === 'Suivi') {
        baseTime = (host.initial[risk] || 0) / 3;
      }

      // Apply MD5 Factors
      let md5Percent = 0;
      data.selectedFactors?.forEach(fid => {
        const factor = [...REDUCTION_FACTORS, ...INCREASE_FACTORS].find(f => f.id === fid);
        if (factor) {
          const val = (factor as any)[spec.name.toLowerCase()];
          if (typeof val === 'number') md5Percent += val;
        }
      });

      let factor = spec.factor;
      // Note: Legacy legacyF9001 logic is mostly replaced by selectedFactors now, 
      // but we keep it as multiplier if user manually checked those legacy boxes
      if (spec.key === '9001') {
         if (data.fNoDesign) factor *= 0.8;
         if (data.fTiny) factor *= 0.9;
      }

      const adjusted = (baseTime * (1 + md5Percent / 100)) * factor;
      const reduction = hasSMI ? smiReductionVal : 0;
      const final = adjusted * (1 - reduction);
      
      standardResults[spec.key] = {
        base: baseTime,
        factor: factor * (1 + md5Percent / 100),
        adjusted,
        reduction: reduction * 100,
        final
      };
      finalTotalTime += final;
    }
  });

  const risks = Object.keys(standardResults).map(k => {
    if (k === '9001') return getRiskForStandard(data, 'QMS');
    if (k === '14001') return getRiskForStandard(data, 'EMS');
    if (k === '45001') return getRiskForStandard(data, 'OHSMS');
    return 'Low';
  });
  const maxRisk: any = risks.includes('High') ? 'High Risk' : risks.includes('Medium') ? 'Medium Risk' : 'Low Risk';

  return {
    totalTime: finalTotalTime,
    cost: finalTotalTime * 750,
    risk: maxRisk,
    baseTime: 0, 
    standards: standardResults
  };
}

export const formatCurrency = (val: number) => 
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 }).format(val);

export function parseIREText(text: string) {
  const mp = (t: string, r: RegExp) => {
    const m = t.match(r);
    return m ? m[1].trim() : null;
  };

  const id: any = {};
  const resp: any = {};
  const perim: any = {};
  const codes: any = {};
  const refs: string[] = [];
  const ctx: any = {};

  id.nom = mp(text, /Nom de l'organisme\s*:\s*([^:\n]*)/i) || mp(text, /Raison sociale\s*:\s*([^:\n]*)/i);
  id.adresse = mp(text, /Adresse du siège\s*:\s*([^:\n]*)/i) || mp(text, /Siège social\s*:\s*([^:\n]*)/i);
  id.eff = parseInt(mp(text, /Effectif total\s*:\s*(\d+)/i) || '0');
  
  resp.nom = mp(text, /Responsable\s*:\s*([^:\n]*)/i);
  const emailMatch = text.match(/([\w.-]+@[\w.-]+\.[a-zA-Z]{2,})/);
  resp.email = emailMatch ? emailMatch[0] : null;

  perim.souhaite = mp(text, /Périmètre de certification\s*:\s*([^:\n]*)/i);

  if (text.includes('9001')) refs.push('ISO 9001:2015');
  if (text.includes('14001')) refs.push('ISO 14001:2015');
  if (text.includes('45001')) refs.push('ISO 45001:2018');
  if (text.includes('Qualiopi')) refs.push('Qualiopi');

  const lt = text.toLowerCase();
  ctx.type = lt.includes('initial') ? 'Initial' : lt.includes('renouvellement') ? 'Renouvellement' : 'Suivi';

  return { id, resp, perim, ctx, codes, refs };
}
