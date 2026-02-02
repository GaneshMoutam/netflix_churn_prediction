# Netflix Churn Prediction

The **Netflix Churn Prediction** project is a full-stack machine learning application designed to identify at-risk subscribers using behavioral data. Built with a **FastAPI** backend and a **React/Vite** frontend, the system leverages high-performance algorithms like **XGBoost** and **Random Forest** to predict the likelihood of user attrition.

The technical pipeline includes advanced feature engineering, such as engagement recency and subscription tier interactions, and addresses data imbalance issues using **SMOTE**. A key differentiator is the integration of **SHAP (SHapley Additive exPlanations)**, which provides model transparency by visualizing exactly why a user is flagged for churn through interactive force plots and summary charts.

Styled with **Tailwind CSS**, the dashboard offers a professional interface for exploring these insights. By bridging the gap between complex data science and actionable visual analytics, this project provides a robust framework for implementing interpretable AI solutions in the competitive streaming industry.

---

## Technology Stack

- **Backend:** Python, FastAPI, Scikit-learn, XGBoost, SHAP, Pandas, Numpy.
- **Frontend:** React, Vite, Tailwind CSS, Framer Motion, Axios.
- **Data processing:** SMOTE (imbalance handling), Feature Engineering (recency, engagement metrics).

## Installation & Setup

You need to run **two separate terminals** (one for the backend API, one for the frontend UI).

### 1. Backend (API)
This serves the Machine Learning model and prediction endpoints.

```powershell
cd backend
python -m pip install -r requirements.txt
python train_model.py  # Run this once to train and save the model artifacts
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend (UI)
This runs the React Dashboard.

```powershell
cd frontend
npm install
npm run dev
```

### Access the App
Open your browser to: **http://localhost:5173**

## Key Features

- **Real-time Predictions:** Input user data manually to get an instant churn probability score.
- **Batch Processing:** Upload a CSV file of users to get bulk predictions and risk assessments.
- **Explainable AI:** SHAP integration visualizes the "why" behind every prediction (e.g., "Low Watch Time" increases risk).
- **Interactive Dashboard:** Modern, responsive UI with animations and clear data visualization.
