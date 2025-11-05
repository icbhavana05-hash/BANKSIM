# 🎨 Visual Integration Guide

## Architecture Overview

```
┌─────────────────────┐
│   Your Web App      │
│  (Frontend/Backend) │
└──────────┬──────────┘
           │ HTTP POST
           │ JSON Request
           ▼
┌─────────────────────┐
│   FastAPI Server    │
│   (localhost:8000)  │
├─────────────────────┤
│  • /predict         │
│  • /batch-predict   │
│  • /health          │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Neural Network     │
│  Model (TensorFlow) │
└─────────────────────┘
           │
           ▼
┌─────────────────────┐
│   JSON Response     │
│   (Approved/        │
│    Rejected)        │
└─────────────────────┘
```

---

## Request/Response Flow

### 1️⃣ Your Web App → API

```
POST http://localhost:8000/predict
Content-Type: application/json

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
}
```

### 2️⃣ API → Your Web App

```
HTTP 200 OK
Content-Type: application/json

{
  "status": "Approved",
  "confidence": 85.43,
  "approval_probability": 85.43,
  "rejection_probability": 14.57,
  "message": "✅ Loan Approved! (Confidence: 85.43%)"
}
```

---

## Integration Patterns

### Pattern 1: Direct Frontend Integration

```
┌──────────────┐
│   Browser    │
│  JavaScript  │
└──────┬───────┘
       │ fetch/axios
       │
       ▼
   Loan API
```

**Use Case:** Simple web apps, demos, prototypes

**Example:**
```javascript
fetch('http://localhost:8000/predict', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(loanData)
})
.then(response => response.json())
.then(result => console.log(result));
```

---

### Pattern 2: Backend Proxy

```
┌──────────────┐
│   Browser    │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Your Backend │
│ (Django/     │
│  Flask/Node) │
└──────┬───────┘
       │
       ▼
   Loan API
```

**Use Case:** Production apps, need authentication, rate limiting

**Benefits:**
- Hide API endpoint from frontend
- Add authentication/authorization
- Implement caching
- Rate limiting
- Logging

---

### Pattern 3: Microservices

```
┌──────────────┐     ┌──────────────┐
│   Frontend   │────▶│  API Gateway │
└──────────────┘     └──────┬───────┘
                            │
                ┌───────────┼───────────┐
                ▼           ▼           ▼
          ┌─────────┐ ┌─────────┐ ┌─────────┐
          │ User    │ │ Loan    │ │ Other   │
          │ Service │ │ API     │ │ Services│
          └─────────┘ └─────────┘ └─────────┘
```

**Use Case:** Large applications, multiple services

---

## Common Integration Scenarios

### Scenario 1: React Application

```jsx
// LoanForm.jsx
import { useState } from 'react';

function LoanForm() {
  const [result, setResult] = useState(null);
  
  const handleSubmit = async (formData) => {
    const response = await fetch('http://localhost:8000/predict', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(formData)
    });
    
    const data = await response.json();
    setResult(data);
  };
  
  return (
    <div>
      {/* Form components */}
      {result && (
        <div className={result.status.toLowerCase()}>
          <h3>{result.message}</h3>
          <p>Confidence: {result.confidence}%</p>
        </div>
      )}
    </div>
  );
}
```

---

### Scenario 2: Django Backend

```python
# views.py
from django.http import JsonResponse
import requests

def predict_loan(request):
    if request.method == 'POST':
        loan_data = request.POST.dict()
        
        response = requests.post(
            'http://localhost:8000/predict',
            json=loan_data
        )
        
        return JsonResponse(response.json())
```

---

### Scenario 3: Node.js/Express

```javascript
// server.js
const express = require('express');
const axios = require('axios');

app.post('/api/predict', async (req, res) => {
  try {
    const response = await axios.post(
      'http://localhost:8000/predict',
      req.body
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

---

## Error Handling Flow

```
┌──────────────────────┐
│  Make API Request    │
└──────────┬───────────┘
           │
           ▼
    ┌──────────────┐
    │ Response OK? │
    └──┬────────┬──┘
       │ Yes    │ No
       ▼        ▼
   ┌───────┐ ┌──────────────┐
   │Success│ │ Check Status │
   └───────┘ └──┬───────────┘
               │
      ┌────────┼────────┬──────────┐
      ▼        ▼        ▼          ▼
   ┌────┐  ┌────┐  ┌─────┐   ┌─────┐
   │400 │  │422 │  │ 503 │   │ 500 │
   │Bad │  │Val │  │Model│   │Error│
   │Req │  │Err │  │ Not │   │     │
   └────┘  └────┘  └─────┘   └─────┘
```

**Error Handling Code:**
```javascript
try {
  const response = await fetch(API_URL, {...});
  
  if (!response.ok) {
    if (response.status === 400) {
      // Handle bad request
    } else if (response.status === 422) {
      // Handle validation error
    } else if (response.status === 503) {
      // Model not loaded
    }
  }
  
  const data = await response.json();
  // Handle success
  
} catch (error) {
  // Handle network error
}
```

---

## Data Flow Diagram

```
User Input Form
      │
      ▼
┌─────────────────────────────────┐
│ Collect Form Data               │
│ • no_of_dependents: 2           │
│ • education: "Graduate"         │
│ • self_employed: "No"           │
│ • income_annum: 9600000         │
│ • ... (other fields)            │
└─────────────┬───────────────────┘
              │
              ▼
┌─────────────────────────────────┐
│ Validate Data (Optional)        │
│ • Check required fields         │
│ • Check value ranges            │
│ • Check data types              │
└─────────────┬───────────────────┘
              │
              ▼
┌─────────────────────────────────┐
│ Send HTTP POST Request          │
│ URL: /predict                   │
│ Method: POST                    │
│ Content-Type: application/json  │
└─────────────┬───────────────────┘
              │
              ▼
┌─────────────────────────────────┐
│ API Validates Input             │
│ (Pydantic validation)           │
└─────────────┬───────────────────┘
              │
              ▼
┌─────────────────────────────────┐
│ Preprocess Data                 │
│ • Standardize numeric values    │
│ • One-hot encode categoricals   │
└─────────────┬───────────────────┘
              │
              ▼
┌─────────────────────────────────┐
│ Neural Network Prediction       │
│ • Forward pass                  │
│ • Get probability score         │
└─────────────┬───────────────────┘
              │
              ▼
┌─────────────────────────────────┐
│ Format Response                 │
│ • Determine status              │
│ • Calculate confidence          │
│ • Create message                │
└─────────────┬───────────────────┘
              │
              ▼
┌─────────────────────────────────┐
│ Return JSON Response            │
│ {                               │
│   "status": "Approved",         │
│   "confidence": 85.43,          │
│   ...                           │
│ }                               │
└─────────────┬───────────────────┘
              │
              ▼
┌─────────────────────────────────┐
│ Display Result to User          │
│ • Show approval status          │
│ • Show confidence score         │
│ • Show probabilities            │
└─────────────────────────────────┘
```

---

## Deployment Patterns

### Development (Current)

```
┌──────────────────┐
│  Your Machine    │
│                  │
│  localhost:8000  │
│  (API Server)    │
│                  │
│  localhost:3000  │
│  (Your Web App)  │
└──────────────────┘
```

### Production - Same Server

```
┌────────────────────────┐
│   Production Server    │
│                        │
│  nginx (Port 80/443)   │
│         │              │
│    ┌────┼────┐         │
│    ▼    ▼    ▼         │
│  Web  API  Static      │
│  App  :8000 Files      │
└────────────────────────┘
```

### Production - Separate Servers

```
┌─────────────┐      ┌─────────────┐
│  Web Server │      │  API Server │
│             │      │             │
│  youapp.com │─────▶│ api.app.com │
│             │      │             │
│  Port 443   │      │  Port 8000  │
└─────────────┘      └─────────────┘
```

### Production - Load Balanced

```
        ┌─────────────┐
        │Load Balancer│
        └──────┬──────┘
               │
    ┌──────────┼──────────┐
    ▼          ▼          ▼
┌────────┐ ┌────────┐ ┌────────┐
│ API #1 │ │ API #2 │ │ API #3 │
│ :8000  │ │ :8000  │ │ :8000  │
└────────┘ └────────┘ └────────┘
```

---

## Testing Flow

```
1. Start API Server
   │
   ▼
2. Test Health Endpoint
   GET /health
   │
   ▼
3. Test Single Prediction
   POST /predict (with sample data)
   │
   ▼
4. Test Batch Prediction
   POST /batch-predict (with multiple)
   │
   ▼
5. Test Error Handling
   POST /predict (with invalid data)
   │
   ▼
6. Integration Testing
   Test from your web app
```

---

## Security Layers (Production)

```
┌─────────────────────────────────────┐
│ 1. HTTPS/TLS Encryption             │
├─────────────────────────────────────┤
│ 2. API Key Authentication           │
├─────────────────────────────────────┤
│ 3. Rate Limiting                    │
├─────────────────────────────────────┤
│ 4. Input Validation                 │
├─────────────────────────────────────┤
│ 5. CORS Configuration               │
├─────────────────────────────────────┤
│ 6. Request Logging                  │
└─────────────────────────────────────┘
```

---

## Quick Reference Card

### API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/` | GET | API info |
| `/health` | GET | Health check |
| `/predict` | POST | Single prediction |
| `/batch-predict` | POST | Multiple predictions |
| `/docs` | GET | Swagger docs |

### Response Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 400 | Bad request |
| 422 | Validation error |
| 503 | Model not loaded |
| 500 | Server error |

### Required Fields

```
✓ no_of_dependents (int, ≥0)
✓ education (string: "Graduate"/"Not Graduate")
✓ self_employed (string: "Yes"/"No")
✓ income_annum (float, >0)
✓ loan_amount (float, >0)
✓ loan_term (float, >0)
✓ cibil_score (float, 300-900)
✓ residential_assets_value (float, ≥0)
✓ commercial_assets_value (float, ≥0)
✓ luxury_assets_value (float, ≥0)
✓ bank_asset_value (float, ≥0)
```

---

**For detailed code examples, see `integration_examples.py`**
**For complete documentation, see `README.md`**
**For quick setup, see `QUICKSTART.md`**
