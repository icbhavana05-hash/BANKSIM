"""
Simple test script to verify the API is working
"""
import requests
import json

API_BASE_URL = "http://localhost:8000"

def test_health():
    """Test health check endpoint"""
    print("Testing /health endpoint...")
    response = requests.get(f"{API_BASE_URL}/health")
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}\n")

def test_single_prediction():
    """Test single loan prediction"""
    print("Testing /predict endpoint...")
    
    loan_data = {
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
    
    response = requests.post(f"{API_BASE_URL}/predict", json=loan_data)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}\n")

def test_batch_prediction():
    """Test batch prediction"""
    print("Testing /batch-predict endpoint...")
    
    loan_applications = [
        {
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
        },
        {
            "no_of_dependents": 0,
            "education": "Not Graduate",
            "self_employed": "Yes",
            "income_annum": 3000000,
            "loan_amount": 5000000,
            "loan_term": 24,
            "cibil_score": 650,
            "residential_assets_value": 1000000,
            "commercial_assets_value": 0,
            "luxury_assets_value": 0,
            "bank_asset_value": 500000
        }
    ]
    
    response = requests.post(f"{API_BASE_URL}/batch-predict", json=loan_applications)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}\n")

def test_invalid_data():
    """Test with invalid data to check error handling"""
    print("Testing error handling with invalid data...")
    
    invalid_data = {
        "no_of_dependents": -1,  # Invalid: negative
        "education": "Graduate",
        "self_employed": "No",
        "income_annum": 9600000,
        "loan_amount": 29900000,
        "loan_term": 12,
        "cibil_score": 250,  # Invalid: below 300
        "residential_assets_value": 2400000,
        "commercial_assets_value": 17600000,
        "luxury_assets_value": 22700000,
        "bank_asset_value": 8000000
    }
    
    response = requests.post(f"{API_BASE_URL}/predict", json=invalid_data)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}\n")

if __name__ == "__main__":
    print("="*60)
    print("Loan Prediction API Test Suite")
    print("="*60 + "\n")
    
    try:
        # Test 1: Health check
        test_health()
        
        # Test 2: Single prediction
        test_single_prediction()
        
        # Test 3: Batch prediction
        test_batch_prediction()
        
        # Test 4: Error handling
        test_invalid_data()
        
        print("="*60)
        print("All tests completed!")
        print("="*60)
        
    except requests.exceptions.ConnectionError:
        print("❌ Error: Could not connect to API server.")
        print("Please make sure the API is running at http://localhost:8000")
        print("Run: python api.py")
    except Exception as e:
        print(f"❌ Error: {str(e)}")
