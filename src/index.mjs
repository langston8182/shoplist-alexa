import AWS from 'aws-sdk';

class ShoplistLambdaClient {
  constructor(functionName, defaultListId = '') {
    this.lambda = new AWS.Lambda({ region: process.env.AWS_REGION || 'us-east-1' });
    this.functionName = functionName;
    this.defaultListId = defaultListId;
  }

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

  async findAndDeleteItem(itemName) {
    console.log(`[ShoplistLambdaClient] Finding and deleting item: ${itemName}`);
    try {
      const defaultList = await this.getDefaultList();
      if (!defaultList) {
        console.log(`[ShoplistLambdaClient] No default list found for deletion`);
        return false;
      }

      console.log(`[ShoplistLambdaClient] Getting items from list: ${defaultList.name}`);
      const listWithItems = await this.invokeLambda(`/lists/${defaultList._id}`, 'GET');

      if (!listWithItems.items || listWithItems.items.length === 0) {
        console.log(`[ShoplistLambdaClient] List is empty, nothing to delete`);
        return false;
      }

      console.log(`[ShoplistLambdaClient] Searching for item "${itemName}" in ${listWithItems.items.length} items`);
      const itemToDelete = listWithItems.items.find(item => 
        item.name.toLowerCase().includes(itemName.toLowerCase())
      );

      if (!itemToDelete || !itemToDelete._id) {
        console.log(`[ShoplistLambdaClient] Item "${itemName}" not found in list`);
        return false;
      }

      console.log(`[ShoplistLambdaClient] Found matching item: ${itemToDelete.name} (${itemToDelete._id})`);
      
      await this.invokeLambda(`/lists/${defaultList._id}/items/${itemToDelete._id}`, 'DELETE');
      console.log(`[ShoplistLambdaClient] Successfully deleted item ${itemToDelete._id}`);
      return true;
    } catch (error) {
      console.error('[ShoplistLambdaClient] Error finding and deleting item:', error);
      return false;
    }
  }
}

export const handler = async (event) => {
  console.log("Alexa event:", JSON.stringify(event, null, 2));

  const requestType = event?.request?.type;

  if (requestType === "IntentRequest") {
    const intentName = event.request.intent.name;
    const slots = event.request.intent.slots;

    if (intentName === "AddItem") {
      console.log('[AddItemIntentHandler] Processing AddItem intent');
      console.log('[AddItemIntentHandler] Received slots:', JSON.stringify(slots, null, 2));
      
      if (!slots || !slots.item || !slots.item.value) {
        console.log('[AddItemIntentHandler] No itemName slot found');
        return ask('Je n\'ai pas compris quel article vous voulez ajouter. Pouvez-vous répéter ?');
      }

      const itemName = slots.item.value;
      const quantity = slots.quantity?.value ? parseInt(slots.quantity.value, 10) : undefined;

      console.log(`[AddItemIntentHandler] Parsed - itemName: "${itemName}", quantity: ${quantity}`);

      try {
        const functionName = process.env.SHOPLIST_FUNCTION_NAME || 'shoplist-api';
        console.log(`[AddItemIntentHandler] Using function: ${functionName}`);
        
        const apiClient = new ShoplistLambdaClient(functionName);
        
        const item = {
          name: itemName,
          quantity: quantity || undefined,
        };

        console.log(`[AddItemIntentHandler] Adding item:`, item);
        await apiClient.addItemToDefaultList(item);
        
        let speakOutput = `J'ai ajouté ${itemName}`;
        if (quantity) {
          speakOutput += ` avec une quantité de ${quantity}`;
        }
        speakOutput += ' à votre liste de courses. Voulez-vous ajouter ou supprimer un autre article ?';

        console.log(`[AddItemIntentHandler] Success - response: ${speakOutput}`);
        return ask(speakOutput);
      } catch (error) {
        console.error('[AddItemIntentHandler] Error adding item:', error);
        return ask('Désolé, je n\'ai pas pu ajouter cet article à votre liste. Voulez-vous réessayer ?');
      }
    }

    if (intentName === "DeleteItem") {
      console.log('[DeleteItemIntentHandler] Processing DeleteItem intent');
      console.log('[DeleteItemIntentHandler] Received slots:', JSON.stringify(slots, null, 2));
      
      if (!slots || !slots.item || !slots.item.value) {
        console.log('[DeleteItemIntentHandler] No itemName slot found');
        return ask('Je n\'ai pas compris quel article vous voulez supprimer. Pouvez-vous répéter ?');
      }

      const itemName = slots.item.value;
      console.log(`[DeleteItemIntentHandler] Parsed itemName: "${itemName}"`);

      try {
        const functionName = process.env.SHOPLIST_FUNCTION_NAME || 'shoplist-api';
        console.log(`[DeleteItemIntentHandler] Using function: ${functionName}`);
        
        const apiClient = new ShoplistLambdaClient(functionName);
        
        console.log(`[DeleteItemIntentHandler] Attempting to delete item: ${itemName}`);
        const success = await apiClient.findAndDeleteItem(itemName);
        
        let speakOutput;
        if (success) {
          speakOutput = `J'ai supprimé ${itemName} de votre liste de courses. Voulez-vous ajouter ou supprimer un autre article ?`;
          console.log(`[DeleteItemIntentHandler] Successfully deleted: ${itemName}`);
        } else {
          speakOutput = `Je n'ai pas trouvé ${itemName} dans votre liste de courses. Voulez-vous ajouter ou supprimer un autre article ?`;
          console.log(`[DeleteItemIntentHandler] Item not found: ${itemName}`);
        }

        console.log(`[DeleteItemIntentHandler] Response: ${speakOutput}`);
        return ask(speakOutput);
      } catch (error) {
        console.error('[DeleteItemIntentHandler] Error deleting item:', error);
        return ask('Désolé, je n\'ai pas pu supprimer cet article de votre liste. Voulez-vous réessayer ?');
      }
    }

    if (intentName === "GetList") {
      console.log('[GetListIntentHandler] Processing GetList intent');
      
      try {
        const functionName = process.env.SHOPLIST_FUNCTION_NAME || 'shoplist-api';
        console.log(`[GetListIntentHandler] Using function: ${functionName}`);
        
        const apiClient = new ShoplistLambdaClient(functionName);
        
        console.log(`[GetListIntentHandler] Fetching list items`);
        const items = await apiClient.getDefaultListItems();
        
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
          if (item.quantity && item.quantity > 1) {
            itemText += ` (quantité ${item.quantity})`;
          }
          return itemText;
        });
        
        if (items.length === 1) {
          speakOutput += itemNames[0];
        } else if (items.length === 2) {
          speakOutput += `${itemNames[0]} et ${itemNames[1]}`;
        } else {
          const lastItem = itemNames.pop();
          speakOutput += `${itemNames.join(', ')} et ${lastItem}`;
        }
        
        speakOutput += '. Voulez-vous ajouter ou supprimer un article ?';
        
        console.log(`[GetListIntentHandler] Response: ${speakOutput}`);
        return ask(speakOutput);
      } catch (error) {
        console.error('[GetListIntentHandler] Error getting list:', error);
        return ask('Désolé, je n\'ai pas pu récupérer votre liste de courses. Voulez-vous réessayer ?');
      }
    }

    if (intentName === "StopShoplist") {
      console.log('[StopShoplistIntentHandler] Processing StopShoplist intent');
      return speak("Votre liste est à jour. Au revoir !");
    }

    return ask("Désolé, je ne sais pas comment vous aider avec ça. Voulez-vous ajouter ou supprimer un article ?");
  }

  return ask("Bienvenue dans votre liste de courses ! Voulez-vous ajouter ou supprimer un article ?");
};

function speak(text) {
  return {
    version: "1.0",
    response: {
      outputSpeech: { type: "PlainText", text },
      shouldEndSession: true
    }
  };
}

function ask(text) {
  return {
    version: "1.0",
    response: {
      outputSpeech: { type: "PlainText", text },
      reprompt: { outputSpeech: { type: "PlainText", text: "Voulez-vous ajouter ou supprimer un article ?" } },
      shouldEndSession: false
    }
  };
}