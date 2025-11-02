import AWS from 'aws-sdk';

/**
 * Client pour interagir avec AWS Lex Runtime V2
 * Gère la reconnaissance de texte et l'extraction des slots/messages
 */
export class LexClient {
  constructor(botId, botAliasId, localeId = 'fr_FR') {
    this.lexRuntimeV2 = new AWS.LexRuntimeV2({ region: process.env.LEX_REGION || 'us-east-1' });
    this.botId = botId;
    this.botAliasId = botAliasId;
    this.localeId = localeId;
  }

  /**
   * Envoie un texte à Lex pour reconnaissance et analyse
   * @param {string} text - Le texte à analyser
   * @param {string} sessionId - ID de session unique
   * @returns {Promise<Object>} Réponse complète de Lex
   */
  async recognizeText(text, sessionId = 'alexa-session') {
    console.log(`[LexClient] Recognizing text: "${text}" for session: ${sessionId}`);
    
    const params = {
      botId: this.botId,
      botAliasId: this.botAliasId,
      localeId: this.localeId,
      sessionId: sessionId,
      text: text
    };

    console.log(`[LexClient] Lex params:`, JSON.stringify(params, null, 2));

    try {
      const result = await this.lexRuntimeV2.recognizeText(params).promise();
      console.log(`[LexClient] Lex response:`, JSON.stringify(result, null, 2));
      return result;
    } catch (error) {
      console.error('[LexClient] Error recognizing text:', error);
      throw error;
    }
  }

  /**
   * Extrait les slots (entités) de la réponse Lex
   * @param {Object} lexResponse - Réponse complète de Lex
   * @returns {Object} Slots extraits sous forme de clé-valeur
   */
  extractSlots(lexResponse) {
    console.log(`[LexClient] Extracting slots from Lex response`);
    
    if (!lexResponse.sessionState || !lexResponse.sessionState.intent || !lexResponse.sessionState.intent.slots) {
      console.log(`[LexClient] No slots found in response`);
      return {};
    }

    const slots = lexResponse.sessionState.intent.slots;
    console.log(`[LexClient] Found slots:`, JSON.stringify(slots, null, 2));
    
    const extractedSlots = {};
    for (const [slotName, slotData] of Object.entries(slots)) {
      if (slotData && slotData.value) {
        // Prendre interpretedValue en priorité, sinon originalValue
        const value = slotData.value.interpretedValue || slotData.value.originalValue;
        if (value) {
          extractedSlots[slotName] = value;
          
          // Logging détaillé pour debug
          console.log(`[LexClient] Slot ${slotName}: interpreted="${slotData.value.interpretedValue}", original="${slotData.value.originalValue}", final="${value}"`);
        }
      }
    }
    
    console.log(`[LexClient] Extracted slots:`, extractedSlots);
    return extractedSlots;
  }

  /**
   * Extrait le message de réponse de Lex
   * @param {Object} lexResponse - Réponse complète de Lex
   * @returns {string|null} Message de Lex ou null si non trouvé
   */
  extractMessage(lexResponse) {
    console.log(`[LexClient] Extracting message from Lex response`);
    
    if (!lexResponse.messages || lexResponse.messages.length === 0) {
      console.log(`[LexClient] No messages found in Lex response`);
      return null;
    }

    // Prendre le premier message de type PlainText
    const message = lexResponse.messages.find(msg => msg.contentType === 'PlainText');
    
    if (message && message.content) {
      console.log(`[LexClient] Found Lex message: "${message.content}"`);
      return message.content;
    }

    console.log(`[LexClient] No PlainText message found`);
    return null;
  }
}