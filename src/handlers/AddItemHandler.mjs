import { LexClient } from '../clients/LexClient.mjs';
import { ShoplistLambdaClient } from '../clients/ShoplistLambdaClient.mjs';
import { ask } from '../utils/ResponseUtils.mjs';

/**
 * Handler pour l'intent AddItem
 * Utilise Lex pour analyser le texte utilisateur et ajouter des articles à la liste
 */

/**
 * Traite une demande d'ajout d'article via Lex
 * @param {Object} lexSlots - Slots extraits de Lex
 * @param {string} originalText - Texte original de l'utilisateur
 * @param {string} lexMessage - Message généré par Lex
 * @returns {Promise<Object>} Réponse Alexa
 */
async function handleAddItemWithLex(lexSlots, originalText, lexMessage) {
  console.log(`[AddItemLexHandler] Processing with Lex slots:`, lexSlots);
  console.log(`[AddItemLexHandler] Lex message: "${lexMessage}"`);
  
  const itemName = lexSlots.article || lexSlots.item || originalText;
  
  if (!itemName) {
    return ask('Je n\'ai pas compris quel article vous voulez ajouter. Pouvez-vous répéter ?');
  }

  // Extraire les valeurs brutes
  const rawQuantity = lexSlots.quantity;
  const rawWeight = lexSlots.weight;
  const unit = lexSlots.unit || lexSlots.weightUnit || undefined;

  console.log(`[AddItemLexHandler] Raw values - itemName: "${itemName}", rawQuantity: "${rawQuantity}", rawWeight: "${rawWeight}", unit: "${unit}"`);

  // Déterminer si c'est un poids ou une quantité basé sur l'unité
  const isWeightUnit = unit && ['g', 'grammes', 'gramme', 'kg', 'kilo', 'kilos', 'kilogramme', 'kilogrammes', 'l', 'litre', 'litres', 'ml', 'millilitre', 'millilitres', 'paquets', 'paquet', 'bouteille', 'bouteilles'].includes(unit.toLowerCase());

  let finalQuantity = undefined;
  let finalWeight = undefined;
  let normalizedUnit = unit;

  if (isWeightUnit) {
    // C'est un poids - utiliser quantity ou weight comme valeur numérique
    const weightValue = rawWeight ? parseFloat(rawWeight) : (rawQuantity ? parseFloat(rawQuantity) : undefined);
    
    if (weightValue) {
      finalWeight = weightValue;
      
      // Normaliser l'unité
      const lowerUnit = unit.toLowerCase();
      if (['g', 'grammes', 'gramme'].includes(lowerUnit)) {
        normalizedUnit = 'g';
      } else if (['kg', 'kilo', 'kilos', 'kilogramme', 'kilogrammes'].includes(lowerUnit)) {
        normalizedUnit = 'kg';
      } else if (['l', 'litre', 'litres'].includes(lowerUnit)) {
        normalizedUnit = 'l';
      } else if (['ml', 'millilitre', 'millilitres'].includes(lowerUnit)) {
        normalizedUnit = 'ml';
      }
    }
  } else {
    // C'est une quantité simple
    finalQuantity = rawQuantity ? parseInt(rawQuantity, 10) : (rawWeight ? parseInt(rawWeight, 10) : undefined);
  }

  console.log(`[AddItemLexHandler] Final values - quantity: ${finalQuantity}, weight: ${finalWeight}, normalizedUnit: "${normalizedUnit}"`);

  try {
    const functionName = process.env.SHOPLIST_FUNCTION_NAME || 'shoplist-api';
    const apiClient = new ShoplistLambdaClient(functionName);
    
    // Construire l'objet item selon le format de votre API
    const item = {
      name: itemName
    };
    
    // Si on a un poids avec une unité
    if (finalWeight && normalizedUnit) {
      item.weight = {
        value: finalWeight,
        unit: normalizedUnit
      };
    }
    // Si on a seulement une quantité (nombre d'articles)
    else if (finalQuantity) {
      item.quantity = finalQuantity;
    }

    console.log(`[AddItemLexHandler] Final item object:`, JSON.stringify(item, null, 2));

    await apiClient.addItemToDefaultList(item);
    
    // Utiliser le message de Lex si disponible, sinon message par défaut
    let speakOutput;
    if (lexMessage) {
      speakOutput = `${lexMessage} Voulez-vous ajouter un autre article ?`;
    } else {
      speakOutput = `J'ai ajouté ${itemName} à votre liste de courses. Voulez-vous ajouter un autre article ?`;
    }

    console.log(`[AddItemLexHandler] Success - response: ${speakOutput}`);
    return ask(speakOutput);
  } catch (error) {
    console.error('[AddItemLexHandler] Error adding item:', error);
    return ask('Désolé, je n\'ai pas pu ajouter cet article à votre liste. Voulez-vous réessayer ?');
  }
}

/**
 * Handler principal pour l'intent AddItem
 * @param {Object} slots - Slots Alexa
 * @param {string} sessionId - ID de session
 * @returns {Promise<Object>} Réponse Alexa
 */
export async function handleAddItem(slots, sessionId) {
  console.log('[AddItemIntentHandler] Processing AddItem intent via Lex');
  
  // Extraire le texte utilisateur depuis les slots Alexa
  const userText = slots?.item?.value || '';
  
  if (!userText) {
    console.log('[AddItemIntentHandler] No user text found in slots');
    return ask('Je n\'ai pas compris quel article vous voulez ajouter. Pouvez-vous répéter ?');
  }

  console.log(`[AddItemIntentHandler] User text for Lex: "${userText}"`);

  try {
    // Configuration Lex
    const botId = process.env.LEX_BOT_ID || 'TH0H3SNPOO';
    const botAliasId = process.env.LEX_BOT_ALIAS_ID || 'TSTALIASID';
    
    const lexClient = new LexClient(botId, botAliasId);
    
    // Appeler Lex pour analyser le texte
    console.log(`[AddItemIntentHandler] Calling Lex to analyze: "${userText}"`);
    const lexResponse = await lexClient.recognizeText(userText, sessionId);
    
    // Extraire les slots et le message de la réponse Lex
    const lexSlots = lexClient.extractSlots(lexResponse);
    const lexMessage = lexClient.extractMessage(lexResponse);
    console.log(`[AddItemIntentHandler] Lex extracted slots:`, lexSlots);
    console.log(`[AddItemIntentHandler] Lex message: "${lexMessage}"`);
    
    return await handleAddItemWithLex(lexSlots, userText, lexMessage);
  } catch (error) {
    console.error('[AddItemIntentHandler] Error calling Lex:', error);
    return ask('Désolé, je n\'ai pas pu traiter votre demande. Voulez-vous réessayer ?');
  }
}