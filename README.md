# Shoplist Alexa Skill

Un skill Alexa qui permet de gérer votre liste de courses via des commandes vocales en utilisant l'API Shoplist.

## 🎯 Fonctionnalités

- **Ajouter des articles** : "Alexa, ajoute des pâtes à ma liste"
- **Supprimer des articles** : "Alexa, supprime les pâtes de ma liste"
- **Support des quantités** : "Alexa, ajoute 3 pommes à ma liste"

## 🏗️ Architecture

- **Node.js ES6 Modules (.mjs)** : Langage principal
- **AWS Lambda direct calls** : Appels directs entre Lambdas
- **AWS Lambda** : Hébergement serverless
- **Shoplist Lambda** : Fonction Lambda pour gérer les listes de courses

## 📋 Prérequis

- Node.js 22+ (avec support complet des modules ES6)
- Accès à la fonction Lambda shoplist-api
- Permissions IAM pour les appels Lambda

## 🚀 Installation

```bash
# Installer les dépendances
npm install

# Compiler le TypeScript
npm run build
```

## 🔧 Configuration

### Variables d'environnement

- `SHOPLIST_FUNCTION_NAME` : Nom de la fonction Lambda shoplist-api (par défaut : `shoplist-api`)

## 📦 Déploiement

Zippez le contenu du dossier `dist/` et uploadez-le directement dans AWS Lambda.

## 🎤 Intents supportés

### AddItem
- **Exemple** : "Ajoute des pâtes"
- **Slots** :
  - `itemName` (requis) : Nom de l'article
  - `quantity` (optionnel) : Quantité

### DeleteItem
- **Exemple** : "Supprime les pâtes"
- **Slots** :
  - `itemName` (requis) : Nom de l'article à supprimer

## 🗂️ Structure du projet

```
src/
└── index.mjs                   # Point d'entrée Lambda complet (ES6 modules)
```

## 🔍 Développement

### Scripts disponibles

- `npm run build` : Compiler TypeScript
- `npm run clean` : Nettoyer le dossier dist
- `npm run compile` : Clean + build

## 🛠️ Fonctionnalités

- **Appels directs** à la fonction Lambda shoplist-api
- **Récupération des listes** automatique
- **Ajout d'articles** avec quantité optionnelle
- **Suppression d'articles** par nom (recherche fuzzy)
- **Gestion automatique** de la liste par défaut
- **Logs détaillés** pour le debugging

## 📝 Configuration du Skill Alexa

Dans l'Alexa Developer Console :

1. **Skill ID** : 123
2. **Intents** :
   - AddItem avec slots `itemName` et `quantity`
   - DeleteItem avec slot `itemName`
3. **Endpoint** : ARN de votre fonction Lambda

## 🚨 Gestion d'erreurs

- Erreurs API : Messages d'erreur vocaux appropriés
- Articles non trouvés : Notifications vocales
- Erreurs réseau : Retry automatique et fallback

## 📊 Monitoring

- Logs CloudWatch pour debugging
- Tracing X-Ray activé
- Métriques Lambda intégrées

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature
3. Commiter les changements
4. Pousser vers la branche
5. Ouvrir une Pull Request

## 📄 License

MIT License - voir le fichier LICENSE pour plus de détails.