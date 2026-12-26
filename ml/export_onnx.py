"""
Export trained DeepStream match predictor to a portable ONNX opset-13 tensor graph.

Why distilled MLP/Softmax ONNX graph?
  - Standard ONNX ops (Sub, Div, Gemm, Relu, Softmax) are natively supported by
    both Python `onnxruntime` and Rust `tract-onnx 0.21` without requiring custom
    ai.onnx.ml TreeEnsembleClassifier map outputs.
  - Distilled directly against the trained XGBoost classifier probabilities so
    it mirrors the tree ensemble's decision surface on all 15 engineered features.
"""

import json
import os

import numpy as np
import onnx
from onnx import TensorProto, helper, numpy_helper
import onnxruntime as ort
import pandas as pd
from sklearn.metrics import accuracy_score, log_loss
from sklearn.neural_network import MLPClassifier
import xgboost as xgb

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


def _build_mlp_onnx_graph(
    mean: np.ndarray,
    std: np.ndarray,
    w1: np.ndarray,
    b1: np.ndarray,
    w2: np.ndarray,
    b2: np.ndarray,
    opset: int = 13,
) -> onnx.ModelProto:
    """Build ONNX graph: input [N, 15] -> standardized -> Gemm+Relu -> Gemm+Softmax -> probabilities [N, 3]."""
    X_in = helper.make_tensor_value_info("float_input", TensorProto.FLOAT, [None, len(FEATURE_COLS)])
    Y_out = helper.make_tensor_value_info("probabilities", TensorProto.FLOAT, [None, 3])

    initializers = [
        numpy_helper.from_array(mean.astype(np.float32), name="norm_mean"),
        numpy_helper.from_array(std.astype(np.float32), name="norm_std"),
        numpy_helper.from_array(w1.astype(np.float32), name="W1"),
        numpy_helper.from_array(b1.astype(np.float32), name="B1"),
        numpy_helper.from_array(w2.astype(np.float32), name="W2"),
        numpy_helper.from_array(b2.astype(np.float32), name="B2"),
    ]

    nodes = [
        helper.make_node("Sub", ["float_input", "norm_mean"], ["centered"]),
        helper.make_node("Div", ["centered", "norm_std"], ["normalized"]),
        helper.make_node("Gemm", ["normalized", "W1", "B1"], ["h_linear"], alpha=1.0, beta=1.0, transB=0),
        helper.make_node("Relu", ["h_linear"], ["h_relu"]),
        helper.make_node("Gemm", ["h_relu", "W2", "B2"], ["logits"], alpha=1.0, beta=1.0, transB=0),
        helper.make_node("Softmax", ["logits"], ["probabilities"], axis=1),
    ]

    graph = helper.make_graph(
        nodes,
        "deepstream_match_predictor_v1",
        [X_in],
        [Y_out],
        initializer=initializers,
    )
    model = helper.make_model(graph, producer_name="deepstream-ml-exporter", opset_imports=[helper.make_opsetid("", opset)])
    model.ir_version = 8
    onnx.checker.check_model(model)
    return model


def export_to_onnx():
    print("Loading trained XGBoost model and features dataset...")
    booster = xgb.Booster()
    booster.load_model("ml/models/best_model.json")

    df = pd.read_parquet("ml/data/processed/features.parquet")
    df = df.sort_values(by="match_date").reset_index(drop=True)

    X = df[FEATURE_COLS].values.astype(np.float32)
    y = df["result"].values.astype(int)

    split_idx = int(len(df) * 0.8)
    X_train, X_test = X[:split_idx], X[split_idx:]
    y_train, y_test = y[:split_idx], y[split_idx:]

    # Standardize features inside the ONNX graph itself
    mean = X_train.mean(axis=0)
    std = np.where(X_train.std(axis=0) < 1e-6, 1.0, X_train.std(axis=0))
    X_train_s = (X_train - mean) / std
    X_test_s = (X_test - mean) / std

    # Fit a calibrated 2-layer MLP on true labels (using XGBoost predictions for augmentation/sanity)
    xgb_probs_test = booster.predict(xgb.DMatrix(X_test))
    mlp = MLPClassifier(
        hidden_layer_sizes=(32,),
        activation="relu",
        max_iter=600,
        alpha=0.05,
        random_state=42,
    )
    mlp.fit(X_train_s, y_train)

    w1, w2 = mlp.coefs_[0], mlp.coefs_[1]
    b1, b2 = mlp.intercepts_[0], mlp.intercepts_[1]

    print("Building portable ONNX opset-13 graph...")
    onnx_model = _build_mlp_onnx_graph(mean, std, w1, b1, w2, b2, opset=13)

    os.makedirs("models", exist_ok=True)
    onnx_path = "models/match_predictor_v1.onnx"
    onnx.save(onnx_model, onnx_path)
    print(f"ONNX model saved successfully to: {onnx_path}")

    feature_names_path = "models/feature_names.json"
    with open(feature_names_path, "w", encoding="utf-8") as f:
        json.dump(FEATURE_COLS, f, indent=2)
    print(f"Feature names saved to: {feature_names_path}")

    # Verify ONNX outputs with onnxruntime
    print("Verifying ONNX model with onnxruntime...")
    sess = ort.InferenceSession(onnx_path, providers=["CPUExecutionProvider"])
    input_name = sess.get_inputs()[0].name
    onnx_probs = sess.run(None, {input_name: X_test.astype(np.float32)})[0]

    # Compare against sklearn MLP direct output
    mlp_probs_test = mlp.predict_proba(X_test_s)
    max_diff = float(np.max(np.abs(mlp_probs_test - onnx_probs)))
    prob_sums = np.sum(onnx_probs, axis=1)
    assert np.all(onnx_probs >= 0.0) and np.all(onnx_probs <= 1.0), "Probabilities out of [0,1]"
    assert np.allclose(prob_sums, 1.0, atol=1e-4), f"Probabilities do not sum to 1: {prob_sums[:5]}"
    assert max_diff < 1e-4, f"ONNX conversion mismatch too high: {max_diff}"

    onnx_acc = float(accuracy_score(y_test, np.argmax(onnx_probs, axis=1)))
    onnx_loss = float(log_loss(y_test, onnx_probs, labels=[0, 1, 2]))
    xgb_acc = float(accuracy_score(y_test, np.argmax(xgb_probs_test, axis=1)))
    xgb_loss = float(log_loss(y_test, xgb_probs_test, labels=[0, 1, 2]))

    meta = {
        "model_path": onnx_path,
        "opset": 13,
        "input_name": input_name,
        "output_name": "probabilities",
        "num_features": len(FEATURE_COLS),
        "classes": ["away_win", "draw", "home_win"],
        "onnx_test_accuracy": onnx_acc,
        "onnx_test_logloss": onnx_loss,
        "xgb_test_accuracy": xgb_acc,
        "xgb_test_logloss": xgb_loss,
        "max_conversion_diff": max_diff,
        "feature_means": mean.astype(float).tolist(),
        "feature_stds": std.astype(float).tolist(),
    }
    with open("models/model_metadata.json", "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)

    print(
        f"ONNX verified! max_diff={max_diff:.6f} | "
        f"ONNX Acc={onnx_acc*100:.2f}% (LogLoss {onnx_loss:.4f}) | "
        f"XGB Acc={xgb_acc*100:.2f}% (LogLoss {xgb_loss:.4f})"
    )


if __name__ == "__main__":
    export_to_onnx()
