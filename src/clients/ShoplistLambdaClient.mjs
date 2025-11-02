import AWS from 'aws-sdk';

/**
 * Client pour interagir avec l'API Shoplist via invocation Lambda
 * Gère toutes les opérations CRUD sur les listes et articles
 */
export class ShoplistLambdaClient {
  constructor(functionName, defaultListId = '') {
    this.lambda = new AWS.Lambda({ region: process.env.AWS_REGION || 'us-east-1' });
    this.functionName = functionName;
    this.defaultListId = defaultListId;
  }

  /**
   * Invoque la Lambda shoplist-api avec un événement HTTP
   * @param {string} path - Chemin de l'API (ex: /lists/123/items)
   * @param {string} method - Méthode HTTP (GET, POST, DELETE)
   * @param {Object} body - Corps de la requête (optionnel)
   * @returns {Promise<Object>} Réponse de l'API
   */
  async invokeLambda(path, method, body) {
    console.log(`[ShoplistLambdaClient] Invoking Lambda: ${method} ${path}`);
    
    const event = {
      requestContext: {
        http: {
          method: method,
          path: path
        }
      },
      rawPath: path,
      pathParameters: this.extractPathParameters(path),
      body: body ? JSON.stringify(body) : undefined,
      queryStringParameters: null
    };

    const params = {
      FunctionName: this.functionName,
      Payload: JSON.stringify(event)
    };

    console.log(`[ShoplistLambdaClient] Lambda event:`, JSON.stringify(event, null, 2));
    console.log(`[ShoplistLambdaClient] Invoking function: ${this.functionName}`);

    try {
      const result = await this.lambda.invoke(params).promise();
      
      console.log(`[ShoplistLambdaClient] Lambda invocation result:`, {
        StatusCode: result.StatusCode,
        LogResult: result.LogResult,
        FunctionError: result.FunctionError
      });

      if (result.StatusCode !== 200) {
        console.error(`[ShoplistLambdaClient] Lambda invocation failed with status: ${result.StatusCode}`);
        throw new Error(`Lambda invocation failed with status: ${result.StatusCode}`);
      }

      if (result.Payload) {
        const rawPayload = result.Payload.toString();
        console.log(`[ShoplistLambdaClient] Raw payload:`, rawPayload);
        
        const response = JSON.parse(rawPayload);
        console.log(`[ShoplistLambdaClient] Parsed response:`, response);
        
        if (response.statusCode !== 200 && response.statusCode !== 201) {
          console.error(`[ShoplistLambdaClient] API error - Status: ${response.statusCode}, Body:`, response.body);
          throw new Error(`API error: ${response.body || 'Unknown error'}`);
        }
        
        const parsedBody = JSON.parse(response.body);
        console.log(`[ShoplistLambdaClient] Successfully parsed response body:`, parsedBody);
        return parsedBody;
      }
      
      console.error(`[ShoplistLambdaClient] No payload returned from Lambda`);
      throw new Error('No payload returned from Lambda');
    } catch (error) {
      console.error(`[ShoplistLambdaClient] Error invoking Lambda:`, error);
      throw error;
    }
  }

  /**
   * Extrait les paramètres de chemin pour l'API
   * @param {string} path - Chemin complet
   * @returns {Object|null} Paramètres extraits
   */
  extractPathParameters(path) {
    console.log(`[ShoplistLambdaClient] Extracting path parameters from: ${path}`);
    
    const segments = path.split('/').filter(Boolean);
    const params = {};
    
    if (segments.length >= 2 && segments[0] === 'lists') {
      params.listId = segments[1];
      
      if (segments.length >= 4 && segments[2] === 'items') {
        params.itemId = segments[3];
      }
    }
    
    const result = Object.keys(params).length > 0 ? params : null;
    console.log(`[ShoplistLambdaClient] Extracted parameters:`, result);
    return result;
  }

  /**
   * Récupère toutes les listes
   * @returns {Promise<Array>} Liste des listes de courses
   */
  async getLists() {
    console.log(`[ShoplistLambdaClient] Getting all lists`);
    try {
      const result = await this.invokeLambda('/lists', 'GET');
      console.log(`[ShoplistLambdaClient] Retrieved ${result.length} lists`);
      return result;
    } catch (error) {
      console.error('[ShoplistLambdaClient] Error fetching lists:', error);
      throw new Error('Unable to fetch shopping lists');
    }
  }

  /**
   * Récupère la liste par défaut (première liste disponible ou celle spécifiée)
   * @returns {Promise<Object|null>} Liste par défaut ou null
   */
  async getDefaultList() {
    console.log(`[ShoplistLambdaClient] Getting default list (defaultListId: ${this.defaultListId})`);
    try {
      const lists = await this.getLists();
      
      if (this.defaultListId) {
        console.log(`[ShoplistLambdaClient] Looking for specific list with ID: ${this.defaultListId}`);
        const defaultList = lists.find(list => list._id === this.defaultListId);
        if (defaultList) {
          console.log(`[ShoplistLambdaClient] Found default list: ${defaultList.name}`);
          return defaultList;
        }
        console.log(`[ShoplistLambdaClient] Default list with ID ${this.defaultListId} not found`);
      }
      
      const firstList = lists.length > 0 ? lists[0] : null;
      if (firstList) {
        console.log(`[ShoplistLambdaClient] Using first list as default: ${firstList.name}`);
      } else {
        console.log(`[ShoplistLambdaClient] No lists available`);
      }
      return firstList;
    } catch (error) {
      console.error('[ShoplistLambdaClient] Error getting default list:', error);
      return null;
    }
  }

  /**
   * Crée une nouvelle liste de courses
   * @param {string} name - Nom de la liste
   * @returns {Promise<Object>} Liste créée
   */
  async createList(name) {
    console.log(`[ShoplistLambdaClient] Creating new list: ${name}`);
    try {
      const result = await this.invokeLambda('/lists', 'POST', { name });
      console.log(`[ShoplistLambdaClient] Successfully created list with ID: ${result._id}`);
      return result;
    } catch (error) {
      console.error('[ShoplistLambdaClient] Error creating list:', error);
      throw new Error('Unable to create shopping list');
    }
  }

  /**
   * Ajoute un article à une liste spécifique
   * @param {string} listId - ID de la liste
   * @param {Object} item - Article à ajouter
   * @returns {Promise<Object>} Article ajouté
   */
  async addItemToList(listId, item) {
    console.log(`[ShoplistLambdaClient] Adding item to list ${listId}:`, item);
    try {
      const result = await this.invokeLambda(`/lists/${listId}/items`, 'POST', item);
      console.log(`[ShoplistLambdaClient] Successfully added item with ID: ${result._id}`);
      return result;
    } catch (error) {
      console.error('[ShoplistLambdaClient] Error adding item to list:', error);
      throw new Error('Unable to add item to shopping list');
    }
  }

  /**
   * Ajoute un article à la liste par défaut (crée une liste si nécessaire)
   * @param {Object} item - Article à ajouter
   * @returns {Promise<Object>} Article ajouté
   */
  async addItemToDefaultList(item) {
    console.log(`[ShoplistLambdaClient] Adding item to default list:`, item);
    const defaultList = await this.getDefaultList();
    
    if (!defaultList) {
      console.log(`[ShoplistLambdaClient] No default list found, creating new one`);
      const newList = await this.createList('Ma liste de courses');
      return this.addItemToList(newList._id, item);
    }
    
    console.log(`[ShoplistLambdaClient] Using existing list: ${defaultList.name} (${defaultList._id})`);
    return this.addItemToList(defaultList._id, item);
  }

  /**
   * Récupère les articles de la liste par défaut
   * @returns {Promise<Array|null>} Articles de la liste ou null si pas de liste
   */
  async getDefaultListItems() {
    console.log(`[ShoplistLambdaClient] Getting items from default list`);
    try {
      const defaultList = await this.getDefaultList();
      if (!defaultList) {
        console.log(`[ShoplistLambdaClient] No default list found`);
        return null;
      }

      console.log(`[ShoplistLambdaClient] Getting items from list: ${defaultList.name} (${defaultList._id})`);
      const listWithItems = await this.invokeLambda(`/lists/${defaultList._id}`, 'GET');

      if (!listWithItems.items) {
        console.log(`[ShoplistLambdaClient] List has no items property`);
        return [];
      }

      console.log(`[ShoplistLambdaClient] Retrieved ${listWithItems.items.length} items from list`);
      return listWithItems.items;
    } catch (error) {
      console.error('[ShoplistLambdaClient] Error getting list items:', error);
      throw new Error('Unable to fetch shopping list items');
    }
  }
}