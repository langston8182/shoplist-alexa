import { speak } from '../utils/ResponseUtils.mjs';

/**
 * Handler pour l'intent StopShoplist
 * Termine la conversation de manière propre
 */

/**
 * Handler principal pour l'intent StopShoplist
 * @returns {Object} Réponse Alexa qui ferme la session
 */
export function handleStopShoplist() {
  console.log('[StopShoplistIntentHandler] Processing StopShoplist intent');
  return speak("Votre liste est complète. À bientôt !");
}