<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

## Alexa Skills Kit Lambda Project

This project is an Alexa Skills Kit Lambda function that interacts with the shoplist-api to manage shopping lists via voice commands.

### Project Structure
- Node.js/TypeScript Lambda function
- Alexa SDK for handling voice intents
- API client for shoplist-api integration
- AWS Lambda deployment configuration

### Intents Supported
- AddItem: Add items to shopping list
- DeleteItem: Remove items from shopping list

### Development Guidelines
- Use ask-sdk-core for Alexa SDK
- Implement proper error handling for API calls
- Follow AWS Lambda best practices
- Use TypeScript for type safety