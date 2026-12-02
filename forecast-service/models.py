import math
from datetime import datetime, timedelta
from typing import List, Dict, Any, Tuple

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from statsmodels.tsa.holtwinters import SimpleExpSmoothing, ExponentialSmoothing


def _compute_metrics(actual: np.ndarray, predicted: np.ndarray) -> Dict[str, float]:
    """Tính MAE, RMSE, MAPE và WAPE trên tập kiểm thử."""
    actual = np.asarray(actual, dtype=float)
    predicted = np.maximum(0.0, np.asarray(predicted, dtype=float))
    if len(actual) == 0:
        return {"mae": 0.0, "rmse": 0.0, "mape": 0.0, "wape": 0.0}

    errors = np.abs(actual - predicted)
    mae = float(np.mean(errors))
    rmse = float(np.sqrt(np.mean((actual - predicted) ** 2)))

    non_zero_mask = actual > 0
    if np.any(non_zero_mask):
        mape = float(np.mean(errors[non_zero_mask] / actual[non_zero_mask]) * 100.0)
    else:
        mape = 0.0

    total_actual = float(np.sum(actual))
    wape = float((np.sum(errors) / total_actual) * 100.0) if total_actual > 0 else 0.0

    return {
        "mae": round(mae, 3),
        "rmse": round(rmse, 3),
        "mape": round(min(mape, 100.0), 2),
        "wape": round(min(wape, 100.0), 2),
    }


def _build_daily_series(sales_history: List[Dict[str, Any]], days: int = 120) -> pd.DataFrame:
    """Chuẩn hóa dữ liệu bán hàng thành chuỗi thời gian liên tục theo ngày."""
    end_date = datetime.utcnow().date()
    start_date = end_date - timedelta(days=days - 1)
    idx = pd.date_range(start=start_date, end=end_date, freq="D")

    df = pd.DataFrame({"date": idx})
    df["date_str"] = df["date"].dt.strftime("%Y-%m-%d")

    if sales_history:
        hist_df = pd.DataFrame(sales_history)
        hist_df["date_str"] = pd.to_datetime(hist_df["date"]).dt.strftime("%Y-%m-%d")
        grouped = hist_df.groupby("date_str", as_index=False)["quantity"].sum()
        df = df.merge(grouped, on="date_str", how="left")
    else:
        df["quantity"] = 0.0

    df["quantity"] = df["quantity"].fillna(0.0).astype(float)
    df["dayofweek"] = df["date"].dt.dayofweek
    df["is_weekend"] = (df["dayofweek"] >= 5).astype(int)
    df["day"] = df["date"].dt.day
    df["month"] = df["date"].dt.month
    return df


def _fit_exponential_smoothing(train_y: np.ndarray, steps: int) -> np.ndarray:
    """Mô hình cơ sở: Exponential Smoothing (Holt-Winters / SES)."""
    if len(train_y) < 10 or np.all(train_y == train_y[0]):
        mean_val = float(np.mean(train_y)) if len(train_y) > 0 else 0.0
        return np.full(steps, max(0.0, mean_val))

    try:
        if len(train_y) >= 21:
            model = ExponentialSmoothing(
                train_y,
                trend="add",
                seasonal="add",
                seasonal_periods=7,
                initialization_method="estimated",
            ).fit(optimized=True)
        else:
            model = SimpleExpSmoothing(train_y, initialization_method="estimated").fit(optimized=True)
        preds = model.forecast(steps)
        return np.maximum(0.0, np.asarray(preds, dtype=float))
    except Exception:
        alpha = 0.3
        level = float(train_y[0])
        for val in train_y[1:]:
            level = alpha * float(val) + (1 - alpha) * level
        return np.full(steps, max(0.0, level))


def _create_lag_features(series: np.ndarray, dates: pd.Series) -> pd.DataFrame:
    """Tạo đặc trưng cho Random Forest từ chuỗi thời gian và lịch."""
    s = pd.Series(series)
    df = pd.DataFrame({
        "dayofweek": dates.dt.dayofweek.values,
        "is_weekend": (dates.dt.dayofweek >= 5).astype(int).values,
        "day": dates.dt.day.values,
        "month": dates.dt.month.values,
        "lag_1": s.shift(1).fillna(s.mean()).values,
        "lag_7": s.shift(7).fillna(s.mean()).values,
        "roll_7": s.rolling(7, min_periods=1).mean().values,
        "roll_14": s.rolling(14, min_periods=1).mean().values,
    })
    return df


def _fit_random_forest(df: pd.DataFrame, train_end_idx: int, steps: int) -> np.ndarray:
    """Mô hình Machine Learning: Random Forest Regressor dự báo đệ quy theo ngày."""
    y_all = df["quantity"].values
    if train_end_idx < 21 or np.sum(y_all[:train_end_idx]) == 0:
        mean_val = float(np.mean(y_all[:train_end_idx])) if train_end_idx > 0 else 0.0
        return np.full(steps, max(0.0, mean_val))

    features = _create_lag_features(y_all[:train_end_idx], df["date"].iloc[:train_end_idx])
    rf = RandomForestRegressor(n_estimators=80, max_depth=6, random_state=42)
    rf.fit(features, y_all[:train_end_idx])

    history = list(y_all[:train_end_idx])
    last_date = df["date"].iloc[train_end_idx - 1]
    preds = []

    for i in range(1, steps + 1):
        cur_date = last_date + timedelta(days=i)
        lag_1 = history[-1] if len(history) >= 1 else 0.0
        lag_7 = history[-7] if len(history) >= 7 else float(np.mean(history))
        roll_7 = float(np.mean(history[-7:])) if len(history) >= 1 else 0.0
        roll_14 = float(np.mean(history[-14:])) if len(history) >= 1 else 0.0

        row = pd.DataFrame([{
            "dayofweek": cur_date.dayofweek,
            "is_weekend": 1 if cur_date.dayofweek >= 5 else 0,
            "day": cur_date.day,
            "month": cur_date.month,
            "lag_1": lag_1,
            "lag_7": lag_7,
            "roll_7": roll_7,
            "roll_14": roll_14,
        }])
        yhat = max(0.0, float(rf.predict(row)[0]))
        preds.append(yhat)
        history.append(yhat)

    return np.asarray(preds, dtype=float)


def forecast_sku(sku_payload: Dict[str, Any], horizon_days: int = 30) -> Dict[str, Any]:
    """Chạy so sánh Exponential Smoothing và Random Forest cho 1 SKU, trả về dự báo & đề xuất nhập."""
    df = _build_daily_series(sku_payload.get("salesHistory", []), days=120)
    y = df["quantity"].values

    test_size = min(14, max(7, len(y) // 6))
    split_idx = len(y) - test_size
    train_y = y[:split_idx]
    test_y = y[split_idx:]

    es_test_pred = _fit_exponential_smoothing(train_y, test_size)
    rf_test_pred = _fit_random_forest(df, split_idx, test_size)

    es_metrics = _compute_metrics(test_y, es_test_pred)
    rf_metrics = _compute_metrics(test_y, rf_test_pred)

    # Chọn mô hình có RMSE thấp hơn
    if rf_metrics["rmse"] < es_metrics["rmse"]:
        best_model = "random_forest"
        best_metrics = rf_metrics
        future_daily = _fit_random_forest(df, len(df), horizon_days)
    else:
        best_model = "exponential_smoothing"
        best_metrics = es_metrics
        future_daily = _fit_exponential_smoothing(y, horizon_days)

    std_err = max(0.25, best_metrics["rmse"])
    start_forecast_date = datetime.utcnow().date() + timedelta(days=1)

    daily_series = []
    for i, val in enumerate(future_daily):
        d_str = (start_forecast_date + timedelta(days=i)).strftime("%Y-%m-%d")
        pred_val = round(float(val), 2)
        margin = 1.28 * std_err  # ~80% confidence interval
        daily_series.append({
            "date": d_str,
            "predicted": pred_val,
            "lowerBound": round(max(0.0, pred_val - margin), 2),
            "upperBound": round(pred_val + margin, 2),
        })

    predicted_total = int(round(float(np.sum(future_daily))))
    avg_daily = round(float(np.mean(future_daily)), 2) if horizon_days > 0 else 0.0
    total_margin = int(round(1.28 * std_err * math.sqrt(horizon_days)))
    lower_bound = max(0, predicted_total - total_margin)
    upper_bound = predicted_total + total_margin

    # Độ tin cậy dựa trên WAPE (giới hạn 0.55 - 0.96)
    confidence = round(max(0.55, min(0.96, 1.0 - (best_metrics["wape"] / 150.0))), 2)

    # Tính các chỉ số tồn kho & đề xuất nhập hàng
    lead_time = int(sku_payload.get("leadTimeDays", 7))
    available_stock = int(sku_payload.get("availableStock", 0))
    incoming_stock = int(sku_payload.get("incomingStock", 0))

    safety_stock = max(2, int(math.ceil(1.65 * std_err * math.sqrt(max(1, lead_time)))))
    reorder_point = int(math.ceil(avg_daily * lead_time + safety_stock))

    # Chu kỳ nhập hàng: 30 ngày nhu cầu dự báo + tồn an toàn - tồn khả dụng - hàng đang về
    demand_30d = predicted_total if horizon_days == 30 else int(round(avg_daily * 30))
    raw_reorder_qty = demand_30d + safety_stock - available_stock - incoming_stock
    recommended_qty = max(0, int(math.ceil(raw_reorder_qty)))

    if available_stock <= 0:
        priority = "critical"
        reason = "SKU đã hết hàng khả dụng, cần nhập khẩn cấp."
    elif available_stock <= safety_stock:
        priority = "high"
        reason = f"Tồn khả dụng ({available_stock}) dưới mức an toàn ({safety_stock})."
    elif available_stock <= reorder_point:
        priority = "high"
        reason = f"Tồn khả dụng ({available_stock}) chạm điểm tái nhập ({reorder_point})."
    elif recommended_qty > 0:
        priority = "medium"
        reason = f"Dự báo 30 ngày cần {demand_30d} sản phẩm, đề xuất bổ sung thêm."
    else:
        priority = "low"
        reason = "Tồn kho hiện tại đáp ứng đủ nhu cầu dự báo."

    return {
        "sku": sku_payload["sku"],
        "model": best_model,
        "horizonDays": horizon_days,
        "predictedQuantity": predicted_total,
        "averageDailyDemand": avg_daily,
        "lowerBound": lower_bound,
        "upperBound": upper_bound,
        "confidence": confidence,
        "metrics": best_metrics,
        "comparison": {
            "exponential_smoothing": es_metrics,
            "random_forest": rf_metrics,
        },
        "dailySeries": daily_series,
        "inventory": {
            "safetyStock": safety_stock,
            "reorderPoint": reorder_point,
            "recommendedQuantity": recommended_qty,
            "priority": priority,
            "reason": reason,
        },
    }
