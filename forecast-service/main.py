from typing import List, Optional
from fastapi import FastAPI
from pydantic import BaseModel

from models import forecast_sku

app = FastAPI(
    title="Atelier Fashion AI Forecast Service",
    description="Dịch vụ dự báo nhu cầu theo SKU bằng Exponential Smoothing & Random Forest",
    version="1.0.0",
)


class DailySale(BaseModel):
    date: str
    quantity: float


class SkuInput(BaseModel):
    sku: str
    availableStock: int = 0
    incomingStock: int = 0
    leadTimeDays: int = 7
    salesHistory: List[DailySale] = []


class PredictRequest(BaseModel):
    horizonDays: int = 30
    skus: List[SkuInput]


@app.get("/health")
def health_check():
    return {"status": "online", "service": "forecast-service", "models": ["exponential_smoothing", "random_forest"]}


@app.post("/predict")
def predict_demand(payload: PredictRequest):
    results = []
    for item in payload.skus:
        res = forecast_sku(item.model_dump(), horizon_days=payload.horizonDays)
        results.append(res)

    avg_mae = round(sum(r["metrics"]["mae"] for r in results) / len(results), 3) if results else 0.0
    avg_rmse = round(sum(r["metrics"]["rmse"] for r in results) / len(results), 3) if results else 0.0
    avg_mape = round(sum(r["metrics"]["mape"] for r in results) / len(results), 2) if results else 0.0
    avg_wape = round(sum(r["metrics"]["wape"] for r in results) / len(results), 2) if results else 0.0

    return {
        "success": True,
        "horizonDays": payload.horizonDays,
        "skuCount": len(results),
        "summaryMetrics": {
            "mae": avg_mae,
            "rmse": avg_rmse,
            "mape": avg_mape,
            "wape": avg_wape,
        },
        "results": results,
    }
