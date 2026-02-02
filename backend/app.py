from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import numpy as np
import joblib
import os
import shap
from typing import List, Optional
from datetime import datetime
import io

# Setup Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ARTIFACTS_DIR = os.path.join(BASE_DIR, "artifacts")

app = FastAPI(title="Netflix Churn Prediction API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all for dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Artifacts
artifacts = {}

@app.on_event("startup")
def load_artifacts():
    try:
        artifacts["model"] = joblib.load(os.path.join(ARTIFACTS_DIR, "model.pkl"))
        artifacts["scaler"] = joblib.load(os.path.join(ARTIFACTS_DIR, "scaler.pkl"))
        artifacts["le_genre"] = joblib.load(os.path.join(ARTIFACTS_DIR, "le_genre.pkl"))
        artifacts["le_country"] = joblib.load(os.path.join(ARTIFACTS_DIR, "le_country.pkl"))
        artifacts["explainer"] = joblib.load(os.path.join(ARTIFACTS_DIR, "explainer.pkl"))
        artifacts["metadata"] = joblib.load(os.path.join(ARTIFACTS_DIR, "metadata.pkl"))
        print("Artifacts loaded successfully.")
    except Exception as e:
        print(f"Error loading artifacts: {e}")

# Input Schema
class UserInput(BaseModel):
    Age: int
    Subscription_Type: str
    Monthly_Bill: float
    Total_Usage_GB: float
    Favorite_Genre: str
    Watch_Time_Hours: float
    Country: str
    Last_Login: str  # Format: "YYYY-MM-DD"

def preprocess_input(data: pd.DataFrame) -> pd.DataFrame:
    df = data.copy()
    
    today = pd.Timestamp.now()
    if "Last_Login" in df.columns:
        df["Last_Login"] = pd.to_datetime(df["Last_Login"])
        df["days_since_last_login"] = (today - df["Last_Login"]).dt.days
    
    subscription_map = artifacts["metadata"]["subscription_map"]
    df['plan_tier'] = df['Subscription_Type'].map(subscription_map).fillna(1)
    
    try:
        df["Favorite_Genre_encoded"] = artifacts["le_genre"].transform(df["Favorite_Genre"])
    except:
        df["Favorite_Genre_encoded"] = 0
        
    try:
        df["Country_encoded"] = artifacts["le_country"].transform(df["Country"])
    except:
        df["Country_encoded"] = 0

    features = artifacts["metadata"]["feature_names"]
    
    for f in features:
        if f not in df.columns:
            df[f] = 0
            
    return df[features]

@app.post("/predict")
def predict_single(user: UserInput):
    if "model" not in artifacts:
        raise HTTPException(status_code=500, detail="Model not loaded")

    data = pd.DataFrame([user.dict()])
    
    X = preprocess_input(data)
    X_scaled = artifacts["scaler"].transform(X)
    
    prob = artifacts["model"].predict_proba(X_scaled)[0][1]
    prediction = int(prob > 0.5)
    
    shap_values = artifacts["explainer"](X_scaled)
    feature_names = artifacts["metadata"]["feature_names"]
    shap_val = shap_values.values[0]
    
    indices = np.argsort(np.abs(shap_val))[::-1]
    top_features = []
    for i in indices[:3]:
        name = feature_names[i]
        val = shap_val[i]
        impact = "Increased Risk" if val > 0 else "Decreased Risk"
        top_features.append({"feature": name, "impact": impact, "value": float(val)})
        
    return {
        "churn_prediction": prediction,
        "churn_probability": float(prob),
        "risk_level": "High" if prob > 0.7 else ("Medium" if prob > 0.3 else "Low"),
        "key_factors": top_features
    }

@app.post("/predict_batch")
async def predict_batch(file: UploadFile = File(...)):
    if "model" not in artifacts:
        raise HTTPException(status_code=500, detail="Model not loaded")

    contents = await file.read()
    df = pd.read_csv(io.StringIO(contents.decode('utf-8')))
    
    X_processed = preprocess_input(df)
    X_scaled = artifacts["scaler"].transform(X_processed)
    
    probs = artifacts["model"].predict_proba(X_scaled)[:, 1]
    preds = (probs > 0.5).astype(int)
    
    df["Churn_Probability"] = probs
    df["Predicted_Churn"] = preds
    df["Risk_Level"] = pd.cut(probs, bins=[-0.1, 0.3, 0.7, 1.1], labels=["Low", "Medium", "High"])
    
    churn_rate = preds.mean()
    high_risk_count = (probs > 0.7).sum()
    
    return {
        "summary": {
            "total_users": len(df),
            "churn_rate": float(churn_rate),
            "high_risk_users": int(high_risk_count)
        },
        "results": df.to_dict(orient="records")
    }

@app.get("/insights")
def get_insights():
    # Return static analysis of the training set (or current state)
    # For now, just return dummy or pre-calculated stats
    return {
        "churn_rate_historical": 0.23, # Example
        "top_churn_factor": "Low Watch Time"
    }
