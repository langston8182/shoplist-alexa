# Shoplist Alexa Skill - Architecture Modulaire

Cette architecture modulaire permet une meilleure maintenabilité et lisibilité du code.

## 📁 Structure du projet

```
src/
├── index.mjs                    # Handler principal Alexa (point d'entrée)
├── clients/                     # Clients pour services externes
│   ├── LexClient.mjs           # Client AWS Lex pour NLP
│   └── ShoplistLambdaClient.mjs # Client API Shoplist
├── handlers/                    # Handlers spécialisés par intent
│   ├── AddItemHandler.mjs      # Gestion de l'ajout d'articles
│   └── StopShoplistHandler.mjs # Gestion de fin de conversation
└── utils/                       # Utilitaires communs
    └── ResponseUtils.mjs        # Création des réponses Alexa
```

## 🔧 Modules

### **index.mjs** - Handler Principal
- Point d'entrée pour AWS Lambda
- Route les intents vers les handlers appropriés
- Gère les messages de bienvenue et d'erreur

### **clients/LexClient.mjs** - Client AWS Lex
- `recognizeText()` : Analyse du texte via Lex
- `extractSlots()` : Extraction des entités/slots
- `extractMessage()` : Récupération des messages Lex

### **clients/ShoplistLambdaClient.mjs** - Client API Shoplist
- `addItemToDefaultList()` : Ajout d'articles à la liste
- `getLists()` : Récupération des listes
- `getDefaultList()` : Sélection de la liste par défaut
- `invokeLambda()` : Invocation de l'API via Lambda

### **handlers/AddItemHandler.mjs** - Handler AddItem
- `handleAddItem()` : Point d'entrée pour l'intent AddItem
- `handleAddItemWithLex()` : Traitement avec analyse Lex
- Support des poids (kg, g, l, ml) et quantités
- Utilisation des messages personnalisés de Lex

### **handlers/StopShoplistHandler.mjs** - Handler StopShoplist
- `handleStopShoplist()` : Termine la conversation proprement

### **utils/ResponseUtils.mjs** - Utilitaires de Réponse
- `ask()` : Réponse qui garde la session ouverte
- `speak()` : Réponse qui ferme la session

## 🚀 Build et Déploiement

```bash
# Build du projet (copie src/ vers dist/)
npm run build

# Nettoyage
npm run clean

# Build complet
npm run prepare
```

## 💡 Avantages de cette architecture

1. **Séparation des responsabilités** : Chaque module a un rôle spécifique
2. **Maintenabilité** : Modifications isolées dans chaque module
3. **Réutilisabilité** : Clients et utilitaires réutilisables
4. **Testabilité** : Chaque module peut être testé indépendamment
5. **Lisibilité** : Code plus facile à comprendre et naviguer

## 🔄 Flux d'exécution

```
Alexa Request
    ↓
index.mjs (routing)
    ↓
AddItemHandler.mjs
    ↓
LexClient.mjs (NLP)
    ↓
ShoplistLambdaClient.mjs (API)
    ↓
ResponseUtils.mjs (response)
    ↓
Alexa Response
```

## 📝 Variables d'environnement

```bash
LEX_BOT_ID=TH0H3SNPOO
LEX_BOT_ALIAS_ID=TSTALIASID
LEX_REGION=us-east-1
AWS_REGION=us-east-1
SHOPLIST_FUNCTION_NAME=shoplist-api
```