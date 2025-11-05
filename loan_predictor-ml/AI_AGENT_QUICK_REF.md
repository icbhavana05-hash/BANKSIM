# 🤖 AI AGENT QUICK REFERENCE CARD

## Tool Function: `predict_loan_approval`

### One-Line Description
Predicts loan approval/rejection with confidence score based on 11 financial parameters.

---

## 📋 REQUIRED PARAMETERS (All 11 mandatory)

```python
{
    "no_of_dependents": int,        # 0+
    "education": str,                # "Graduate" | "Not Graduate"
    "self_employed": str,            # "Yes" | "No"
    "income_annum": float,           # > 0
    "loan_amount": float,            # > 0
    "loan_term": float,              # > 0 (months)
    "cibil_score": float,            # 300-900
    "residential_assets_value": float,  # >= 0
    "commercial_assets_value": float,   # >= 0
    "luxury_assets_value": float,       # >= 0
    "bank_asset_value": float           # >= 0
}
```

---

## 🎯 API CALL

```python
import requests

response = requests.post(
    "http://localhost:8000/predict",
    json=parameters,
    timeout=10
)
result = response.json()
```

---

## 📤 RESPONSE FORMAT

```json
{
  "status": "Approved",              // or "Rejected"
  "confidence": 85.43,               // 0-100
  "approval_probability": 85.43,     // 0-100
  "rejection_probability": 14.57,    // 0-100
  "message": "✅ Loan Approved! (Confidence: 85.43%)"
}
```

---

## ⚠️ ERROR CODES

| Code | Meaning | Action |
|------|---------|--------|
| 200 | Success | Process result |
| 400 | Bad request | Check input format |
| 422 | Validation error | Fix parameter values |
| 503 | Model not loaded | Service unavailable |
| 500 | Server error | Retry |

---

## 🔥 COPY-PASTE CODE

### Minimal Implementation
```python
import requests

def predict_loan(data):
    try:
        r = requests.post("http://localhost:8000/predict", json=data, timeout=10)
        return r.json() if r.status_code == 200 else {"error": r.status_code}
    except:
        return {"error": "Connection failed"}
```

### With Error Handling
```python
def predict_loan_safe(data):
    try:
        r = requests.post("http://localhost:8000/predict", json=data, timeout=10)
        if r.status_code == 200:
            result = r.json()
            return f"Status: {result['status']}, Confidence: {result['confidence']}%"
        elif r.status_code == 422:
            return "Invalid data provided"
        elif r.status_code == 503:
            return "Service unavailable"
        else:
            return f"Error: {r.status_code}"
    except requests.Timeout:
        return "Request timeout"
    except requests.ConnectionError:
        return "Cannot connect to API"
    except Exception as e:
        return f"Error: {str(e)}"
```

---

## 📝 SAMPLE DATA

### High Approval
```json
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

### Low Approval
```json
{
  "no_of_dependents": 5,
  "education": "Not Graduate",
  "self_employed": "Yes",
  "income_annum": 2000000,
  "loan_amount": 10000000,
  "loan_term": 48,
  "cibil_score": 450,
  "residential_assets_value": 0,
  "commercial_assets_value": 0,
  "luxury_assets_value": 0,
  "bank_asset_value": 100000
}
```

---

## 🎭 NATURAL LANGUAGE MAPPING

When user says → Extract parameter:
- "I have 2 kids" → `no_of_dependents: 2`
- "I graduated from college" → `education: "Graduate"`
- "I work for a company" → `self_employed: "No"`
- "I make 9.6 million a year" → `income_annum: 9600000`
- "I need 30 million rupees" → `loan_amount: 30000000`
- "For one year" / "12 months" → `loan_term: 12`
- "My credit score is 778" → `cibil_score: 778`
- "House worth 2.4M" → `residential_assets_value: 2400000`
- "Shop worth 17M" → `commercial_assets_value: 17000000`
- "Car and jewelry 22M" → `luxury_assets_value: 22000000`
- "Bank savings 8M" → `bank_asset_value: 8000000`

---

## ⚡ PERFORMANCE

- **Average response:** 100-300ms
- **Timeout:** Set to 10 seconds
- **Concurrent calls:** Supported
- **Batch endpoint:** `/batch-predict` for multiple

---

## 🎯 WHEN TO USE

✅ User asks "Will my loan be approved?"  
✅ User wants to check eligibility  
✅ Processing loan applications  
✅ Financial advisory chatbot  
✅ Automated loan screening  

❌ Don't use for actual loan approval (this is a prediction only)  
❌ Don't use without all 11 parameters  

---

## 🔧 LANGCHAIN TOOL

```python
from langchain.tools import BaseTool

class LoanTool(BaseTool):
    name = "predict_loan_approval"
    description = "Predicts loan approval. Needs 11 parameters."
    
    def _run(self, **kwargs) -> str:
        r = requests.post("http://localhost:8000/predict", json=kwargs)
        result = r.json()
        return f"{result['status']} ({result['confidence']}% confidence)"
```

---

## 🎤 VOICE ASSISTANT FORMAT

```python
def voice_response(result):
    if result['status'] == 'Approved':
        return (
            f"Good news! Your loan is likely to be approved. "
            f"The system predicts approval with {result['confidence']:.0f} percent confidence."
        )
    else:
        return (
            f"Unfortunately, your loan may be rejected. "
            f"The system predicts rejection with {result['confidence']:.0f} percent confidence."
        )
```

---

## 🐛 DEBUG CHECKLIST

- [ ] API running? (`curl http://localhost:8000/health`)
- [ ] All 11 fields provided?
- [ ] Correct field names (case-sensitive)?
- [ ] Values in valid ranges?
- [ ] Education = "Graduate" or "Not Graduate" (exact)?
- [ ] Self-employed = "Yes" or "No" (exact)?
- [ ] CIBIL score between 300-900?
- [ ] All numbers > 0 except assets (>= 0)?
- [ ] Timeout set? (10 seconds recommended)

---

## 📞 RESOURCES

- **Full Guide:** `AI_AGENT_INTEGRATION_GUIDE.md`
- **API Docs:** http://localhost:8000/docs
- **Test:** `python test_api.py`
- **Examples:** `integration_examples.py`

---

## 🚀 START API

```powershell
python api.py
```

Then visit: http://localhost:8000/docs

---

**READY TO INTEGRATE! 🎉**

Copy the code above and start predicting loan approvals in your AI agent.
