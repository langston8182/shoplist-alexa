/**
 * Utilitaires pour créer les réponses Alexa
 * Gère les formats de réponse standardisés pour Alexa Skills Kit
 */

/**
 * Crée une réponse Alexa qui ferme la session
 * @param {string} text - Texte à dire à l'utilisateur
 * @returns {Object} Réponse Alexa formatée avec shouldEndSession: true
 */
export function speak(text) {
  return {
    version: "1.0",
    response: {
      outputSpeech: { type: "PlainText", text },
      shouldEndSession: true
    }
  };
}

/**
 * Crée une réponse Alexa qui garde la session ouverte
 * @param {string} text - Texte à dire à l'utilisateur
 * @param {string} reprompt - Texte de relance si l'utilisateur ne répond pas
 * @returns {Object} Réponse Alexa formatée avec shouldEndSession: false
 */
export function ask(text, reprompt = "Voulez-vous ajouter un article ou consulter votre liste ?") {
  return {
    version: "1.0",
    response: {
      outputSpeech: { type: "PlainText", text },
      reprompt: { outputSpeech: { type: "PlainText", text: reprompt } },
      shouldEndSession: false
    }
  };
}