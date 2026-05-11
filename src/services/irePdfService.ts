/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FormData, Site } from '../types';

export function exportIREPdf(data: FormData, sites: Site[]) {
  const doc = new jsPDF() as any;
  const bvRed: [number, number, number] = [224, 0, 0];
  const grayText = 120;
  const devisNumber = data.numeroQuestionnaire || "2604134124";
  const dateDemande = data.dateDemande || new Date().toLocaleDateString('fr-FR');

  const addHeaderAndFooter = (pageDoc: any, pageNum: number, totalPages: number) => {
    // Header line
    pageDoc.setPage(pageNum);
    pageDoc.setFontSize(8);
    pageDoc.setTextColor(grayText);
    pageDoc.text(`© - Copyright Bureau Veritas Certification France S.A.S`, 14, 10);
    pageDoc.text(`Page ${pageNum}/${totalPages}`, 105, 10, { align: 'center' });
    pageDoc.text(`Devis n° ${devisNumber}`, 196, 10, { align: 'right' });
    
    // Sub-header
    pageDoc.setFont("helvetica", "normal");
    pageDoc.text(`Date demande : ${dateDemande}`, 14, 18);
    pageDoc.text(`Questionnaire : N°${devisNumber}`, 196, 18, { align: 'right' });
  };

  const drawSectionTitle = (pageDoc: any, title: string, yPos: number) => {
    pageDoc.setFontSize(14);
    pageDoc.setTextColor(bvRed[0], bvRed[1], bvRed[2]);
    pageDoc.setFont("helvetica", "bold");
    pageDoc.text(title, 14, yPos);
    pageDoc.setFont("helvetica", "normal");
    pageDoc.setFontSize(10);
    pageDoc.setTextColor(0);
    return yPos + 8;
  };

  let y = 25;

  // Header Big Logo (Text based for now, doubled size)
  doc.setTextColor(0);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(36);
  doc.text("BUREAU VERITAS", 14, y);
  y += 8;
  doc.setFontSize(12);
  doc.text("Certification", 14, y);
  y += 15;

  // Title
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("Informations relatives à l'entreprise", 14, y);
  y += 12;

  // Référentiel
  doc.setFontSize(10);
  doc.setTextColor(grayText);
  doc.text("Réferentiel :", 14, y);
  y += 5;
  doc.setTextColor(0);
  doc.setFont("helvetica", "bold");
  (data.standardCertification || ["ISO 9001 Version 2015"]).forEach(ref => {
    doc.text(ref, 14, y);
    y += 5;
  });
  doc.setFont("helvetica", "normal");
  y += 5;

  // Entreprise Info
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(data.societeNom || "CREALIS INGENIERIE", 14, y);
  y += 6;
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`SIRET : ${data.codeSIRET || '47891985500047'}`, 14, y);
  y += 5;
  doc.text(`Grand compte : ${data.grandCompte || 'non'}`, 14, y);
  y += 5;
  doc.text(`Code NAF : ${data.codeNACE || '6202A'} : Conseil en systèmes et logiciels informatiques`, 14, y);
  y += 10;

  // Adresse
  doc.setTextColor(grayText);
  doc.text("Adresse :", 14, y);
  y += 5;
  doc.setTextColor(0);
  const addrLines = (data.societeAdresse || "32 Avenue Léonard de Vinci\n33600\nPESSAC\nFrance").split('\n');
  addrLines.forEach(line => {
    doc.text(line, 14, y);
    y += 5;
  });
  y += 5;

  // Contact
  doc.setTextColor(grayText);
  doc.text("Contact", 14, y);
  y += 5;
  doc.setTextColor(0);
  doc.setFont("helvetica", "bold");
  doc.text(data.contactNom || "M. Julien Bach", 14, y);
  y += 5;
  doc.setFont("helvetica", "normal");
  doc.text("Président", 14, y); // Title if we had it
  y += 5;
  doc.text(data.contactEmail || "julienbach@hcs-groupe.com", 14, y);
  y += 5;
  doc.text("0687397438", 14, y); // Phone if we had it
  y += 15;

  // Attestations
  y = drawSectionTitle(doc, "Attestations et certifications en cours de validité", y);
  doc.text("Avez-vous des certifications ou labels en cours de validité ?", 14, y);
  y += 5;
  const hasCert = data.certificationHistory && data.certificationHistory.some(h => h.nomOC) ? "oui" : "non";
  doc.setFont("helvetica", "bold");
  doc.text(hasCert, 14, y);
  doc.setFont("helvetica", "normal");
  y += 8;

  if (hasCert === "oui") {
    doc.setFontSize(8);
    const label = "Pour chaque certification, merci d'indiquer le nom de la certification/label, la date d'échéance et le nom de l'organisme de certification";
    const splitLabel = doc.splitTextToSize(label, 180);
    doc.text(splitLabel, 14, y);
    y += (splitLabel.length * 4);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    data.certificationHistory.forEach(h => {
      if (h.norme) {
        doc.text(`${h.norme} - ${h.nomOC} - ${h.echeanceCertificat}`, 14, y);
        y += 5;
      }
    });
    doc.setFont("helvetica", "normal");
    y += 5;
  }

  // Knowledge
  doc.text("Une connaissance préalable du système de management du client déjà certifié par Bureau Veritas", 14, y);
  y += 5;
  doc.text("Certification pour une autre norme", 14, y);
  y += 5;
  doc.setFont("helvetica", "bold");
  doc.text("non", 14, y);
  doc.setFont("helvetica", "normal");
  y += 10;

  // Maturity
  y = drawSectionTitle(doc, "Maturité du système de management", y);
  doc.setFont("helvetica", "bold");
  doc.text(data.fMature ? "oui" : "non", 14, y);
  doc.setFont("helvetica", "normal");
  y += 10;

  // Perimeter
  y = drawSectionTitle(doc, "Descriptif du périmètre à certifier ou évaluer", y);
  doc.text("A quel cycle de certification ce contrat/avenant correspond-t-il ?", 14, y);
  y += 5;
  doc.setFont("helvetica", "bold");
  doc.text(data.typeAudit === "Renouvellement" ? "cycle de renouvellement" : "cycle initial", 14, y);
  doc.setFont("helvetica", "normal");
  y += 10;

  doc.text("Descriptif de l'activité et du périmètre à certifier ou évaluer", 14, y);
  y += 5;
  doc.setFontSize(8);
  doc.setTextColor(grayText);
  const helpText = "(Ce descriptif sera celui que vous souhaitez voir apparaitre sur le certificat ou l'attestation. Il sera validé par l'auditeur et le comité de certification)";
  const splitHelp = doc.splitTextToSize(helpText, 180);
  doc.text(splitHelp, 14, y);
  y += (splitHelp.length * 4);
  doc.setTextColor(0);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  const splitPerim = doc.splitTextToSize(data.perimetreCertification || "ASSISTANCE TECHNIQUE EN INGÉNIERIE INFORMATIQUE", 180);
  doc.text(splitPerim, 14, y);
  y += (splitPerim.length * 5);
  doc.setFont("helvetica", "normal");
  y += 10;

  // Technical Questions
  if (data.standardCertification.includes("9001")) {
    const q9001 = "Uniquement pour le 9001 : Le Chapitre 8.3 de la norme 9001 : Conception et Développement de produits et services, est-il applicable dans votre système de management qualité (développement/conception) ?";
    const splitQ9001 = doc.splitTextToSize(q9001, 180);
    doc.text(splitQ9001, 14, y);
    y += (splitQ9001.length * 5);
    doc.setFont("helvetica", "bold");
    doc.text(data.fNoDesign ? "non" : "oui", 14, y);
    doc.setFont("helvetica", "normal");
    y += 10;
  }

  const questions = [
    { q: "Réalisez-vous des activités sur des sites temporaires ? (sites temporaires = chantier, sites de client,…)", a: data.hasPersonnelTemporaire },
    { q: "Votre effectif comprend-il des commerciaux itinérants ?", a: data.commerciauxItinerants },
    { q: "Dans votre système de management, combien de processus/activité possédez-vous ?", a: data.nbProcessus },
    { q: "Combien de processus externalisés liés au périmètre de certification possédez-vous ?", a: data.procExt },
    { q: "Avez-vous réalisé l'audit interne de l'ensemble du système ?", a: data.auditsInternesRealises },
    { q: "Avez-vous réalisé au moins une revue de direction ?", a: data.revueDirectionRealisee },
    { q: "Vos outils de production et/ou stockage sont majoritairement automatisés ?", a: data.fAuto ? "oui" : "non" }
  ];

  questions.forEach(item => {
    if (y > 260) { doc.addPage(); y = 35; }
    const splitQ = doc.splitTextToSize(item.q, 180);
    doc.text(splitQ, 14, y);
    y += (splitQ.length * 5);
    doc.setFont("helvetica", "bold");
    doc.text(item.a || "non", 14, y);
    doc.setFont("helvetica", "normal");
    y += 8;
  });

  // Sites
  if (y > 240) { doc.addPage(); y = 35; }
  y = drawSectionTitle(doc, "Sites concernés par la certification/évaluation", y);
  doc.text("Nombre de sites inclus dans le périmètre de certification / d'évaluation ? (Indiquer le nombre de sites y compris le siège s'il est concerné)", 14, y);
  y += 5;
  doc.setFont("helvetica", "bold");
  doc.text(sites.length.toString(), 14, y);
  doc.setFont("helvetica", "normal");
  y += 10;

  y = drawSectionTitle(doc, "Effectifs concernés par la certification/évaluation", y);
  doc.text("Effectif total concerné par la certification / l'évaluation ? (En équivalent temps plein - Y compris Intérimaires et les fonctions centrales)", 14, y);
  y += 5;
  doc.setFont("helvetica", "bold");
  doc.text(data.effectifTotal || "5", 14, y);
  doc.setFont("helvetica", "normal");
  y += 10;

  // Sites Detail
  drawSectionTitle(doc, "Détail des sites", y);
  y += 5;
  sites.forEach((site, index) => {
    if (y > 240) { doc.addPage(); y = 35; }
    doc.setFont("helvetica", "bold");
    doc.text(`Site n°${index + 1} : ${site.nom}`, 14, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.text(`Adresse : ${site.adresse}`, 14, y);
    y += 5;
    doc.text(`Activité : ${site.perimetre}`, 14, y);
    y += 5;
    doc.text(`Effectif : ${site.pQ_Journee + site.pNQ_Journee + site.pQ_Equipe + site.pNQ_Equipe}`, 14, y);
    y += 10;
  });

  // Final Sections
  if (y > 230) { doc.addPage(); y = 35; }
  y = drawSectionTitle(doc, "Prestations de conseils reçues", y);
  doc.text("Au cours des 2 dernières années, l'entreprise a-t-elle reçu des prestations de conseil ?", 14, y);
  y += 5;
  doc.setFont("helvetica", "bold");
  doc.text(data.conseilHas || "non", 14, y);
  doc.setFont("helvetica", "normal");
  
  if (data.conseilHas === "oui") {
    y += 6;
    doc.text(`Organisme : ${data.conseilNom}`, 14, y);
    y += 5;
    doc.text(`Date fin intervention : ${data.conseilDate}`, 14, y);
  }
  y += 10;

  y = drawSectionTitle(doc, "Période d'audit souhaitée", y);
  doc.text(data.periodeAuditSouhaitee || "2027", 14, y);
  y += 10;
  
  doc.text("Depuis quand votre système de management est-il opérationnel ?", 14, y);
  y += 5;
  doc.setFont("helvetica", "bold");
  doc.text(data.systemeDepuis || "Non renseigné", 14, y);
  doc.setFont("helvetica", "normal");
  y += 10;

  y = drawSectionTitle(doc, "Informations complémentaires", y);
  doc.text("Commentaires divers :", 14, y);
  y += 5;
  doc.setFont("helvetica", "bold");
  const splitComments = doc.splitTextToSize(data.commentairesComplementaires || "ras", 180);
  doc.text(splitComments, 14, y);
  y += (splitComments.length * 5);
  doc.setFont("helvetica", "normal");
  y += 8;

  doc.text("Comment avez-vous connu Bureau Veritas Certification ?", 14, y);
  y += 5;
  doc.setFont("helvetica", "bold");
  doc.text(data.commentConnuBV || "Non renseigné", 14, y);
  doc.setFont("helvetica", "normal");
  y += 8;

  doc.text("Quelles sont les raisons essentielles qui vous incitent à demander une évaluation/certification ?", 14, y);
  y += 5;
  doc.setFont("helvetica", "bold");
  doc.text(data.raisonsCertification || "Non renseigné", 14, y);
  doc.setFont("helvetica", "normal");

  // Add Headers/Footers to all pages
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    addHeaderAndFooter(doc, i, totalPages);
  }

  doc.save(`IRE_BVC_${data.societeNom || 'Client'}.pdf`);
}

