/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FormData, Site } from './types.ts';

// New calculation rules based on provided JSON
export const AUDIT_RULES = {
  personnel_ranges: [
    { min: 1, max: 5,
      QMS: { initial: { High: 1.5, Medium: 1.5, Low: 1.5 }},
      EMS: {
        initial: { High: 3.0, Medium: 2.5, Low: 2.5, Limited: 2.5 },
        recert: { High: 2.0, Medium: 2.0, Low: 2.0, Limited: 2.0 }
      },
      OHSMS: {
        initial: { High: 3.0, Medium: 2.5, Low: 2.5 },
        recert: { High: 2.0, Medium: 2.0, Low: 2.0 }
      }
    },
    { min: 6, max: 10,
      QMS: { initial: { High: 2.0, Medium: 2.0, Low: 1.5 }},
      EMS: {
        initial: { High: 3.5, Medium: 3.0, Low: 3.0, Limited: 3.0 },
        recert: { High: 2.5, Medium: 2.0, Low: 2.0, Limited: 2.0 }
      },
      OHSMS: {
        initial: { High: 3.5, Medium: 3.0, Low: 3.0 },
        recert: { High: 2.5, Medium: 2.0, Low: 2.0 }
      }
    },
    { min: 11, max: 15,
      QMS: { initial: { High: 2.5, Medium: 2.5, Low: 2.0 }},
      EMS: {
        initial: { High: 4.5, Medium: 3.5, Low: 3.0, Limited: 3.0 },
        recert: { High: 3.0, Medium: 2.5, Low: 2.0, Limited: 2.0 }
      },
      OHSMS: {
        initial: { High: 4.5, Medium: 3.5, Low: 3.0 },
        recert: { High: 3.0, Medium: 2.5, Low: 2.0 }
      }
    },
    { min: 16, max: 25,
      QMS: { initial: { High: 3.0, Medium: 3.0, Low: 2.5 }},
      EMS: {
        initial: { High: 5.5, Medium: 4.5, Low: 3.5, Limited: 3.0 },
        recert: { High: 4.0, Medium: 3.0, Low: 2.5, Limited: 2.0 }
      },
      OHSMS: {
        initial: { High: 5.5, Medium: 4.5, Low: 3.5 },
        recert: { High: 4.0, Medium: 3.0, Low: 2.5 }
      }
    },
    { min: 26, max: 45,
      QMS: { initial: { High: 4.0, Medium: 4.0, Low: 3.5 }},
      EMS: {
        initial: { High: 7.0, Medium: 5.5, Low: 4.0, Limited: 3.0 },
        recert: { High: 5.0, Medium: 4.0, Low: 3.0, Limited: 2.0 }
      },
      OHSMS: {
        initial: { High: 7.0, Medium: 5.5, Low: 4.0 },
        recert: { High: 5.0, Medium: 4.0, Low: 3.0 }
      }
    },
    { min: 46, max: 65,
      QMS: { initial: { High: 5.5, Medium: 5.0, Low: 4.5 }},
      EMS: {
        initial: { High: 8.0, Medium: 6.0, Low: 4.5, Limited: 3.5 },
        recert: { High: 5.5, Medium: 4.0, Low: 3.0, Limited: 2.5 }
      },
      OHSMS: {
        initial: { High: 8.0, Medium: 6.0, Low: 4.5 },
        recert: { High: 5.5, Medium: 4.0, Low: 3.0 }
      }
    },
    { min: 66, max: 85,
      QMS: { initial: { High: 6.5, Medium: 6.0, Low: 5.0 }},
      EMS: {
        initial: { High: 9.0, Medium: 7.0, Low: 5.0, Limited: 3.5 },
        recert: { High: 6.0, Medium: 5.0, Low: 3.5, Limited: 2.5 }
      },
      OHSMS: {
        initial: { High: 9.0, Medium: 7.0, Low: 5.0 },
        recert: { High: 6.0, Medium: 5.0, Low: 3.5 }
      }
    },
    { min: 86, max: 125,
      QMS: { initial: { High: 7.5, Medium: 7.0, Low: 6.0 }},
      EMS: {
        initial: { High: 11.0, Medium: 8.0, Low: 5.5, Limited: 4.0 },
        recert: { High: 7.5, Medium: 5.5, Low: 4.0, Limited: 3.0 }
      },
      OHSMS: {
        initial: { High: 11.0, Medium: 8.0, Low: 5.5 },
        recert: { High: 7.5, Medium: 5.5, Low: 4.0 }
      }
    },
    { min: 126, max: 175,
      QMS: { initial: { High: 8.5, Medium: 8.0, Low: 7.0 }},
      EMS: {
        initial: { High: 12.0, Medium: 9.0, Low: 6.0, Limited: 4.5 },
        recert: { High: 8.0, Medium: 6.0, Low: 4.0, Limited: 3.0 }
      },
      OHSMS: {
        initial: { High: 12.0, Medium: 9.0, Low: 6.0 },
        recert: { High: 8.0, Medium: 6.0, Low: 4.0 }
      }
    },
    { min: 176, max: 275,
      QMS: { initial: { High: 9.5, Medium: 9.0, Low: 8.0 }},
      EMS: {
        initial: { High: 13.0, Medium: 10.0, Low: 7.0, Limited: 5.0 },
        recert: { High: 9.0, Medium: 7.0, Low: 5.0, Limited: 3.5 }
      },
      OHSMS: {
        initial: { High: 13.0, Medium: 10.0, Low: 7.0 },
        recert: { High: 9.0, Medium: 7.0, Low: 5.0 }
      }
    },
    { min: 276, max: 425,
      QMS: { initial: { High: 11.0, Medium: 10.0, Low: 9.0 }},
      EMS: {
        initial: { High: 15.0, Medium: 11.0, Low: 8.0, Limited: 5.5 },
        recert: { High: 10.0, Medium: 7.5, Low: 5.5, Limited: 4.0 }
      },
      OHSMS: {
        initial: { High: 15.0, Medium: 11.0, Low: 8.0 },
        recert: { High: 10.0, Medium: 7.5, Low: 5.5 }
      }
    },
    { min: 426, max: 625,
      QMS: { initial: { High: 12.0, Medium: 11.0, Low: 9.5 }},
      EMS: {
        initial: { High: 16.0, Medium: 12.0, Low: 9.0, Limited: 6.0 },
        recert: { High: 11.0, Medium: 8.0, Low: 6.0, Limited: 4.0 }
      },
      OHSMS: {
        initial: { High: 16.0, Medium: 12.0, Low: 9.0 },
        recert: { High: 11.0, Medium: 8.0, Low: 6.0 }
      }
    },
    { min: 626, max: 875,
      QMS: { initial: { High: 13.0, Medium: 12.0, Low: 10.5 }},
      EMS: {
        initial: { High: 17.0, Medium: 13.0, Low: 10.0, Limited: 6.5 },
        recert: { High: 11.5, Medium: 9.0, Low: 7.0, Limited: 4.5 }
      },
      OHSMS: {
        initial: { High: 17.0, Medium: 13.0, Low: 10.0 },
        recert: { High: 11.5, Medium: 9.0, Low: 7.0 }
      }
    },
    { min: 876, max: 1175,
      QMS: { initial: { High: 14.0, Medium: 13.0, Low: 11.5 }},
      EMS: {
        initial: { High: 19.0, Medium: 15.0, Low: 11.0, Limited: 7.0 },
        recert: { High: 13.0, Medium: 10.0, Low: 7.5, Limited: 5.0 }
      },
      OHSMS: {
        initial: { High: 19.0, Medium: 15.0, Low: 11.0 },
        recert: { High: 13.0, Medium: 10.0, Low: 7.5 }
      }
    },
    { min: 1176, max: 1550,
      QMS: { initial: { High: 15.0, Medium: 14.0, Low: 12.5 }},
      EMS: {
        initial: { High: 20.0, Medium: 16.0, Low: 12.0, Limited: 7.5 },
        recert: { High: 13.5, Medium: 11.0, Low: 8.0, Limited: 5.0 }
      },
      OHSMS: {
        initial: { High: 20.0, Medium: 16.0, Low: 12.0 },
        recert: { High: 13.5, Medium: 11.0, Low: 8.0 }
      }
    },
    { min: 1551, max: 2025,
      QMS: { initial: { High: 16.5, Medium: 15.0, Low: 13.5 }},
      EMS: {
        initial: { High: 21.0, Medium: 17.0, Low: 12.0, Limited: 8.0 },
        recert: { High: 14.0, Medium: 11.5, Low: 8.0, Limited: 5.5 }
      },
      OHSMS: {
        initial: { High: 21.0, Medium: 17.0, Low: 12.0 },
        recert: { High: 14.0, Medium: 11.5, Low: 8.0 }
      }
    },
    { min: 2026, max: 2675,
      QMS: { initial: { High: 17.5, Medium: 16.0, Low: 14.0 }},
      EMS: {
        initial: { High: 23.0, Medium: 18.0, Low: 13.0, Limited: 8.5 },
        recert: { High: 15.5, Medium: 12.0, Low: 9.0, Limited: 6.0 }
      },
      OHSMS: {
        initial: { High: 23.0, Medium: 18.0, Low: 13.0 },
        recert: { High: 15.5, Medium: 12.0, Low: 9.0 }
      }
    },
    { min: 2676, max: 3450,
      QMS: { initial: { High: 18.5, Medium: 17.0, Low: 15.0 }},
      EMS: {
        initial: { High: 25.0, Medium: 19.0, Low: 14.0, Limited: 9.0 },
        recert: { High: 16.5, Medium: 13.0, Low: 9.5, Limited: 6.0 }
      },
      OHSMS: {
        initial: { High: 25.0, Medium: 19.0, Low: 14.0 },
        recert: { High: 16.5, Medium: 13.0, Low: 9.5 }
      }
    },
    { min: 3451, max: 4350,
      QMS: { initial: { High: 19.5, Medium: 18.0, Low: 16.0 }},
      EMS: {
        initial: { High: 27.0, Medium: 20.0, Low: 15.0, Limited: 10.0 },
        recert: { High: 18.0, Medium: 13.5, Low: 10.0, Limited: 7.0 }
      },
      OHSMS: {
        initial: { High: 27.0, Medium: 20.0, Low: 15.0 },
        recert: { High: 18.0, Medium: 13.5, Low: 10.0 }
      }
    },
    { min: 4351, max: 5450,
      QMS: { initial: { High: 20.5, Medium: 19.0, Low: 17.0 }},
      EMS: {
        initial: { High: 28.0, Medium: 21.0, Low: 16.0, Limited: 11.0 },
        recert: { High: 18.5, Medium: 14.0, Low: 11.0, Limited: 7.5 }
      },
      OHSMS: {
        initial: { High: 28.0, Medium: 21.0, Low: 16.0 },
        recert: { High: 18.5, Medium: 14.0, Low: 11.0 }
      }
    },
    { min: 5451, max: 6800,
      QMS: { initial: { High: 22.0, Medium: 20.0, Low: 18.0 }},
      EMS: {
        initial: { High: 30.0, Medium: 23.0, Low: 17.0, Limited: 12.0 },
        recert: { High: 20.0, Medium: 15.5, Low: 11.5, Limited: 8.0 }
      },
      OHSMS: {
        initial: { High: 30.0, Medium: 23.0, Low: 17.0 },
        recert: { High: 20.0, Medium: 15.5, Low: 11.5 }
      }
    },
    { min: 6801, max: 8500,
      QMS: { initial: { High: 23.0, Medium: 21.0, Low: 19.0 }},
      EMS: {
        initial: { High: 32.0, Medium: 25.0, Low: 19.0, Limited: 13.0 },
        recert: { High: 21.5, Medium: 16.5, Low: 13.0, Limited: 9.0 }
      },
      OHSMS: {
        initial: { High: 32.0, Medium: 25.0, Low: 19.0 },
        recert: { High: 21.5, Medium: 16.5, Low: 13.0 }
      }
    },
    { min: 8501, max: 10700,
      QMS: { initial: { High: 24.0, Medium: 22.0, Low: 19.8 }},
      EMS: {
        initial: { High: 34.0, Medium: 27.0, Low: 20.0, Limited: 14.0 },
        recert: { High: 22.5, Medium: 18.0, Low: 13.5, Limited: 9.5 }
      },
      OHSMS: {
        initial: { High: 34.0, Medium: 27.0, Low: 20.0 },
        recert: { High: 22.5, Medium: 18.0, Low: 13.5 }
      }
    }
  ]
};

export const REDUCTION_FACTORS = [
  { id: 'R-A', title: 'Absence de conception', qms: -20, ems: 0, ohsms: 0 },
  { id: 'R-B', title: 'Site de très petite taille', qms: -10, ems: -10, ohsms: -10 },
  { id: 'R-C20', title: 'Maturité (1er renouvellement)', qms: -20, ems: -20, ohsms: -20 },
  { id: 'R-C30', title: 'Maturité (2+ renouvellement)', qms: -30, ems: -30, ohsms: -30 },
  { id: 'R-D1', title: 'Connaissance préalable BV (Autre norme)', qms: -15, ems: -15, ohsms: 0 },
  { id: 'R-D2', title: 'Certification SMSST existante (ILO/MASE)', qms: 0, ems: 0, ohsms: -10 },
  { id: 'R-E1', title: 'Certifié par autre OC (Autre norme)', qms: -10, ems: -10, ohsms: 0 },
  { id: 'R-E2', title: 'Audits réguliers autorités SST', qms: 0, ems: 0, ohsms: -10 },
  { id: 'R-E3', title: 'Taux accidents < moyenne secteur', qms: 0, ems: 0, ohsms: -10 },
  { id: 'R-F', title: 'Automatisation élevée', qms: -10, ems: -10, ohsms: 0 },
  { id: 'R-G', title: 'Personnel travaillant hors site (revue doc)', qms: -15, ems: -15, ohsms: 0 },
];

export const INCREASE_FACTORS = [
  { id: 'I-A', title: 'Logistique compliquée', qms: 10, ems: 10, ohsms: 10 },
  { id: 'I-B', title: 'Problèmes de langue (interprète)', qms: 10, ems: 10, ohsms: 10 },
  { id: 'I-C', title: 'Grande taille site vs effectif', qms: 10, ems: 10, ohsms: 10 },
  { id: 'I-D', title: 'Secteur très réglementé (SEVESO haut/NUCL)', qms: 10, ems: 10, ohsms: 10 },
  { id: 'I-E', title: 'Processus complexes (>10 ou >15)', qms: 10, ems: 10, ohsms: 10 },
  { id: 'I-F', title: 'Présence de sites temporaires', qms: 10, ems: 10, ohsms: 10 },
  { id: 'I-G', title: 'Processus externalisés massifs', qms: 10, ems: 10, ohsms: 10 },
  { id: 'I-H', title: 'Zone environnementale protégée', qms: 0, ems: 5, ohsms: 0 },
  { id: 'I-I', title: 'Plaintes/Pression parties intéressées', qms: 0, ems: 10, ohsms: 10 },
  { id: 'I-J', title: 'Activités env. inhabituelles', qms: 0, ems: 5, ohsms: 0 },
  { id: 'I-K', title: 'Accident environnemental déclaré', qms: 0, ems: 10, ohsms: 0 },
  { id: 'I-L', title: 'Etablissement recevant du public (ERP)', qms: 0, ems: 0, ohsms: 10 },
  { id: 'I-M', title: 'Procédure judiciaire SST (Accident grave)', qms: 0, ems: 0, ohsms: 10 },
  { id: 'I-N', title: 'Sous-traitance temporaire massive', qms: 0, ems: 0, ohsms: 10 },
  { id: 'I-O', title: 'Site SEVESO seuil haut (SST)', qms: 0, ems: 0, ohsms: 10 },
  { id: 'I-P', title: 'Site à l’étranger', qms: 0, ems: 5, ohsms: 0 },
];

export const DAILY_RATE = 750;

export const INITIAL_FORM_DATA: FormData = {
  societeNom: '',
  societeAdresse: '',
  codeSIRET: '',
  codeNACE: '',
  effectifTotal: '',
  contactNom: '',
  contactEmail: '',
  grandCompte: '',
  dateDemande: '',
  numeroQuestionnaire: '',
  certificationHistory: [
    { norme: 'ISO 9001', nomOC: '', accreditation: '', certifieDepuis: '', echeanceCertificat: '' },
    { norme: 'ISO 14001', nomOC: '', accreditation: '', certifieDepuis: '', echeanceCertificat: '' },
    { norme: 'ISO 45001', nomOC: '', accreditation: '', certifieDepuis: '', echeanceCertificat: '' },
    { norme: 'Autre (préciser)', nomOC: '', accreditation: '', certifieDepuis: '', echeanceCertificat: '' },
  ],
  perimetreCertification: '',
  periodeAuditSouhaitee: '',
  hasSousTraitants: '',
  hasEquipesPoste: '',
  hasPersonnelTemporaire: '',
  hasPersonnelNonQualifie: '',
  sitesExclusJustifications: '',
  listeSites: '',
  activitesSousTraitees: '',
  typeAudit: '',
  standardCertification: [],
  accreditation: '',
  niveauIntegration: '',
  codeActiviteQualite: '',
  codeActiviteEnvironnement: '',
  codeActiviteSecurite: '',
  partiesInteressees: '',
  enjeuxInternes: '',
  enjeuxExternes: '',
  politiqueQualiteFormalisee: '',
  objectifsQualiteMesurables: '',
  exemplesObjectifsQualite: '',
  frequenceRevueDirection: '',
  demarcheRisquesFormalisee: '',
  methodeAnalyseRisques: '',
  principauxRisquesIdentifies: '',
  opportunitesAmelioration: '',
  competencesFormalisees: '',
  dispositifFormation: '',
  documentationSMS: '',
  maitriseDocumentsExternes: '',
  outilGestionDocumentaire: '',
  processusAchatFormalise: '',
  evaluationFournisseursRealisee: '',
  nombreFournisseursEvalues: '',
  traitementReclamationsFormalise: '',
  nombreReclamationsClients: '',
  satisfactionClientMesuree: '',
  methodeMesureSatisfactionClient: '',
  auditsInternesRealises: '',
  frequenceAuditsInternes: '',
  nombreAuditsInternes: '',
  indicateursPerformanceDefinis: '',
  exemplesIndicateursPerformance: '',
  nombreActionsCorrectives: '',
  aspectsEnvironnementauxIdentifies: '',
  obligationsConformiteIdentifiees: '',
  objectifsEnvironnementauxDefinis: '',
  planGestionDechets: '',
  consommationsEnergetiquesSuivies: '',
  programmeReductionImpacts: '',
  duerTenueAJour: '',
  dateDerniereMiseAJourDUER: '',
  nombreAccidentsAvecArret: '',
  planPreventionRisques: '',
  formationsSSTDispensees: '',
  procedureUrgenceSSTFormalisee: '',
  travailleursConsultesSST: '',
  systemeGestionConfiguration: '',
  tracabiliteProduitsAerospatiaux: '',
  verificationPremierePiece: '',
  gestionOutillagesSpeciaux: '',
  certificationsSupplementaires: '',
  conditionsAccueilPublics: '',
  adequationLocauxMoyens: '',
  modalitesEvaluationAcquis: '',
  priseEnCompteHandicap: '',
  enquetesSatisfactionBeneficiaires: '',
  contenusFormationActualises: '',
  qualificationEquipePedagogique: '',
  systemesManagementIntegres: '',
  auditCombineSouhaite: '',
  commentairesComplementaires: '',
  commentConnuBV: '',
  raisonsCertification: '',
  nbProcessus: '11',
  procExt: '0',
  revueDirectionRealisee: 'oui',
  conseilHas: 'non',
  conseilNom: '',
  conseilDate: '',
  commerciauxItinerants: 'non',
  systemeDepuis: '',
  fTiny: false,
  fMature: false,
  fNoDesign: false,
  fAuto: false,
  smiReduction: '0',
  tFact14001: '1.0',
  tFact45001: '1.0',
  selectedFactors: [],
};

export const INITIAL_SITE: Site = {
  id: Date.now(),
  nom: 'Siège Social',
  adresse: '',
  perimetre: '',
  nbEq: 1,
  pQ_Journee: 0,
  pNQ_Journee: 0,
  pQ_Equipe: 0,
  pNQ_Equipe: 0,
  tempNbPers: 0,
  tempNbMois: 0
};
