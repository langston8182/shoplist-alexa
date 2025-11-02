import { ShoplistLambdaClient } from '../clients/ShoplistLambdaClient.mjs';
import { ask } from '../utils/ResponseUtils.mjs';

/**
 * Handler pour l'intent GetList
 * Récupère la liste des articles directement via l'API (sans Lex)
 */

/**
 * Handler principal pour l'intent GetList
 * @returns {Promise<Object>} Réponse Alexa avec la liste des articles
 */
export async function handleGetList() {
  console.log('[GetListIntentHandler] Processing GetList intent');
  
  try {
    const functionName = process.env.SHOPLIST_FUNCTION_NAME || 'shoplist-api';
    console.log(`[GetListIntentHandler] Using function: ${functionName}`);
    
    const apiClient = new ShoplistLambdaClient(functionName);
    
    console.log(`[GetListIntentHandler] Fetching list items`);
    const items = await apiClient.getDefaultListItems();
    console.log(`[GetListIntentHandler] API call completed, items:`, items);
    
    if (!items) {
      console.log(`[GetListIntentHandler] No default list found`);
      return ask('Vous n\'avez pas encore de liste de courses. Voulez-vous ajouter un article ?');
    }
    
    if (items.length === 0) {
      console.log(`[GetListIntentHandler] List is empty`);
      return ask('Votre liste de courses est vide. Voulez-vous ajouter un article ?');
    }
    
    console.log(`[GetListIntentHandler] Found ${items.length} items in list`);
    
    let speakOutput = `Votre liste de courses contient ${items.length} article${items.length > 1 ? 's' : ''}: `;
    
    const itemNames = items.map(item => {
      let itemText = item.name;
      
      // Ajouter la quantité si présente
      if (item.quantity && item.quantity > 1) {
        itemText += ` (quantité ${item.quantity})`;
      }
      // Ajouter le poids si présent
      else if (item.weight && item.weight.value) {
        itemText += ` (${item.weight.value} ${item.weight.unit})`;
      }
      
      return itemText;
    });
    
    // Formatage naturel de la liste
    if (items.length === 1) {
      speakOutput += itemNames[0];
    } else if (items.length === 2) {
      speakOutput += `${itemNames[0]} et ${itemNames[1]}`;
    } else {
      const lastItem = itemNames.pop();
      speakOutput += `${itemNames.join(', ')} et ${lastItem}`;
    }
    
    speakOutput += '. Voulez-vous ajouter un article ?';
    
    console.log(`[GetListIntentHandler] Response: ${speakOutput}`);
    return ask(speakOutput);
  } catch (error) {
    console.error('[GetListIntentHandler] Error getting list:', error);
    console.error('[GetListIntentHandler] Error stack:', error.stack);
    console.error('[GetListIntentHandler] Error message:', error.message);
    return ask('Désolé, je n\'ai pas pu récupérer votre liste de courses. Voulez-vous réessayer ?');
  }
}