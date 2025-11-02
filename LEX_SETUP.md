# Configuration AWS Lex - 2 Intents Alexa uniquement

## Architecture Simplifiée

**Alexa** (2 intents) → **Lambda** → **Lex** (analyse NLP) → **Traitement**

## Variables d'environnement à configurer dans AWS Lambda

```bash
LEX_BOT_ID=TH0H3SNPOO
LEX_BOT_ALIAS_ID=TSTALIASID
AWS_REGION=us-east-1
SHOPLIST_FUNCTION_NAME=shoplist-api
```

## Permissions IAM nécessaires

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "lex:RecognizeText"
            ],
            "Resource": [
                "arn:aws:lex:*:*:bot/TH0H3SNPOO",
                "arn:aws:lex:*:*:bot-alias/TH0H3SNPOO/*"
            ]
        },
        {
            "Effect": "Allow",
            "Action": [
                "lambda:InvokeFunction"
            ],
            "Resource": [
                "arn:aws:lambda:*:*:function:shoplist-api"
            ]
        }
    ]
}
```

## Configuration Alexa Skill - 2 Intents seulement

### 1. Intent AddItem
```json
{
  "name": "AddItem",
  "slots": [
    {
      "name": "item",
      "type": "AMAZON.SearchQuery"
    }
  ],
  "samples": [
    "ajoute {item}",
    "je veux ajouter {item}",
    "mets {item} dans ma liste",
    "ajoute {item} à ma liste"
  ]
}
```

### 2. Intent DeleteItem
```json
{
  "name": "DeleteItem", 
  "slots": [
    {
      "name": "item",
      "type": "AMAZON.SearchQuery"
    }
  ],
  "samples": [
    "supprime {item}",
    "enlève {item}",
    "retire {item} de ma liste",
    "supprime {item} de ma liste"
  ]
}
```

## Fonctionnement

1. **Alexa** capture l'intent (AddItem ou DeleteItem) + le texte dans le slot `item`
2. La **Lambda** identifie l'intent Alexa
3. La **Lambda** envoie le texte du slot à **Lex** pour analyse NLP
4. **Lex** extrait les entités (nom d'article, quantité, etc.)
5. La **Lambda** traite l'action avec les données Lex

## Configuration Bot Lex requise

Votre bot Lex peut avoir n'importe quels intents car on utilise seulement la capacité d'**extraction d'entités** de Lex, pas la détection d'intent.

Exemple d'entités Lex utiles :
- **item** : Nom de l'article
- **quantity** : Quantité (3, 2 kilos, une bouteille, etc.)
- **unit** : Unité (kilos, litres, pièces, etc.)

## Avantages

1. **Architecture simple** : Seulement 2 intents Alexa
2. **NLP puissant** : Lex analyse le contenu des slots
3. **Pas de fallback complexe** : Si Lex échoue, on utilise le texte brut
4. **Maintenance facile** : Logique claire et directe

## Exemples supportés

**AddItem** :
- "Alexa, demande à ma liste d'ajouter 3 pommes"
- "Alexa, demande à ma liste d'ajouter du lait bio"
- "Alexa, demande à ma liste de mettre 2 kilos de bananes"

**DeleteItem** :
- "Alexa, demande à ma liste de supprimer le pain"
- "Alexa, demande à ma liste d'enlever les oranges"
- "Alexa, demande à ma liste de retirer le lait"