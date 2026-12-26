import json
import os

import numpy as np
import onnxruntime as ort
import pandas as pd
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, log_loss
from sklearn.preprocessing import OneHotEncoder
import xgboost as xgb

try:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    HAS_MATPLOTLIB = True
except ImportError:
    plt = None
    HAS_MATPLOTLIB = False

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


def calculate_brier_score(y_true, y_prob):
    """Computes multi-class Brier Score."""
    ohe = OneHotEncoder(sparse_output=False, categories=[[0, 1, 2]])
    y_true_ohe = ohe.fit_transform(np.asarray(y_true).reshape(-1, 1))
    return float(np.mean(np.sum((y_prob - y_true_ohe) ** 2, axis=1)))


def evaluate_model():
    print("Loading test dataset split...")
    df = pd.read_parquet("ml/data/processed/features.parquet")
    df = df.sort_values(by="match_date").reset_index(drop=True)

    X = df[FEATURE_COLS]
    y = df["result"].astype(int)

    split_idx = int(len(df) * 0.8)
    X_test = X.iloc[split_idx:]
    y_test = y.iloc[split_idx:]

    # Evaluate XGBoost model
    booster = xgb.Booster()
    booster.load_model("ml/models/best_model.json")

    preds_prob = booster.predict(xgb.DMatrix(X_test.values.astype(np.float32)))
    preds = np.argmax(preds_prob, axis=1)
    raw_imp = booster.get_score(importance_type="gain")
    feat_importances = {
        col: float(raw_imp.get(f"f{i}", 0.0)) for i, col in enumerate(FEATURE_COLS)
    }

    acc = float(accuracy_score(y_test, preds))
    loss = float(log_loss(y_test, preds_prob, labels=[0, 1, 2]))
    brier = calculate_brier_score(y_test, preds_prob)
    cm = confusion_matrix(y_test, preds, labels=[0, 1, 2])
    report = classification_report(
        y_test,
        preds,
        labels=[0, 1, 2],
        target_names=["away_win", "draw", "home_win"],
        output_dict=True,
        zero_division=0,
    )

    metrics = {
        "xgboost": {
            "accuracy": acc,
            "log_loss": loss,
            "brier_score": brier,
            "confusion_matrix": cm.tolist(),
            "classification_report": report,
            "feature_importances": feat_importances,
        },
        "test_rows": int(len(y_test)),
    }

    # Evaluate ONNX model if exported
    onnx_path = "models/match_predictor_v1.onnx"
    if os.path.exists(onnx_path):
        sess = ort.InferenceSession(onnx_path, providers=["CPUExecutionProvider"])
        in_name = sess.get_inputs()[0].name
        onnx_prob = sess.run(None, {in_name: X_test.values.astype(np.float32)})[0]
        onnx_pred = np.argmax(onnx_prob, axis=1)
        metrics["onnx_v1"] = {
            "accuracy": float(accuracy_score(y_test, onnx_pred)),
            "log_loss": float(log_loss(y_test, onnx_prob, labels=[0, 1, 2])),
            "brier_score": calculate_brier_score(y_test, onnx_prob),
            "confusion_matrix": confusion_matrix(y_test, onnx_pred, labels=[0, 1, 2]).tolist(),
        }

    os.makedirs("ml/models", exist_ok=True)
    out_path = "ml/models/evaluation_metrics.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    print("\n==================================================")
    print("                EVALUATION SUMMARY                ")
    print("==================================================")
    print(f"XGBoost Test Accuracy:  {acc * 100:.2f}%")
    print(f"XGBoost Test Log Loss:  {loss:.4f}")
    print(f"XGBoost Brier Score:    {brier:.4f}")
    if "onnx_v1" in metrics:
        print(f"ONNX v1 Test Accuracy:  {metrics['onnx_v1']['accuracy'] * 100:.2f}%")
        print(f"ONNX v1 Test Log Loss:  {metrics['onnx_v1']['log_loss']:.4f}")
        print(f"ONNX v1 Brier Score:    {metrics['onnx_v1']['brier_score']:.4f}")
    print(f"Saved metrics JSON to:  {out_path}")
    print("==================================================\n")

    if HAS_MATPLOTLIB:
        os.makedirs("docs/benchmarks", exist_ok=True)
        fig, ax = plt.subplots(figsize=(6, 5))
        ax.imshow(cm, cmap="Blues")
        ax.set_xticks([0, 1, 2], ["Away Win", "Draw", "Home Win"])
        ax.set_yticks([0, 1, 2], ["Away Win", "Draw", "Home Win"])
        for i in range(3):
            for j in range(3):
                ax.text(j, i, str(cm[i, j]), ha="center", va="center", color="black")
        ax.set_ylabel("Actual")
        ax.set_xlabel("Predicted")
        ax.set_title("Confusion Matrix")
        fig.savefig("docs/benchmarks/confusion_matrix.png", bbox_inches="tight")
        plt.close(fig)


if __name__ == "__main__":
    evaluate_model()
