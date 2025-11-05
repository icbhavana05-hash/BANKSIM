"""
Separate script to train the loan prediction model
Run this before starting the API
"""
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.metrics import classification_report, accuracy_score
import tensorflow as tf
from tensorflow.keras import layers, models
import joblib
import os

def train_model():
    """Train and save the Neural Network model"""
    
    print("🔄 Training new Neural Network model...")

    # Load data
    df = pd.read_csv("loan_approval_dataset.csv")
    df.columns = df.columns.str.strip()
    for col in df.select_dtypes(include=['object']).columns:
        df[col] = df[col].str.strip()

    # Prepare data
    df = df.drop(columns=["loan_id"])
    X = df.drop(columns=["loan_status"])
    y = df["loan_status"].map({'Approved': 1, 'Rejected': 0})

    # Define column types
    categorical_cols = ["education", "self_employed"]
    numeric_cols = [c for c in X.columns if c not in categorical_cols]

    # Create preprocessor
    preprocessor = ColumnTransformer([
        ("num", StandardScaler(), numeric_cols),
        ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_cols)
    ])

    # Fit and transform
    X_preprocessed = preprocessor.fit_transform(X)
    joblib.dump(preprocessor, "loan_preprocessor.pkl")
    print("💾 Preprocessor saved as loan_preprocessor.pkl")

    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X_preprocessed, y, test_size=0.2, random_state=42, stratify=y
    )

    # Handle class imbalance
    neg, pos = np.bincount(y_train)
    total = neg + pos
    weight_for_0 = (1 / neg) * (total / 2.0)
    weight_for_1 = (1 / pos) * (total / 2.0)
    class_weights = {0: weight_for_0, 1: weight_for_1}

    # Build Neural Network
    model = models.Sequential([
        layers.Input(shape=(X_train.shape[1],)),
        layers.Dense(32, activation='relu'),
        layers.Dropout(0.2),
        layers.Dense(16, activation='relu'),
        layers.Dense(1, activation='sigmoid')
    ])

    model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])

    # Train model
    print("\n🚀 Training model...")
    history = model.fit(
        X_train, y_train,
        epochs=40,
        batch_size=32,
        validation_data=(X_test, y_test),
        class_weight=class_weights,
        verbose=1
    )

    # Evaluate
    y_pred = (model.predict(X_test) > 0.5).astype(int)
    accuracy = accuracy_score(y_test, y_pred)
    
    print("\n" + "="*50)
    print(f"✅ Test Accuracy: {accuracy:.4f}")
    print("="*50)
    print("\n📊 Classification Report:")
    print(classification_report(y_test, y_pred, target_names=["Rejected", "Approved"]))

    # Save model
    model.save("loan_nn_model.h5")
    print("\n💾 Model saved as loan_nn_model.h5")
    print("✅ Training complete! You can now start the API server.")

if __name__ == "__main__":
    if os.path.exists("loan_nn_model.h5") and os.path.exists("loan_preprocessor.pkl"):
        response = input("⚠️  Model files already exist. Do you want to retrain? (yes/no): ")
        if response.lower() not in ['yes', 'y']:
            print("❌ Training cancelled.")
            exit(0)
    
    train_model()
