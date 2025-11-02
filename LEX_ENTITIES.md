# Configuration Lex pour Articles avec Poids et Quantités

## Entités Lex requises

### 1. **Entité `item`** (Nom de l'article)
- Type : Built-in `AMAZON.Food` ou custom slot
- Exemples : "pommes", "lait", "poulet", "pâtes"

### 2. **Entité `quantity`** (Nombre d'articles)  
- Type : Built-in `AMAZON.NUMBER`
- Exemples : "3", "deux", "une", "cinq"

### 3. **Entité `weight`** (Valeur numérique du poids)
- Type : Built-in `AMAZON.NUMBER` 
- Exemples : "300", "1.2", "0.5", "2"

### 4. **Entité `unit`** ou `weightUnit` (Unité de poids)
- Type : Custom slot
- Valeurs possibles :
  - `g`, `grammes`, `gramme`
  - `kg`, `kilo`, `kilos`, `kilogramme`, `kilogrammes`
  - `l`, `litre`, `litres`
  - `ml`, `millilitre`, `millilitres`

## Exemples d'utterances pour l'intent AddItem

### Articles avec **poids** :
- "ajoute {weight} {unit} de {item}"
- "je veux {weight} {unit} de {item}"
- "mets {weight} {unit} de {item}"
- "ajoute {item} {weight} {unit}"

**Exemples concrets** :
- "ajoute 300 grammes de tomates" → weight=300, unit=grammes, item=tomates
- "je veux 1.2 kilo de poulet" → weight=1.2, unit=kilo, item=poulet
- "mets 500 g de farine" → weight=500, unit=g, item=farine

### Articles avec **quantité** :
- "ajoute {quantity} {item}"
- "je veux {quantity} {item}"
- "mets {quantity} {item}"

**Exemples concrets** :
- "ajoute 3 pâtes" → quantity=3, item=pâtes
- "je veux 2 bouteilles" → quantity=2, item=bouteilles
- "mets 5 pommes" → quantity=5, item=pommes

## Mapping API résultant

### Pour les **poids** :
```json
{
  "name": "tomates",
  "weight": {
    "value": 0.3,
    "unit": "kg"
  }
}
```

### Pour les **quantités** :
```json
{
  "name": "pâtes", 
  "quantity": 3
}
```

## Normalisation des unités

La Lambda normalise automatiquement :
- `grammes`, `gramme`, `g` → `g`
- `kilo`, `kilos`, `kilogramme`, `kilogrammes`, `kg` → `kg`
- `litre`, `litres`, `l` → `l`
- `millilitre`, `millilitres`, `ml` → `ml`

## Gestion des cas ambigus

- **"300 tomates"** → Quantité (quantity=300)
- **"300g tomates"** → Poids (weight=300, unit=g)
- **"1.2 poulet"** → Poids en kg (weight=1.2, unit=kg) car décimal
- **"2 poulet"** → Quantité (quantity=2)

## Test avec phrases complexes

- ✅ "Ajoute 300 grammes de tomates cerises"
- ✅ "Je veux 1 kilo et demi de pommes" 
- ✅ "Mets 3 bouteilles de lait"
- ✅ "Ajoute 2 kilos de pommes de terre"