"""
Example client implementations for the Loan Prediction API
Demonstrates integration patterns in different scenarios
"""

# ============================================
# Example 1: Basic Python Client
# ============================================

import requests
import json

class LoanPredictionClient:
    """Simple Python client for Loan Prediction API"""
    
    def __init__(self, base_url="http://localhost:8000"):
        self.base_url = base_url
        
    def predict(self, loan_data):
        """Make a single prediction"""
        url = f"{self.base_url}/predict"
        response = requests.post(url, json=loan_data)
        response.raise_for_status()
        return response.json()
    
    def batch_predict(self, loan_applications):
        """Make multiple predictions"""
        url = f"{self.base_url}/batch-predict"
        response = requests.post(url, json=loan_applications)
        response.raise_for_status()
        return response.json()
    
    def health_check(self):
        """Check API health"""
        url = f"{self.base_url}/health"
        response = requests.get(url)
        return response.json()


# Usage Example
if __name__ == "__main__":
    client = LoanPredictionClient()
    
    # Check if API is running
    health = client.health_check()
    print(f"API Status: {health['status']}")
    
    # Make a prediction
    application = {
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
    
    result = client.predict(application)
    print(f"\nPrediction Result:")
    print(f"Status: {result['status']}")
    print(f"Confidence: {result['confidence']}%")
    print(f"Message: {result['message']}")


# ============================================
# Example 2: Django Integration
# ============================================

"""
# In your Django views.py

from django.shortcuts import render
from django.http import JsonResponse
import requests

def loan_prediction_view(request):
    if request.method == 'POST':
        # Get data from Django form
        loan_data = {
            'no_of_dependents': int(request.POST.get('no_of_dependents')),
            'education': request.POST.get('education'),
            'self_employed': request.POST.get('self_employed'),
            'income_annum': float(request.POST.get('income_annum')),
            'loan_amount': float(request.POST.get('loan_amount')),
            'loan_term': float(request.POST.get('loan_term')),
            'cibil_score': float(request.POST.get('cibil_score')),
            'residential_assets_value': float(request.POST.get('residential_assets_value')),
            'commercial_assets_value': float(request.POST.get('commercial_assets_value')),
            'luxury_assets_value': float(request.POST.get('luxury_assets_value')),
            'bank_asset_value': float(request.POST.get('bank_asset_value'))
        }
        
        # Call API
        try:
            response = requests.post('http://localhost:8000/predict', json=loan_data)
            result = response.json()
            return JsonResponse(result)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    
    return render(request, 'loan_form.html')
"""


# ============================================
# Example 3: Flask Integration
# ============================================

"""
# In your Flask app.py

from flask import Flask, request, jsonify, render_template
import requests

app = Flask(__name__)
API_URL = 'http://localhost:8000'

@app.route('/')
def index():
    return render_template('loan_form.html')

@app.route('/predict', methods=['POST'])
def predict_loan():
    try:
        # Get data from Flask request
        loan_data = request.json
        
        # Call the prediction API
        response = requests.post(f'{API_URL}/predict', json=loan_data)
        result = response.json()
        
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
"""


# ============================================
# Example 4: Async Client (Python)
# ============================================

"""
import aiohttp
import asyncio

class AsyncLoanClient:
    def __init__(self, base_url="http://localhost:8000"):
        self.base_url = base_url
    
    async def predict(self, session, loan_data):
        async with session.post(f"{self.base_url}/predict", json=loan_data) as response:
            return await response.json()
    
    async def predict_multiple(self, loan_applications):
        async with aiohttp.ClientSession() as session:
            tasks = [self.predict(session, app) for app in loan_applications]
            return await asyncio.gather(*tasks)

# Usage
async def main():
    client = AsyncLoanClient()
    
    applications = [
        {...},  # Application 1
        {...},  # Application 2
    ]
    
    results = await client.predict_multiple(applications)
    for i, result in enumerate(results):
        print(f"Application {i+1}: {result['status']}")

asyncio.run(main())
"""


# ============================================
# Example 5: Error Handling Best Practices
# ============================================

def predict_with_error_handling(loan_data):
    """Example of robust error handling"""
    try:
        response = requests.post(
            'http://localhost:8000/predict',
            json=loan_data,
            timeout=10  # Add timeout
        )
        
        # Check for HTTP errors
        response.raise_for_status()
        
        result = response.json()
        return {
            'success': True,
            'data': result
        }
        
    except requests.exceptions.Timeout:
        return {
            'success': False,
            'error': 'Request timeout - API took too long to respond'
        }
    
    except requests.exceptions.ConnectionError:
        return {
            'success': False,
            'error': 'Cannot connect to API - make sure it is running'
        }
    
    except requests.exceptions.HTTPError as e:
        return {
            'success': False,
            'error': f'HTTP error: {e.response.status_code}',
            'details': e.response.json() if e.response else None
        }
    
    except requests.exceptions.RequestException as e:
        return {
            'success': False,
            'error': f'Request failed: {str(e)}'
        }
    
    except ValueError as e:
        return {
            'success': False,
            'error': f'Invalid response format: {str(e)}'
        }


# ============================================
# Example 6: Validation Before API Call
# ============================================

def validate_loan_data(data):
    """Validate data before sending to API"""
    errors = []
    
    # Check required fields
    required_fields = [
        'no_of_dependents', 'education', 'self_employed',
        'income_annum', 'loan_amount', 'loan_term', 'cibil_score',
        'residential_assets_value', 'commercial_assets_value',
        'luxury_assets_value', 'bank_asset_value'
    ]
    
    for field in required_fields:
        if field not in data:
            errors.append(f"Missing required field: {field}")
    
    # Validate specific fields
    if data.get('no_of_dependents', -1) < 0:
        errors.append("Number of dependents must be >= 0")
    
    if data.get('education') not in ['Graduate', 'Not Graduate']:
        errors.append("Education must be 'Graduate' or 'Not Graduate'")
    
    if data.get('self_employed') not in ['Yes', 'No']:
        errors.append("Self employed must be 'Yes' or 'No'")
    
    cibil = data.get('cibil_score', 0)
    if not (300 <= cibil <= 900):
        errors.append("CIBIL score must be between 300 and 900")
    
    # Check positive values
    positive_fields = ['income_annum', 'loan_amount', 'loan_term']
    for field in positive_fields:
        if data.get(field, 0) <= 0:
            errors.append(f"{field} must be greater than 0")
    
    # Check non-negative values
    non_negative = [
        'residential_assets_value', 'commercial_assets_value',
        'luxury_assets_value', 'bank_asset_value'
    ]
    for field in non_negative:
        if data.get(field, -1) < 0:
            errors.append(f"{field} must be >= 0")
    
    return errors


def safe_predict(loan_data):
    """Make prediction with validation"""
    # Validate first
    errors = validate_loan_data(loan_data)
    if errors:
        return {
            'success': False,
            'error': 'Validation failed',
            'validation_errors': errors
        }
    
    # Make API call
    return predict_with_error_handling(loan_data)


# ============================================
# Example 7: Retry Logic
# ============================================

from time import sleep

def predict_with_retry(loan_data, max_retries=3, delay=1):
    """Make prediction with retry logic"""
    for attempt in range(max_retries):
        try:
            response = requests.post(
                'http://localhost:8000/predict',
                json=loan_data,
                timeout=10
            )
            response.raise_for_status()
            return {
                'success': True,
                'data': response.json(),
                'attempts': attempt + 1
            }
        except requests.exceptions.RequestException as e:
            if attempt < max_retries - 1:
                print(f"Attempt {attempt + 1} failed, retrying in {delay}s...")
                sleep(delay)
                delay *= 2  # Exponential backoff
            else:
                return {
                    'success': False,
                    'error': f'All {max_retries} attempts failed',
                    'last_error': str(e)
                }


# ============================================
# Example 8: Batch Processing with Progress
# ============================================

from tqdm import tqdm

def process_loan_applications_batch(applications, batch_size=10):
    """Process multiple applications with progress bar"""
    results = []
    
    for i in tqdm(range(0, len(applications), batch_size)):
        batch = applications[i:i + batch_size]
        
        try:
            response = requests.post(
                'http://localhost:8000/batch-predict',
                json=batch,
                timeout=30
            )
            response.raise_for_status()
            batch_results = response.json()['predictions']
            results.extend(batch_results)
            
        except Exception as e:
            print(f"Error processing batch {i//batch_size + 1}: {str(e)}")
            # Add error entries for this batch
            results.extend([{'error': str(e)} for _ in batch])
    
    return results


# ============================================
# Example 9: Caching Results
# ============================================

from functools import lru_cache
import hashlib

def hash_loan_data(data):
    """Create hash of loan data for caching"""
    data_str = json.dumps(data, sort_keys=True)
    return hashlib.md5(data_str.encode()).hexdigest()

# Simple in-memory cache
_cache = {}

def predict_with_cache(loan_data, cache_ttl=300):
    """Make prediction with caching (5 min TTL)"""
    import time
    
    # Create cache key
    cache_key = hash_loan_data(loan_data)
    
    # Check cache
    if cache_key in _cache:
        cached_result, timestamp = _cache[cache_key]
        if time.time() - timestamp < cache_ttl:
            print("Cache hit!")
            return cached_result
    
    # Make API call
    result = predict_with_error_handling(loan_data)
    
    # Store in cache
    if result['success']:
        _cache[cache_key] = (result, time.time())
    
    return result


# ============================================
# Example 10: Rate Limiting
# ============================================

import time
from collections import deque

class RateLimitedClient:
    """Client with rate limiting"""
    
    def __init__(self, base_url="http://localhost:8000", max_requests=10, time_window=60):
        self.base_url = base_url
        self.max_requests = max_requests
        self.time_window = time_window
        self.requests = deque()
    
    def _wait_if_needed(self):
        """Wait if rate limit reached"""
        now = time.time()
        
        # Remove old requests outside time window
        while self.requests and self.requests[0] < now - self.time_window:
            self.requests.popleft()
        
        # Wait if limit reached
        if len(self.requests) >= self.max_requests:
            sleep_time = self.time_window - (now - self.requests[0])
            if sleep_time > 0:
                print(f"Rate limit reached, waiting {sleep_time:.1f}s...")
                time.sleep(sleep_time)
                self._wait_if_needed()
    
    def predict(self, loan_data):
        """Make prediction with rate limiting"""
        self._wait_if_needed()
        self.requests.append(time.time())
        
        response = requests.post(f"{self.base_url}/predict", json=loan_data)
        return response.json()


# ============================================
# Example Usage of All Features
# ============================================

if __name__ == "__main__":
    print("Loan Prediction API Client Examples")
    print("=" * 50)
    
    sample_data = {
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
    
    # Example with validation and error handling
    print("\n1. Safe prediction with validation:")
    result = safe_predict(sample_data)
    print(json.dumps(result, indent=2))
    
    # Example with retry
    print("\n2. Prediction with retry logic:")
    result = predict_with_retry(sample_data)
    print(json.dumps(result, indent=2))
    
    # Example with caching
    print("\n3. Prediction with caching:")
    result1 = predict_with_cache(sample_data)
    result2 = predict_with_cache(sample_data)  # Should hit cache
    
    print("\nAll examples completed!")
