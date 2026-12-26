import argparse
import json
import os

import numpy as np
import optuna
import pandas as pd
import xgboost as xgb
from sklearn.metrics import accuracy_score, log_loss
from sklearn.model_selection import TimeSeriesSplit

try:
    import mlflow
    import mlflow.xgboost
    HAS_MLFLOW = True
except ImportError:
    mlflow = None
    HAS_MLFLOW = False

# Ensure reproducible seeds
np.random.seed(42)
optuna.logging.set_verbosity(optuna.logging.WARNING)

FEATURE_COLS = [
    "home_shots",
    "away_shots",
    "home_shots_on_target",
    "away_shots_on_target",
    "home_pass_accuracy",
    "away_pass_accuracy",
    "home_possession_pct",
    "away_possession_pct",
    "home_xg",
    "away_xg",
    "home_form_last5",
    "away_form_last5",
    "home_goals_scored_avg",
    "away_goals_scored_avg",
    "head_to_head_home_wins",
]


def objective(trial, X, y):
    params = {
        "n_estimators": trial.suggest_int("n_estimators", 40, 200),
        "max_depth": trial.suggest_int("max_depth", 3, 7),
        "learning_rate": trial.suggest_float("learning_rate", 0.015, 0.2, log=True),
        "subsample": trial.suggest_float("subsample", 0.65, 1.0),
        "colsample_bytree": trial.suggest_float("colsample_bytree", 0.65, 1.0),
        "eval_metric": "mlogloss",
        "random_state": 42,
        "n_jobs": -1,
    }

    n_splits = min(5, max(2, len(X) // 100))
    tscv = TimeSeriesSplit(n_splits=n_splits)
    losses = []

    for train_idx, val_idx in tscv.split(X):
        X_train, X_val = X.iloc[train_idx], X.iloc[val_idx]
        y_train, y_val = y.iloc[train_idx], y.iloc[val_idx]

        if len(np.unique(y_train)) < 3:
            continue

        clf = xgb.XGBClassifier(**params)
        clf.fit(X_train.values, y_train.values)

        preds = clf.predict_proba(X_val.values)
        losses.append(log_loss(y_val, preds, labels=[0, 1, 2]))

    return float(np.mean(losses)) if losses else 1.1


def run_training(n_trials: int = 15):
    print("Loading engineered features dataset...")
    df = pd.read_parquet("ml/data/processed/features.parquet")

    # Sort chronologically to maintain Time-Series integrity
    df = df.sort_values(by="match_date").reset_index(drop=True)

    X = df[FEATURE_COLS].astype(np.float32)
    y = df["result"].astype(int)

    # Split train/test (80/20 time-series split)
    split_idx = int(len(df) * 0.8)
    X_train, X_test = X.iloc[:split_idx], X.iloc[split_idx:]
    y_train, y_test = y.iloc[:split_idx], y.iloc[split_idx:]

    print(f"Dataset split: {len(X_train)} training matches, {len(X_test)} test matches.")

    print(f"Beginning hyperparameter optimization with Optuna ({n_trials} trials)...")
    sampler = optuna.samplers.TPESampler(seed=42)
    study = optuna.create_study(direction="minimize", sampler=sampler)
    study.optimize(lambda trial: objective(trial, X_train, y_train), n_trials=n_trials)

    print(f"Best trial CV log-loss: {study.best_value:.4f}")
    print("Best hyperparameters:", study.best_params)

    best_params = dict(study.best_params)
    best_params["eval_metric"] = "mlogloss"
    best_params["random_state"] = 42

    print("Training final XGBoost classifier with best parameters...")
    model = xgb.XGBClassifier(**best_params)
    model.fit(X_train.values, y_train.values)

    test_probs = model.predict_proba(X_test.values)
    test_preds = model.predict(X_test.values)
    test_acc = float(accuracy_score(y_test, test_preds))
    test_logloss = float(log_loss(y_test, test_probs, labels=[0, 1, 2]))

    # Save model locally for evaluation and export stages
    os.makedirs("ml/models", exist_ok=True)
    model.get_booster().save_model("ml/models/best_model.json")

    with open("ml/models/feature_names.json", "w", encoding="utf-8") as f:
        json.dump(FEATURE_COLS, f, indent=2)

    # Persist feature normalization stats for explainability & distillation
    feature_means = X_train.mean().astype(float).tolist()
    feature_stds = X_train.std().replace(0, 1.0).astype(float).tolist()
    summary = {
        "n_trials": n_trials,
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "optuna_best_cv_logloss": float(study.best_value),
        "test_accuracy": test_acc,
        "test_logloss": test_logloss,
        "best_params": best_params,
        "feature_cols": FEATURE_COLS,
        "feature_means": feature_means,
        "feature_stds": feature_stds,
        "mlflow_logged": False,
    }

    if HAS_MLFLOW:
        try:
            mlflow.set_experiment("DeepStream_Match_Outcome_Prediction")
            with mlflow.start_run():
                for key, val in best_params.items():
                    mlflow.log_param(key, val)
                mlflow.log_metric("optuna_best_cv_logloss", float(study.best_value))
                mlflow.log_metric("test_accuracy", test_acc)
                mlflow.log_metric("test_logloss", test_logloss)
                mlflow.xgboost.log_model(model, "xgboost_model")
            summary["mlflow_logged"] = True
        except Exception as exc:
            print(f"MLflow logging skipped: {exc}")

    with open("ml/models/training_summary.json", "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)

    print(f"Final model saved to ml/models/best_model.json (Test Acc: {test_acc*100:.2f}%, LogLoss: {test_logloss:.4f})")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train DeepStream XGBoost match predictor")
    parser.add_argument("--trials", type=int, default=15, help="Number of Optuna trials")
    args = parser.parse_args()
    run_training(n_trials=args.trials)
