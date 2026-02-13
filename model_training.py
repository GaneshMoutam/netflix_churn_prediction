import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, roc_auc_score, confusion_matrix, accuracy_score
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.inspection import permutation_importance
from imblearn.over_sampling import SMOTE
import xgboost as xgb
import shap

# Load Data
df = pd.read_csv(r"C:\Users\guggi\Downloads\netflix churn subscription\netflix_users.csv")
print(df.head())
print(df.info())

# EDA
sns.heatmap(df.isnull(), cbar=False)
plt.show()

print(f"Duplicates: {df.duplicated().sum()}")

# Feature Engineering
df["Last_Login"] = pd.to_datetime(df["Last_Login"])
today = pd.Timestamp("2025-1-1")

df["days_since_last_login"] = (today - df["Last_Login"]).dt.days
churn_recency = (df["days_since_last_login"] > 60).astype(int)

low_watch_threshold = df['Watch_Time_Hours'].quantile(0.25)
churn_low_engagement = df['Watch_Time_Hours'] < low_watch_threshold

churn_basic_plan = df['Subscription_Type'].str.lower() == "basic"

df['plan_tier'] = df['Subscription_Type'].astype(str).str.lower().map({'basic': 1, 'standard': 2, 'premium': 3})
df['plan_tier'] = df['plan_tier'].fillna(1)

median_watch = df['Watch_Time_Hours'].median()
df['low_watch_flag'] = (df['Watch_Time_Hours'] < median_watch).astype(int)
df['plan_watch_interaction'] = df['plan_tier'] * df['low_watch_flag']

popular_Genre = (df["Favorite_Genre"] != df["Favorite_Genre"].mode()[0]).astype(int)

# Create Churn Target
df["Churn"] = (
    churn_recency * 0.30 +
    churn_low_engagement * 0.30 +
    churn_basic_plan * 0.20 + 
    popular_Genre * 0.20
).astype(int)

print(df.head())

# Encoding
df[["Favorite_Genre_encoded", "Country_encoded"]] = df[["Favorite_Genre", "Country"]].apply(LabelEncoder().fit_transform)

print(f"Non-churn count: {(df['Churn'] == 0).sum()}")

# Drop unused columns
df.drop(['User_ID', 'Name', 'Last_Login', 'days_since_last_login', 'Country', 'Subscription_Type', 'Favorite_Genre', 'Watch_Time_Hours', 'low_watch_flag'], axis=1, inplace=True, errors='ignore')

# Scaling
num_cols = ['Age']
scaler = StandardScaler()
df[num_cols] = scaler.fit_transform(df[num_cols])

# Train/Test Split
x = df.drop("Churn", axis=1)
y = df["Churn"]

x_train, x_test, y_train, y_test = train_test_split(x, y, test_size=0.2, random_state=42, stratify=y)

# SMOTE Oversampling
sm = SMOTE(random_state=42)
x_train, y_train = sm.fit_resample(x_train, y_train)

# Random Forest Model
rf = RandomForestClassifier(n_estimators=150, max_depth=8, random_state=42, class_weight='balanced')
rf.fit(x_train, y_train)
rf_pred = rf.predict(x_test)
rf_proba = rf.predict_proba(x_test)[:, 1]

# Evaluation
print(classification_report(y_test, rf_pred, digits=4))
print("ROC-AUC:", round(roc_auc_score(y_test, rf_proba), 4))
print("Confusion Matrix:\n", confusion_matrix(y_test, rf_pred))
print("Accuracy:", accuracy_score(y_test, rf_pred))

# Feature Importance
print("Feature Importances:", rf.feature_importances_)

r = permutation_importance(rf, x_test, y_test, n_repeats=10, random_state=42)
print(list(zip(x_test.columns, r.importances_mean)))

# XGBoost Model
xgb_model = xgb.XGBClassifier(
    n_estimators=200,
    learning_rate=0.05,
    max_depth=5,
    subsample=0.8,
    colsample_bytree=0.8,
    random_state=42,
    eval_metric="logloss"
)
xgb_model.fit(x_train, y_train)

# XGBoost Predictions
y_pred = xgb_model.predict(x_test)
y_proba = xgb_model.predict_proba(x_test)[:, 1]

print("\nXGBoost Classification Report:")
print(classification_report(y_test, y_pred))
print("\nXGBoost ROC-AUC Score:", roc_auc_score(y_test, y_proba))

# SHAP Analysis
explainer = shap.Explainer(xgb_model.predict_proba, x_train)
shap_values = explainer(x_test)

# SHAP Plots (optional interactive output often doesn't render in scripts, but saving code for reference)
# shap.summary_plot(shap_values[:, :, 1], x_test)
# shap.summary_plot(shap_values[:, :, 1], x_test, plot_type="bar")

user_idx = 7 
force_plot = shap.force_plot(
    shap_values.base_values[user_idx][1],
    shap_values.values[user_idx][:, 1],
    x_test.iloc[user_idx]
)
shap.save_html("netflix_user_force_plot.html", force_plot)


