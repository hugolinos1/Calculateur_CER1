/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const JULES_CONFIG = {
  get apiKey() { return localStorage.getItem('JULES_API_KEY') || import.meta.env.VITE_JULES_API_KEY || "3231BVizbx2wfk0uiRXH32jSJ0oVsLsXUSm3340b"; },
  get jwt() { return localStorage.getItem('JULES_JWT') || import.meta.env.VITE_JULES_JWT || ""; },
  assistantId: "01KQHD7W918JKY1370KM4CJ1PR",
  presignedUrlApi: "https://r9aedg5l03.execute-api.eu-west-1.amazonaws.com/pr/api/v1/presigned-url",
  processUploadApi: "https://r9aedg5l03.execute-api.eu-west-1.amazonaws.com/pr/api/v1/process-upload",
  conversationApi: "https://r9aedg5l03.execute-api.eu-west-1.amazonaws.com/pr/api/v1/conversation"
};

function getAuthHeader() {
  const token = JULES_CONFIG.jwt || "";
  // Check if token is already prefixed or looks like a direct Cognito Token
  if (token.startsWith("Bearer ")) return token;
  // If it's a long JWT, we prefix it
  if (token.length > 100) return `Bearer ${token}`;
  return token;
}

export interface AnalysisStatus {
  step: number;
  label: string;
  progress: number;
  error?: string;
}

async function proxiedFetch(url: string, options: { headers: any, body?: any }) {
  const proxyUrl = `/api/jules-proxy?url=${encodeURIComponent(url)}`;
  console.log(`JULES: Calling proxy for ${url}`);
  try {
    const res = await fetch(proxyUrl, {
      method: 'POST',
      headers: options.headers,
      body: options.body
    });
    console.log(`JULES: Proxy response status: ${res.status}`);
    return res;
  } catch (err) {
    console.error(`JULES: Proxy fetch error for ${url}:`, err);
    throw err;
  }
}

export async function analyzeIREWithJules(
  file: File, 
  onProgress: (status: AnalysisStatus) => void
): Promise<any> {
  console.log("JULES: Starting IRE analysis for file:", file.name);
  
  const authHeader = getAuthHeader();
  if (!authHeader || authHeader === "Bearer ") {
    throw new Error("Le jeton JWT est manquant.");
  }

  try {
    const uniqueId = Date.now();
    const julesFileName = `${uniqueId}___${file.name.replace(/\s+/g, '_')}`;

    // --- STEP 1: Get Presigned URL ---
    onProgress({ step: 1, label: "Préparation du transfert S3...", progress: 10 });
    
    const presignRes = await proxiedFetch(JULES_CONFIG.presignedUrlApi, {
      headers: { 
        'Content-Type': 'application/json', 
        'Authorization': authHeader, 
        'x-api-key': JULES_CONFIG.apiKey || ""
      },
      body: JSON.stringify({ filenames: [julesFileName] })
    });
    
    if (!presignRes.ok) throw new Error(`Erreur Presigned URL (${presignRes.status})`);
    const presignData = await presignRes.json();
    const uploadUrl = presignData.results[0];

    // --- STEP 2: Upload to S3 ---
    onProgress({ step: 1, label: "Transfert du document IRE vers S3...", progress: 30 });
    const proxyUrl = `/api/proxy-s3?url=${encodeURIComponent(uploadUrl)}`;
    const uploadRes = await fetch(proxyUrl, { 
      method: 'PUT', 
      body: file, 
      headers: { 'Content-Type': 'application/pdf' } 
    });
    if (!uploadRes.ok) throw new Error("Erreur lors du transfert S3.");

    // PAUSE for S3 propagation
    onProgress({ step: 2, label: "Indexation de l'IRE par l'IA...", progress: 45 });
    await new Promise(r => setTimeout(r, 2000));

    // --- STEP 3: Indexation ---
    let fileHash = null;
    let attempts = 0;
    while (attempts < 3 && !fileHash) {
      attempts++;
      const processRes = await proxiedFetch(JULES_CONFIG.processUploadApi, {
        headers: { 
          'Content-Type': 'application/json', 
          'Authorization': authHeader, 
          'x-api-key': JULES_CONFIG.apiKey || ""
        },
        body: JSON.stringify([{
          filename: julesFileName,
          contextMode: "file",
          model: "claude-v4.5-haiku",
          contentType: "application/pdf"
        }])
      });
      const processData = await processRes.json();
      const resultItem = processData.results ? processData.results[0] : (processData[0] || {});
      fileHash = resultItem.answer || resultItem.content;
      if (!fileHash || fileHash.length < 30) {
        fileHash = null;
        await new Promise(r => setTimeout(r, 2000));
      }
    }
    
    if (!fileHash) throw new Error("Échec de l'indexation IA.");

    // --- STEP 4: Conversation ---
    onProgress({ step: 3, label: "Extraction des données IRE...", progress: 75 });
    
    const conversationId = `ire-${uniqueId}`;
    const conversationPayload = {
      config: { maxTokens: 4000, temperature: 0.1 },
      context: [{
        content: fileHash,
        filename: julesFileName,
        filetype: "pdf",
        filesize: file.size,
        fileIndex: 1
      }],
      conversationId: conversationId,
      message: {
        content: {
          body: `Analyse cette Information Relative à l'Entreprise (IRE) Bureau Veritas. Extraits les informations clés.
          Réponds UNIQUEMENT with a JSON object.
          Structure suggérée:
          {
            "id": { "nom": "NOM DE L'ENTREPRISE", "adresse": "ADRESSE COMPLETE", "eff": 50, "siret": "SIRET", "nafc": "CODE NAF" },
            "perim": { "souhaite": "DESCRIPTION DU PERIMETRE DE CERTIFICATION" },
            "resp": { "nom": "NOM DU CONTACT", "email": "EMAIL DU CONTACT", "tel": "TELEPHONE", "poste": "POSTE" },
            "ctx": { "type": "Initial / Renouvellement / Extension", "cycle": "Renouvellement/Initial" },
            "tech": {
              "cap83": "oui/non",
              "sitesTemp": "oui/non",
              "commerciauxItinerants": "oui/non",
              "nbProcessus": 10,
              "procExt": 0,
              "auditInterne": "oui/non",
              "revueDir": "oui/non",
              "auto": "oui/non"
            },
            "refs": ["ISO 9001:2015", "ISO 14001:2015"],
            "conseil": { "has": "oui/non", "nom": "ORGANISME", "date": "DATE" }
          }`,
          contentType: "text"
        },
        createTime: Date.now(),
        model: "claude-v4.5-sonnet",
        parentMessageId: "system",
        role: "user"
      }
    };

    const convRes = await proxiedFetch(JULES_CONFIG.conversationApi, {
      headers: { 
        'Content-Type': 'application/json', 
        'Authorization': authHeader, 
        'x-api-key': JULES_CONFIG.apiKey || ""
      },
      body: JSON.stringify(conversationPayload)
    });

    if (!convRes.ok) throw new Error(`Erreur API Conversation (${convRes.status})`);
    
    const convData = await convRes.json();
    const aiText = convData.results ? convData.results[0].message.content.body : (convData.message?.content?.body || "");
    const jsonMatch = aiText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Format JSON non trouvé");
    
    onProgress({ step: 3, label: "Import IRE réussi !", progress: 100 });
    return JSON.parse(jsonMatch[0]);

  } catch (error: any) {
    onProgress({ step: 0, label: "Erreur d'analyse IRE", progress: 0, error: error.message });
    throw error;
  }
}

export async function analyzeReportWithJules(
  file: File, 
  onProgress: (status: AnalysisStatus) => void,
  questionsContent: string
): Promise<any> {
  console.log("JULES: Starting analysis for file:", file.name);
  
  const authHeader = getAuthHeader();
  if (!authHeader || authHeader === "Bearer ") {
    console.error("JULES: Missing JWT token.");
    throw new Error("Le jeton JWT est manquant. Veuillez le configurer dans les paramètres (VITE_JULES_JWT).");
  }

  try {
    const uniqueId = Date.now();
    const julesFileName = `${uniqueId}___${file.name.replace(/\s+/g, '_')}`;

    // --- STEP 1: Get Presigned URL ---
    onProgress({ step: 1, label: "Préparation du transfert S3...", progress: 10 });
    console.log("JULES: Requesting presigned URL...");
    
    const presignRes = await proxiedFetch(JULES_CONFIG.presignedUrlApi, {
      headers: { 
        'Content-Type': 'application/json', 
        'Authorization': authHeader, 
        'x-api-key': JULES_CONFIG.apiKey || ""
      },
      body: JSON.stringify({ filenames: [julesFileName] })
    });
    
    if (presignRes.status === 401) {
      console.error("JULES: 401 Unauthorized. The JWT token is likely expired.");
      throw new Error("Accès refusé (401) : Votre jeton JWT a expiré ou est invalide.");
    }

    if (!presignRes.ok) {
      const errText = await presignRes.text();
      console.error("JULES: Presigned URL error:", presignRes.status, errText);
      throw new Error(`Erreur lors de la récupération de l'URL de téléchargement (${presignRes.status})`);
    }

    const presignData = await presignRes.json();
    const uploadUrl = presignData.results[0];
    console.log("JULES: Presigned URL obtained.");

    // --- STEP 2: Upload to S3 via Backend Proxy (Bypass CORS) ---
    onProgress({ step: 1, label: "Transfert du document vers S3 (via Proxy)...", progress: 30 });
    console.log("JULES: Uploading to S3 via Backend Proxy...");
    const proxyUrl = `/api/proxy-s3?url=${encodeURIComponent(uploadUrl)}`;
    const uploadRes = await fetch(proxyUrl, { 
      method: 'PUT', 
      body: file, 
      headers: { 'Content-Type': 'application/pdf' } 
    });
    
    if (!uploadRes.ok) {
      const errText = await uploadRes.text();
      console.error("JULES: Backend Proxy upload failed:", errText);
      throw new Error("Erreur lors du transfert S3 (via Proxy). Vérifiez la console du serveur.");
    }
    console.log("JULES: Upload to S3 successful.");

    // PAUSE for S3 propagation
    onProgress({ step: 2, label: "Indexation du document par l'IA...", progress: 45 });
    await new Promise(r => setTimeout(r, 3000));

    // --- STEP 3: Indexation (SHA1) ---
    let fileHash = null;
    let attempts = 0;

    while (attempts < 3 && !fileHash) {
      attempts++;
      console.log(`JULES: Indexing attempt ${attempts}/3...`);
      const processRes = await proxiedFetch(JULES_CONFIG.processUploadApi, {
        headers: { 
          'Content-Type': 'application/json', 
          'Authorization': authHeader, 
          'x-api-key': JULES_CONFIG.apiKey || ""
        },
        body: JSON.stringify([{
          filename: julesFileName,
          contextMode: "file",
          model: "claude-v4.5-haiku",
          contentType: "application/pdf"
        }])
      });
      
      if (processRes.status === 401) throw new Error("Accès refusé (401) : Jeton JWT expiré.");
      
      const processData = await processRes.json();
      const resultItem = processData.results ? processData.results[0] : (processData[0] || {});
      fileHash = resultItem.answer || resultItem.content;
      
      if (!fileHash || fileHash.length < 30) {
        fileHash = null;
        console.log("JULES: Hash not yet available, waiting...");
        await new Promise(r => setTimeout(r, 3000));
      }
    }
    
    if (!fileHash) throw new Error("Échec de l'indexation IA (SHA1 non obtenu)");
    console.log("JULES: Indexing successful. Hash:", fileHash);

    // --- STEP 4: Conversation with Claude 4.5 Sonnet ---
    onProgress({ step: 3, label: "Analyse Claude 4.5 Sonnet en cours...", progress: 75 });
    
    // Robust UUID generation
    const conversationId = (typeof crypto !== 'undefined' && crypto.randomUUID) 
      ? crypto.randomUUID() 
      : `conv-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const conversationPayload = {
      config: { maxTokens: 4000, temperature: 0.1 },
      context: [{
        content: fileHash,
        filename: julesFileName,
        filetype: "pdf",
        filesize: file.size,
        fileIndex: 1
      }],
      conversationId: conversationId,
      message: {
        content: {
          body: `Analyse ce document d'audit Bureau Veritas. Réponds UNIQUEMENT with a JSON object without text before or after.
          Structure attendue: { "referentiels": ["ISO 9001:2015"], "reponses": { "ID": "Valeur" } }
          
          Utilise ces IDs de questions pour le mapping:
          ${questionsContent}`,
          contentType: "text"
        },
        createTime: Date.now(),
        model: "claude-v4.5-sonnet",
        parentMessageId: "system",
        role: "user"
      }
    };

    console.log("JULES: Sending message to Claude 4.5 Sonnet...");
    const convRes = await proxiedFetch(JULES_CONFIG.conversationApi, {
      headers: { 
        'Content-Type': 'application/json', 
        'Authorization': authHeader, 
        'x-api-key': JULES_CONFIG.apiKey || ""
      },
      body: JSON.stringify(conversationPayload)
    });

    if (convRes.status === 401) throw new Error("Accès refusé (401) : Jeton JWT expiré.");
    if (!convRes.ok) {
      const errBody = await convRes.text();
      console.error("JULES: Conversation API error body:", errBody);
      throw new Error(`Erreur lors de la conversation avec l'IA (${convRes.status})`);
    }
    
    const convData = await convRes.json();
    const aiText = convData.results ? convData.results[0].message.content.body : (convData.message?.content?.body || "");
    
    console.log("JULES: AI Response received.");
    const jsonMatch = aiText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error("JULES: No valid JSON found in response:", aiText);
      throw new Error("L'IA n'a pas retourné de format JSON valide");
    }
    
    onProgress({ step: 3, label: "Collecte des données terminée !", progress: 100 });
    return JSON.parse(jsonMatch[0]);

  } catch (error: any) {
    console.error("JULES: Analysis failed.", error);
    onProgress({ step: 0, label: "Erreur d'analyse", progress: 0, error: error.message });
    throw error;
  }
}
