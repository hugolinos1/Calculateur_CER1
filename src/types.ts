/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Site {
  id: number;
  nom: string;
  adresse: string;
  perimetre: string;
  nbEq: number;
  pQ_Journee: number; // Personnel qualifié Encadrement ou autre (Journée)
  pNQ_Journee: number; // Personnel non qualifié / tâches répétitives (Journée)
  pQ_Equipe: number; // Personnel qualifié Encadrement ou autre (Equipe)
  pNQ_Equipe: number; // Personnel non qualifié / tâches répétitives (Equipe)
  tempNbPers: number; // Nb personnes sur site temporaire
  tempNbMois: number; // Nb mois sur site temporaire
}

export type AuditType = 'Initial' | 'Renouvellement' | 'Suivi' | 'Transfert' | '';
export type RiskLevel = 'Low Risk' | 'Medium Risk' | 'High Risk';

export interface CertificationHistoryEntry {
  norme: string;
  nomOC: string;
  accreditation: string;
  certifieDepuis: string;
  echeanceCertificat: string;
}

export interface FormData {
  // Client Identity
  societeNom: string;
  societeAdresse: string;
  codeSIRET: string;
  codeNACE: string;
  effectifTotal: string;
  contactNom: string;
  contactEmail: string;
  grandCompte: string;
  dateDemande: string;
  numeroQuestionnaire: string;
  
  // History
  certificationHistory: CertificationHistoryEntry[];

  // Perimeter
  perimetreCertification: string;
  periodeAuditSouhaitee: string;
  hasSousTraitants: string;
  hasEquipesPoste: string;
  hasPersonnelTemporaire: string;
  hasPersonnelNonQualifie: string;
  sitesExclusJustifications: string;
  listeSites: string;
  activitesSousTraitees: string;

  // Commercial
  typeAudit: AuditType;
  standardCertification: string[];
  accreditation: string;
  niveauIntegration: string;
  codeActiviteQualite: string;
  codeActiviteEnvironnement: string;
  codeActiviteSecurite: string;

  // Context & Leadership
  partiesInteressees: string;
  enjeuxInternes: string;
  enjeuxExternes: string;
  politiqueQualiteFormalisee: string;
  objectifsQualiteMesurables: string;
  exemplesObjectifsQualite: string;
  frequenceRevueDirection: string;

  // Management
  demarcheRisquesFormalisee: string;
  methodeAnalyseRisques: string;
  principauxRisquesIdentifies: string;
  opportunitesAmelioration: string;
  competencesFormalisees: string;
  dispositifFormation: string;
  documentationSMS: string;
  maitriseDocumentsExternes: string;
  outilGestionDocumentaire: string;

  // Operations
  processusAchatFormalise: string;
  evaluationFournisseursRealisee: string;
  nombreFournisseursEvalues: string;
  traitementReclamationsFormalise: string;
  nombreReclamationsClients: string;
  satisfactionClientMesuree: string;
  methodeMesureSatisfactionClient: string;
  auditsInternesRealises: string;
  frequenceAuditsInternes: string;
  nombreAuditsInternes: string;
  indicateursPerformanceDefinis: string;
  exemplesIndicateursPerformance: string;
  nombreActionsCorrectives: string;

  // ISO 14001
  aspectsEnvironnementauxIdentifies: string;
  obligationsConformiteIdentifiees: string;
  objectifsEnvironnementauxDefinis: string;
  planGestionDechets: string;
  consommationsEnergetiquesSuivies: string;
  programmeReductionImpacts: string;

  // ISO 45001
  duerTenueAJour: string;
  dateDerniereMiseAJourDUER: string;
  nombreAccidentsAvecArret: string;
  planPreventionRisques: string;
  formationsSSTDispensees: string;
  procedureUrgenceSSTFormalisee: string;
  travailleursConsultesSST: string;

  // EN 9100
  systemeGestionConfiguration: string;
  tracabiliteProduitsAerospatiaux: string;
  verificationPremierePiece: string;
  gestionOutillagesSpeciaux: string;
  certificationsSupplementaires: string;

  // Qualiopi
  conditionsAccueilPublics: string;
  adequationLocauxMoyens: string;
  modalitesEvaluationAcquis: string;
  priseEnCompteHandicap: string;
  enquetesSatisfactionBeneficiaires: string;
  contenusFormationActualises: string;
  qualificationEquipePedagogique: string;

  // Integration
  systemesManagementIntegres: string;
  auditCombineSouhaite: string;
  commentairesComplementaires: string;
  commentConnuBV: string;
  raisonsCertification: string;
  
  // New specific IRE fields
  nbProcessus: string;
  procExt: string;
  revueDirectionRealisee: string;
  conseilHas: string;
  conseilNom: string;
  conseilDate: string;
  commerciauxItinerants: string;
  systemeDepuis: string;

  // Factors
  fTiny: boolean;
  fMature: boolean;
  fNoDesign: boolean;
  fAuto: boolean;
  smiReduction: string;

  // Custom factors (ratios)
  tFact14001: string;
  tFact45001: string;
  selectedFactors: string[];
}

export interface CalculationResults {
  totalTime: number;
  cost: number;
  risk: RiskLevel;
  baseTime: number;
  standards: {
    [key: string]: {
      base: number;
      factor: number;
      adjusted: number;
      reduction: number;
      final: number;
    };
  };
}
