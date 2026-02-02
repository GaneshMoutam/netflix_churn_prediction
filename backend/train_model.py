import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.ensemble import RandomForestClassifier
import xgboost as xgb
import shap
import joblib
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "..", "netflix_users.csv")
ARTIFACTS_DIR = os.path.join(BASE_DIR, "artifacts")

if not os.path.exists(ARTIFACTS_DIR):
    os.makedirs(ARTIFACTS_DIR)

try:
    df = pd.read_csv(DATA_PATH)
except FileNotFoundError:
    print(f"Error: Data file not found at {DATA_PATH}")
    exit(1)

# Feature Engineering
df["Last_Login"] = pd.to_datetime(df["Last_Login"])
today = pd.Timestamp("2025-01-01") 

df["days_since_last_login"] = (today - df["Last_Login"]).dt.days

churn_recency = (df["days_since_last_login"] > 60).astype(int)
low_watch_threshold = df['Watch_Time_Hours'].quantile(0.25)
churn_low_engagement = (df['Watch_Time_Hours'] < low_watch_threshold)
churn_basic_plan = (df['Subscription_Type'].str.lower() == "basic")
popular_genre_mode = df["Favorite_Genre"].mode()[0]
popular_genre = (df["Favorite_Genre"] != popular_genre_mode).astype(int)

df["Churn"] = (
    churn_recency * 0.30 +
    churn_low_engagement * 0.30 +
    churn_basic_plan * 0.20 + 
    popular_genre * 0.20
).astype(int)

# Encoding
le_genre = LabelEncoder()
le_country = LabelEncoder()
df["Favorite_Genre_encoded"] = le_genre.fit_transform(df["Favorite_Genre"])
df["Country_encoded"] = le_country.fit_transform(df["Country"])

subscription_map = {'Basic': 1, 'Standard': 2, 'Premium': 3}
df['plan_tier'] = df['Subscription_Type'].map(subscription_map).fillna(1)

features = ['Age', 'plan_tier', 'days_since_last_login', 'Watch_Time_Hours', 'Favorite_Genre_encoded', 'Country_encoded']
X = df[features]
y = df["Churn"]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# Train XGBoost
print("Training model...")
model = xgb.XGBClassifier(
    n_estimators=200,
    learning_rate=0.05,
    max_depth=5,
    random_state=42,
    eval_metric="logloss"
)
model.fit(X_train_scaled, y_train)

train_acc = model.score(X_train_scaled, y_train)
test_acc = model.score(X_test_scaled, y_test)
print(f"Train Accuracy: {train_acc:.4f}")
print(f"Test Accuracy: {test_acc:.4f}")

# SHAP Explainer
explainer = shap.Explainer(model, X_train_scaled)

# Save Artifacts
joblib.dump(model, os.path.join(ARTIFACTS_DIR, "model.pkl"))
joblib.dump(scaler, os.path.join(ARTIFACTS_DIR, "scaler.pkl"))
joblib.dump(le_genre, os.path.join(ARTIFACTS_DIR, "le_genre.pkl"))
joblib.dump(le_country, os.path.join(ARTIFACTS_DIR, "le_country.pkl"))
joblib.dump(explainer, os.path.join(ARTIFACTS_DIR, "explainer.pkl"))

metadata = {
    "feature_names": features,
    "popular_genre_mode": popular_genre_mode,
    "subscription_map": subscription_map
}
joblib.dump(metadata, os.path.join(ARTIFACTS_DIR, "metadata.pkl"))

print("Training complete.")
