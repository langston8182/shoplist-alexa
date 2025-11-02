/**
 * Handler principal Alexa pour la gestion de liste de courses
 * Utilise Lex pour l'analyse NLP et l'API Shoplist pour la persistence
 */

import { handleAddItem } from './handlers/AddItemHandler.mjs';
import { handleGetList } from './handlers/GetListHandler.mjs';
import { handleStopShoplist } from './handlers/StopShoplistHandler.mjs';
import { ask } from './utils/ResponseUtils.mjs';



/**
 * Handler principal pour les requêtes Alexa
 * Route les intents vers les handlers appropriés
 */
export const handler = async (event) => {
  console.log("Alexa event:", JSON.stringify(event, null, 2));

  const requestType = event?.request?.type;

  if (requestType === "IntentRequest") {
    const intentName = event.request.intent.name;
    const slots = event.request.intent.slots;
    const sessionId = event.session?.sessionId || event.context?.System?.user?.userId || 'default-session';
    
    console.log(`[Handler] Processing Alexa intent: ${intentName}`);

    // Router vers le handler approprié
    switch (intentName) {
      case "AddItem":
        return await handleAddItem(slots, sessionId);
        
      case "GetList":
        return await handleGetList();
        
      case "StopShoplist":
        return handleStopShoplist();
        
      default:
        console.log(`[Handler] Unknown intent: ${intentName}`);
        return ask("Désolé, je ne connais que les intents AddItem, GetList et StopShoplist. Que voulez-vous faire ?");
    }
  }

  // Message de bienvenue pour les nouvelles sessions
  return ask("Bienvenue dans votre liste de courses ! Voulez-vous ajouter un article ou consulter votre liste ?");
};