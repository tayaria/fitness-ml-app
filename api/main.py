from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
import joblib
import numpy as np
import os

app = FastAPI(
    title="Fitness ML API",
    description="API de recommandation Sport & Nutrition basée sur le Machine Learning",
    version="1.0.0"
)

# CORS — autoriser le frontend Vercel
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Remplacer par ton domaine Vercel en production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Chargement des modèles ───────────────────────────────────────────────────
MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")

def load_model(name: str):
    path = os.path.join(MODELS_DIR, f"{name}.joblib")
    if not os.path.exists(path):
        raise FileNotFoundError(f"Modèle '{name}' introuvable à {path}")
    return joblib.load(path)

# Chargement lazy (au premier appel)
_models = {}

def get_model(name: str):
    if name not in _models:
        _models[name] = load_model(name)
    return _models[name]


# ─── Schémas d'entrée ─────────────────────────────────────────────────────────

class UserProfileBase(BaseModel):
    sex: int = Field(..., ge=0, le=1, description="0=Female, 1=Male")
    age: float = Field(..., gt=0, le=120)
    bmi: float = Field(..., gt=0, le=100)
    level: int = Field(..., ge=0, le=3, description="0=Underweight,1=Normal,2=Overweight,3=Obese")
    hypertension: int = Field(..., ge=0, le=1)
    diabetes: int = Field(..., ge=0, le=1)
    fitness_goal: int = Field(..., ge=0, le=1, description="0=Weight Gain, 1=Weight Loss")
    fitness_type: int = Field(..., ge=0, le=1, description="0=Muscular Fitness, 1=Cardio Fitness")


class ProfileWithExercises(UserProfileBase):
    exercises: str = Field(..., description="Nom de l'exercice (ex: Running)")


class ProfileLevel(BaseModel):
    sex: int = Field(..., ge=0, le=1)
    age: float = Field(..., gt=0, le=120)
    bmi: float = Field(..., gt=0, le=100)


# ─── Utilitaire de prédiction ─────────────────────────────────────────────────

def predict(model_name: str, features: list):
    try:
        model = get_model(model_name)
        X = np.array(features).reshape(1, -1)
        prediction = model.predict(X)
        return prediction[0]
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur de prédiction : {str(e)}")


# ─── Endpoints ────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {
        "message": "🏋️ Fitness ML API — opérationnelle",
        "endpoints": [
            "/predict/calories",
            "/predict/exercises",
            "/predict/equipment",
            "/predict/diet",
            "/predict/recommendation",
            "/predict/level",
        ]
    }


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/predict/calories")
def predict_calories(profile: ProfileWithExercises):
    """Objectif 1 — Estimer les calories brûlées"""
    # Encoder l'exercice (à adapter selon ton LabelEncoder sauvegardé)
    exercise_encoder = get_model("encoder_exercises")
    try:
        exercise_encoded = exercise_encoder.transform([profile.exercises])[0]
    except Exception:
        exercise_encoded = -1  # classe inconnue

    features = [
        profile.sex, profile.age, profile.bmi, profile.level,
        profile.hypertension, profile.diabetes,
        profile.fitness_goal, profile.fitness_type, exercise_encoded
    ]
    result = predict("model_obj1_calories", features)
    return {"calories_burned": float(round(result, 2))}


@app.post("/predict/exercises")
def predict_exercises(profile: UserProfileBase):
    """Objectif 2 — Recommander des exercices adaptés"""
    features = [
        profile.sex, profile.age, profile.bmi, profile.level,
        profile.hypertension, profile.diabetes,
        profile.fitness_goal, profile.fitness_type
    ]
    result = predict("model_obj2_exercises", features)
    label_encoder = get_model("encoder_exercises")
    label = label_encoder.inverse_transform([int(result)])[0]
    return {"recommended_exercise": label}


@app.post("/predict/equipment")
def predict_equipment(profile: UserProfileBase):
    """Objectif 3 — Recommander les équipements adaptés"""
    features = [
        profile.sex, profile.age, profile.bmi, profile.level,
        profile.hypertension, profile.diabetes,
        profile.fitness_goal, profile.fitness_type
    ]
    result = predict("model_obj3_equipment", features)
    label_encoder = get_model("encoder_equipment")
    label = label_encoder.inverse_transform([int(result)])[0]
    return {"recommended_equipment": label}


@app.post("/predict/diet")
def predict_diet(profile: ProfileWithExercises):
    """Objectif 4 — Recommander un régime alimentaire"""
    exercise_encoder = get_model("encoder_exercises")
    try:
        exercise_encoded = exercise_encoder.transform([profile.exercises])[0]
    except Exception:
        exercise_encoded = -1

    features = [
        profile.sex, profile.age, profile.bmi, profile.level,
        profile.hypertension, profile.diabetes,
        profile.fitness_goal, profile.fitness_type, exercise_encoded
    ]
    result = predict("model_obj4_diet", features)
    label_encoder = get_model("encoder_diet")
    label = label_encoder.inverse_transform([int(result)])[0]
    return {"recommended_diet": label}


@app.post("/predict/recommendation")
def predict_recommendation(profile: ProfileWithExercises):
    """Objectif 5 — Recommandation complète personnalisée"""
    exercise_encoder = get_model("encoder_exercises")
    try:
        exercise_encoded = exercise_encoder.transform([profile.exercises])[0]
    except Exception:
        exercise_encoded = -1

    features = [
        profile.sex, profile.age, profile.bmi, profile.level,
        profile.hypertension, profile.diabetes,
        profile.fitness_goal, profile.fitness_type, exercise_encoded
    ]
    result = predict("model_obj5_recommendation", features)
    label_encoder = get_model("encoder_recommendation")
    label = label_encoder.inverse_transform([int(result)])[0]
    return {"recommendation": label}


@app.post("/predict/level")
def predict_level(profile: ProfileLevel):
    """Objectif 6 — Prédire le niveau physique (Underweight/Normal/Overweight/Obese)"""
    features = [profile.sex, profile.age, profile.bmi]
    result = predict("model_obj6_level", features)
    levels = {0: "Underweight", 1: "Normal", 2: "Overweight", 3: "Obese"}
    return {"level": int(result), "level_label": levels.get(int(result), "Unknown")}


@app.post("/predict/full")
def predict_full(profile: UserProfileBase):
    """Prédiction complète — level + exercices + équipement + diet (sans exercice requis)"""
    base_features = [
        profile.sex, profile.age, profile.bmi, profile.level,
        profile.hypertension, profile.diabetes,
        profile.fitness_goal, profile.fitness_type
    ]

    results = {}

    # Level
    level_result = predict("model_obj6_level", [profile.sex, profile.age, profile.bmi])
    levels = {0: "Underweight", 1: "Normal", 2: "Overweight", 3: "Obese"}
    results["level"] = levels.get(int(level_result), "Unknown")

    # Exercices
    ex_result = predict("model_obj2_exercises", base_features)
    ex_encoder = get_model("encoder_exercises")
    results["exercise"] = ex_encoder.inverse_transform([int(ex_result)])[0]

    # Équipements
    eq_result = predict("model_obj3_equipment", base_features)
    eq_encoder = get_model("encoder_equipment")
    results["equipment"] = eq_encoder.inverse_transform([int(eq_result)])[0]

    # Calories (avec l'exercice prédit)
    features_cal = base_features + [int(ex_result)]
    cal_result = predict("model_obj1_calories", features_cal)
    results["calories_burned"] = float(round(cal_result, 2))

    # Diet
    features_diet = base_features + [int(ex_result)]
    diet_result = predict("model_obj4_diet", features_diet)
    diet_encoder = get_model("encoder_diet")
    results["diet"] = diet_encoder.inverse_transform([int(diet_result)])[0]

    # Recommandation
    rec_result = predict("model_obj5_recommendation", features_diet)
    rec_encoder = get_model("encoder_recommendation")
    results["recommendation"] = rec_encoder.inverse_transform([int(rec_result)])[0]

    return results
