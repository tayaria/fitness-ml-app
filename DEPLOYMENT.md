# 🚀 Guide de Déploiement — Fitness ML App

## Architecture

```
Notebook (entraînement) → models/*.joblib
                                ↓
                    API FastAPI (Railway/Render)
                                ↓
                    Frontend Next.js (Vercel)
```

> ⚠️ **Pourquoi pas tout sur Vercel ?**
> Vercel supporte uniquement Python via des fonctions serverless légères.
> Les modèles sklearn/xgboost + joblib sont trop lourds pour les contraintes
> Vercel (250MB max, timeout 10s). Le backend va sur **Railway** (gratuit, simple).

---

## Étape 1 — Sauvegarder les modèles (dans ton notebook)

Exécute `save_models.py` à la fin de ton notebook après l'entraînement.
Adapte les noms de variables selon ce que tu as dans ton notebook :

```python
import joblib, os
os.makedirs("models", exist_ok=True)

# Meilleur modèle pour chaque objectif (adapte les noms)
joblib.dump(best_lr1,  "models/model_obj1_calories.joblib")
joblib.dump(best_rf2,  "models/model_obj2_exercises.joblib")
joblib.dump(best_rf3,  "models/model_obj3_equipment.joblib")
joblib.dump(best_rf4,  "models/model_obj4_diet.joblib")
joblib.dump(best_rf5,  "models/model_obj5_recommendation.joblib")
joblib.dump(best_rf6,  "models/model_obj6_level.joblib")

# LabelEncoders des cibles
joblib.dump(le_exercises,      "models/encoder_exercises.joblib")
joblib.dump(le_equipment,      "models/encoder_equipment.joblib")
joblib.dump(le_diet,           "models/encoder_diet.joblib")
joblib.dump(le_recommendation, "models/encoder_recommendation.joblib")
```

---

## Étape 2 — Déployer l'API sur Railway

### 2.1 — Prépare le repo Git

```
fitness-ml-app/
└── api/
    ├── main.py
    ├── requirements.txt
    ├── Procfile
    └── models/          ← les .joblib générés à l'étape 1
```

### 2.2 — Crée un compte Railway
1. Va sur https://railway.app
2. Connecte ton compte GitHub
3. Clique **"New Project" → "Deploy from GitHub repo"**
4. Sélectionne ton repo

### 2.3 — Configure Railway
- **Root directory** : `api`
- **Start command** : `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Railway détecte automatiquement Python et installe `requirements.txt`

### 2.4 — Génère un domaine public
Dans ton projet Railway : **Settings → Networking → Generate Domain**
→ Tu obtiens une URL type `https://fitness-api-xxxx.railway.app`

### 2.5 — Teste l'API
```bash
curl https://fitness-api-xxxx.railway.app/health
# → {"status": "ok"}

curl -X POST https://fitness-api-xxxx.railway.app/predict/level \
  -H "Content-Type: application/json" \
  -d '{"sex": 1, "age": 25, "bmi": 22.5}'
```

---

## Étape 3 — Déployer le Frontend sur Vercel

### 3.1 — Prépare le repo

```
fitness-ml-app/
└── frontend/
    ├── src/
    │   └── page.js
    ├── package.json
    ├── next.config.js
    └── .env.local      ← mettre l'URL Railway ici
```

Mets à jour `.env.local` :
```
NEXT_PUBLIC_API_URL=https://fitness-api-xxxx.railway.app
```

### 3.2 — Déploie sur Vercel
1. Va sur https://vercel.com
2. Connecte GitHub → **"New Project"**
3. Sélectionne ton repo
4. **Root directory** : `frontend`
5. **Framework** : Next.js (auto-détecté)

### 3.3 — Configure la variable d'environnement
Dans Vercel : **Settings → Environment Variables**
```
NEXT_PUBLIC_API_URL = https://fitness-api-xxxx.railway.app
```

### 3.4 — Redéploie
Après avoir ajouté la variable : **Deployments → Redeploy**

---

## Structure finale des fichiers

```
fitness-ml-app/
├── api/
│   ├── main.py              ← FastAPI (tous les endpoints ML)
│   ├── requirements.txt
│   ├── Procfile
│   ├── save_models.py       ← Script à copier dans ton notebook
│   └── models/
│       ├── model_obj1_calories.joblib
│       ├── model_obj2_exercises.joblib
│       ├── model_obj3_equipment.joblib
│       ├── model_obj4_diet.joblib
│       ├── model_obj5_recommendation.joblib
│       ├── model_obj6_level.joblib
│       ├── encoder_exercises.joblib
│       ├── encoder_equipment.joblib
│       ├── encoder_diet.joblib
│       └── encoder_recommendation.joblib
└── frontend/
    ├── src/
    │   └── page.js          ← Interface utilisateur Next.js
    ├── package.json
    ├── next.config.js
    └── .env.local
```

---

## Endpoints de l'API

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/` | Info API |
| GET | `/health` | Healthcheck |
| POST | `/predict/calories` | Estimer calories brûlées (Obj 1) |
| POST | `/predict/exercises` | Recommander exercices (Obj 2) |
| POST | `/predict/equipment` | Recommander équipements (Obj 3) |
| POST | `/predict/diet` | Régime alimentaire (Obj 4) |
| POST | `/predict/recommendation` | Recommandation complète (Obj 5) |
| POST | `/predict/level` | Prédire niveau physique (Obj 6) |
| POST | `/predict/full` | Toutes les prédictions en une requête |

---

## Dépannage courant

| Problème | Solution |
|----------|----------|
| `FileNotFoundError: model_obj1...` | Les fichiers .joblib ne sont pas dans `api/models/` |
| `503` sur Railway | Vérifie les logs Railway → variable $PORT correcte |
| CORS error sur Vercel | Mettre l'URL Vercel dans `allow_origins` dans `main.py` |
| Modèle trop lent | Railway Free a 512MB RAM — réduire `n_estimators` si nécessaire |
| `.joblib` trop gros pour Git | Utiliser Git LFS ou stocker sur un bucket S3/R2 |
