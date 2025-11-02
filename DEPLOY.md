# Déploiement AWS Lambda

## Étapes pour déployer

1. **Builder le projet**
   ```bash
   npm run build
   ```

2. **Créer le package de déploiement**
   ```bash
   cd dist
   zip -r ../shoplist-alexa-skill.zip .
   cd ..
   ```

3. **Uploader dans AWS Lambda**
   - Aller dans la console AWS Lambda
   - Créer une nouvelle fonction ou mettre à jour une existante
   - Uploader le fichier `shoplist-alexa-skill.zip`
   - Configurer le handler : `index.handler`
   - Runtime : Node.js 22.x (avec modules ES6 support natif)

4. **Variables d'environnement**
   - `SHOPLIST_FUNCTION_NAME` : Nom de votre fonction Lambda shoplist-api (par défaut: `shoplist-api`)

5. **Permissions IAM**
   Ajouter cette politique à votre fonction Lambda Alexa :
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": "lambda:InvokeFunction",
         "Resource": "arn:aws:lambda:*:*:function:shoplist-api"
       }
     ]
   }
   ```

6. **Configurer l'Alexa Skill**
   - Dans l'Alexa Developer Console
   - Ajouter l'ARN de votre fonction Lambda comme endpoint
   - Skill ID : 123
   - Intents : AddItem, DeleteItem

## Test

Dites : "Alexa, ajoute des pâtes à ma liste"
Ou : "Alexa, supprime les pâtes de ma liste"

## Debugging

Consultez les logs CloudWatch pour voir tous les détails de l'exécution.