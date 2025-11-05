from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, validator
import pandas as pd
import numpy as np
import tensorflow as tf
import joblib
import os
from typing import Optional

# Initialize FastAPI app
app = FastAPI(
    title="Loan Prediction API",
    description="API for predicting loan approval status using Neural Network",
    version="1.0.0"
)

# Add CORS middleware to allow requests from web apps
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model and preprocessor at startup
model = None
preprocessor = None

@app.on_event("startup")
async def load_model():
    global model, preprocessor
    try:
        if not os.path.exists("loan_nn_model.h5"):
            raise FileNotFoundError("Model file 'loan_nn_model.h5' not found. Please train the model first.")
        if not os.path.exists("loan_preprocessor.pkl"):
            raise FileNotFoundError("Preprocessor file 'loan_preprocessor.pkl' not found. Please train the model first.")
        
        model = tf.keras.models.load_model("loan_nn_model.h5")
        preprocessor = joblib.load("loan_preprocessor.pkl")
        print("✅ Model and preprocessor loaded successfully")
    except Exception as e:
        print(f"❌ Error loading model: {str(e)}")
        raise

# Define request schema
class LoanRequest(BaseModel):
    no_of_dependents: int = Field(..., ge=0, description="Number of dependents (0 or more)")
    education: str = Field(..., description="Education level: 'Graduate' or 'Not Graduate'")
    self_employed: str = Field(..., description="Self-employment status: 'Yes' or 'No'")
    income_annum: float = Field(..., gt=0, description="Annual income in ₹")
    loan_amount: float = Field(..., gt=0, description="Requested loan amount in ₹")
    loan_term: float = Field(..., gt=0, description="Loan term in months")
    cibil_score: float = Field(..., ge=300, le=900, description="CIBIL score (300-900)")
    residential_assets_value: float = Field(..., ge=0, description="Value of residential assets in ₹")
    commercial_assets_value: float = Field(..., ge=0, description="Value of commercial assets in ₹")
    luxury_assets_value: float = Field(..., ge=0, description="Value of luxury assets in ₹")
    bank_asset_value: float = Field(..., ge=0, description="Bank asset value in ₹")

    @validator('education')
    def validate_education(cls, v):
        v = v.strip().capitalize()
        if v not in ['Graduate', 'Not Graduate']:
            raise ValueError("Education must be 'Graduate' or 'Not Graduate'")
        return v

    @validator('self_employed')
    def validate_self_employed(cls, v):
        v = v.strip().capitalize()
        if v not in ['Yes', 'No']:
            raise ValueError("Self employed must be 'Yes' or 'No'")
        return v

    class Config:
        schema_extra = {
            "example": {
                "no_of_dependents": 2,
                "education": "Graduate",
                "self_employed": "No",
                "income_annum": 9600000,
                "loan_amount": 29900000,
                "loan_term": 12,
                "cibil_score": 778,
                "residential_assets_value": 2400000,
                "commercial_assets_value": 17600000,
                "luxury_assets_value": 22700000,
                "bank_asset_value": 8000000
            }
        }

# Define response schema
class LoanResponse(BaseModel):
    status: str = Field(..., description="Prediction status: 'Approved' or 'Rejected'")
    confidence: float = Field(..., description="Confidence percentage (0-100)")
    approval_probability: float = Field(..., description="Approval probability percentage (0-100)")
    rejection_probability: float = Field(..., description="Rejection probability percentage (0-100)")
    message: str = Field(..., description="Human-readable result message")

    class Config:
        schema_extra = {
            "example": {
                "status": "Approved",
                "confidence": 85.43,
                "approval_probability": 85.43,
                "rejection_probability": 14.57,
                "message": "✅ Loan Approved! (Confidence: 85.43%)"
            }
        }

@app.get("/")
async def root():
    """Root endpoint - API information"""
    return {
        "message": "Loan Prediction API",
        "version": "1.0.0",
        "status": "active",
        "endpoints": {
            "predict": "/predict",
            "health": "/health",
            "docs": "/docs"
        }
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    model_loaded = model is not None
    preprocessor_loaded = preprocessor is not None
    return {
        "status": "healthy" if (model_loaded and preprocessor_loaded) else "unhealthy",
        "model_loaded": model_loaded,
        "preprocessor_loaded": preprocessor_loaded
    }

@app.post("/predict", response_model=LoanResponse)
async def predict_loan(loan_data: LoanRequest):
    """
    Predict loan approval status based on applicant details
    
    Returns prediction with confidence scores
    """
    try:
        # Check if model is loaded
        if model is None or preprocessor is None:
            raise HTTPException(
                status_code=503,
                detail="Model not loaded. Please contact administrator."
            )

        # Convert request to DataFrame
        input_df = pd.DataFrame([{
            "no_of_dependents": loan_data.no_of_dependents,
            "education": loan_data.education,
            "self_employed": loan_data.self_employed,
            "income_annum": loan_data.income_annum,
            "loan_amount": loan_data.loan_amount,
            "loan_term": loan_data.loan_term,
            "cibil_score": loan_data.cibil_score,
            "residential_assets_value": loan_data.residential_assets_value,
            "commercial_assets_value": loan_data.commercial_assets_value,
            "luxury_assets_value": loan_data.luxury_assets_value,
            "bank_asset_value": loan_data.bank_asset_value
        }])

        # Preprocess and predict
        input_processed = preprocessor.transform(input_df)
        pred_proba = float(model.predict(input_processed, verbose=0)[0][0])
        prediction = 1 if pred_proba >= 0.5 else 0

        # Prepare response
        status = "Approved" if prediction == 1 else "Rejected"
        confidence = pred_proba * 100 if prediction == 1 else (1 - pred_proba) * 100
        approval_prob = pred_proba * 100
        rejection_prob = (1 - pred_proba) * 100

        message = f"✅ Loan {status}! (Confidence: {confidence:.2f}%)"

        return LoanResponse(
            status=status,
            confidence=round(confidence, 2),
            approval_probability=round(approval_prob, 2),
            rejection_probability=round(rejection_prob, 2),
            message=message
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction error: {str(e)}"
        )

@app.post("/batch-predict")
async def batch_predict(loan_requests: list[LoanRequest]):
    """
    Predict loan approval for multiple applications at once
    
    Returns list of predictions
    """
    try:
        if model is None or preprocessor is None:
            raise HTTPException(
                status_code=503,
                detail="Model not loaded. Please contact administrator."
            )

        results = []
        for loan_data in loan_requests:
            # Convert to DataFrame
            input_df = pd.DataFrame([{
                "no_of_dependents": loan_data.no_of_dependents,
                "education": loan_data.education,
                "self_employed": loan_data.self_employed,
                "income_annum": loan_data.income_annum,
                "loan_amount": loan_data.loan_amount,
                "loan_term": loan_data.loan_term,
                "cibil_score": loan_data.cibil_score,
                "residential_assets_value": loan_data.residential_assets_value,
                "commercial_assets_value": loan_data.commercial_assets_value,
                "luxury_assets_value": loan_data.luxury_assets_value,
                "bank_asset_value": loan_data.bank_asset_value
            }])

            # Predict
            input_processed = preprocessor.transform(input_df)
            pred_proba = float(model.predict(input_processed, verbose=0)[0][0])
            prediction = 1 if pred_proba >= 0.5 else 0

            status = "Approved" if prediction == 1 else "Rejected"
            confidence = pred_proba * 100 if prediction == 1 else (1 - pred_proba) * 100

            results.append({
                "status": status,
                "confidence": round(confidence, 2),
                "approval_probability": round(pred_proba * 100, 2),
                "rejection_probability": round((1 - pred_proba) * 100, 2),
                "message": f"✅ Loan {status}! (Confidence: {confidence:.2f}%)"
            })

        return {"predictions": results, "count": len(results)}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Batch prediction error: {str(e)}"
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
