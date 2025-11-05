# 🤖 AI Agent Integration Guide - Loan Prediction API

## For AI Agents, Chatbots, and Autonomous Systems

This guide explains how to integrate the Loan Prediction API as a feature/tool in AI agents, LLM-based systems, and autonomous applications.

---

## 📋 Overview

**Feature Name:** `predict_loan_approval`  
**Purpose:** Predict whether a loan application will be approved or rejected  
**Input:** Loan application parameters  
**Output:** Approval status with confidence scores  
**API Endpoint:** `http://localhost:8000/predict`  
**Method:** POST  
**Content-Type:** application/json

---

## 🎯 Use Cases for AI Agents

1. **Chatbot Assistant** - Answer "Will my loan be approved?"
2. **Financial Advisor Bot** - Provide loan recommendations
3. **Document Processing Agent** - Extract data from forms and predict approval
4. **Voice Assistant** - Process spoken loan queries
5. **Multi-Agent System** - One agent specializes in loan predictions
6. **Autonomous Financial Service** - Automated loan pre-screening

---

## 🛠️ Function Definition for AI Agents

### MCP (Model Context Protocol) Tool Definition

```json
{
  "name": "predict_loan_approval",
  "description": "Predicts whether a loan application will be approved or rejected based on applicant's financial details. Returns approval status, confidence score, and probability percentages.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "no_of_dependents": {
        "type": "integer",
        "description": "Number of dependents (family members dependent on applicant)",
        "minimum": 0
      },
      "education": {
        "type": "string",
        "description": "Education level of applicant",
        "enum": ["Graduate", "Not Graduate"]
      },
      "self_employed": {
        "type": "string",
        "description": "Whether applicant is self-employed",
        "enum": ["Yes", "No"]
      },
      "income_annum": {
        "type": "number",
        "description": "Annual income in Rupees (₹)",
        "minimum": 0
      },
      "loan_amount": {
        "type": "number",
        "description": "Requested loan amount in Rupees (₹)",
        "minimum": 0
      },
      "loan_term": {
        "type": "number",
        "description": "Loan term duration in months",
        "minimum": 0
      },
      "cibil_score": {
        "type": "number",
        "description": "CIBIL credit score (300-900). Higher is better.",
        "minimum": 300,
        "maximum": 900
      },
      "residential_assets_value": {
        "type": "number",
        "description": "Total value of residential properties owned in Rupees (₹)",
        "minimum": 0
      },
      "commercial_assets_value": {
        "type": "number",
        "description": "Total value of commercial properties owned in Rupees (₹)",
        "minimum": 0
      },
      "luxury_assets_value": {
        "type": "number",
        "description": "Total value of luxury assets (cars, jewelry, etc.) in Rupees (₹)",
        "minimum": 0
      },
      "bank_asset_value": {
        "type": "number",
        "description": "Total value of bank assets (savings, deposits, etc.) in Rupees (₹)",
        "minimum": 0
      }
    },
    "required": [
      "no_of_dependents",
      "education",
      "self_employed",
      "income_annum",
      "loan_amount",
      "loan_term",
      "cibil_score",
      "residential_assets_value",
      "commercial_assets_value",
      "luxury_assets_value",
      "bank_asset_value"
    ]
  }
}
```

---

## 🔧 OpenAI Function Calling Format

```json
{
  "name": "predict_loan_approval",
  "description": "Predicts loan approval status based on applicant's financial information. Use this when user asks about loan eligibility, approval chances, or wants to check if their loan will be approved.",
  "parameters": {
    "type": "object",
    "properties": {
      "no_of_dependents": {
        "type": "integer",
        "description": "Number of dependents"
      },
      "education": {
        "type": "string",
        "enum": ["Graduate", "Not Graduate"],
        "description": "Education level"
      },
      "self_employed": {
        "type": "string",
        "enum": ["Yes", "No"],
        "description": "Self-employment status"
      },
      "income_annum": {
        "type": "number",
        "description": "Annual income in ₹"
      },
      "loan_amount": {
        "type": "number",
        "description": "Requested loan amount in ₹"
      },
      "loan_term": {
        "type": "number",
        "description": "Loan term in months"
      },
      "cibil_score": {
        "type": "number",
        "description": "CIBIL score (300-900)"
      },
      "residential_assets_value": {
        "type": "number",
        "description": "Residential property value in ₹"
      },
      "commercial_assets_value": {
        "type": "number",
        "description": "Commercial property value in ₹"
      },
      "luxury_assets_value": {
        "type": "number",
        "description": "Luxury assets value in ₹"
      },
      "bank_asset_value": {
        "type": "number",
        "description": "Bank assets value in ₹"
      }
    },
    "required": [
      "no_of_dependents",
      "education",
      "self_employed",
      "income_annum",
      "loan_amount",
      "loan_term",
      "cibil_score",
      "residential_assets_value",
      "commercial_assets_value",
      "luxury_assets_value",
      "bank_asset_value"
    ]
  }
}
```

---

## 📝 Parameter Details & Validation

### Required Parameters (All 11 fields mandatory)

| Parameter | Type | Range/Values | Description | Example |
|-----------|------|--------------|-------------|---------|
| `no_of_dependents` | integer | ≥ 0 | Number of family members dependent on applicant | `2` |
| `education` | string | "Graduate" or "Not Graduate" | Highest education level | `"Graduate"` |
| `self_employed` | string | "Yes" or "No" | Self-employment status | `"No"` |
| `income_annum` | number | > 0 | Annual income in Rupees | `9600000` |
| `loan_amount` | number | > 0 | Requested loan amount in Rupees | `29900000` |
| `loan_term` | number | > 0 | Loan duration in months | `12` |
| `cibil_score` | number | 300-900 | Credit score (higher is better) | `778` |
| `residential_assets_value` | number | ≥ 0 | Value of owned residential properties | `2400000` |
| `commercial_assets_value` | number | ≥ 0 | Value of owned commercial properties | `17600000` |
| `luxury_assets_value` | number | ≥ 0 | Value of luxury items (cars, jewelry) | `22700000` |
| `bank_asset_value` | number | ≥ 0 | Bank deposits, savings, etc. | `8000000` |

### Parameter Notes for AI Agents

1. **Currency:** All monetary values are in Indian Rupees (₹)
2. **CIBIL Score:** Indian credit score system (300=poor, 900=excellent)
3. **Education:** Only two valid values - case-sensitive
4. **Self-Employed:** Only "Yes" or "No" - case-sensitive
5. **All fields required:** Missing any field will cause validation error

---

## 🤖 Implementation Example - Python AI Agent

```python
import requests
import json

class LoanPredictionTool:
    """Tool for AI agents to predict loan approval"""
    
    def __init__(self, api_url="http://localhost:8000"):
        self.api_url = api_url
        self.endpoint = f"{api_url}/predict"
    
    def predict_loan_approval(self, **kwargs):
        """
        Predict loan approval status
        
        Required parameters:
        - no_of_dependents (int): Number of dependents
        - education (str): "Graduate" or "Not Graduate"
        - self_employed (str): "Yes" or "No"
        - income_annum (float): Annual income
        - loan_amount (float): Loan amount requested
        - loan_term (float): Loan term in months
        - cibil_score (float): Credit score (300-900)
        - residential_assets_value (float): Residential assets value
        - commercial_assets_value (float): Commercial assets value
        - luxury_assets_value (float): Luxury assets value
        - bank_asset_value (float): Bank assets value
        
        Returns:
        - dict with status, confidence, probabilities, and message
        """
        try:
            # Validate required fields
            required_fields = [
                'no_of_dependents', 'education', 'self_employed',
                'income_annum', 'loan_amount', 'loan_term', 'cibil_score',
                'residential_assets_value', 'commercial_assets_value',
                'luxury_assets_value', 'bank_asset_value'
            ]
            
            missing = [f for f in required_fields if f not in kwargs]
            if missing:
                return {
                    "error": f"Missing required fields: {', '.join(missing)}",
                    "success": False
                }
            
            # Make API call
            response = requests.post(
                self.endpoint,
                json=kwargs,
                timeout=10
            )
            
            if response.status_code == 200:
                result = response.json()
                return {
                    "success": True,
                    "status": result["status"],
                    "confidence": result["confidence"],
                    "approval_probability": result["approval_probability"],
                    "rejection_probability": result["rejection_probability"],
                    "message": result["message"]
                }
            else:
                return {
                    "success": False,
                    "error": f"API error: {response.status_code}",
                    "details": response.json()
                }
                
        except requests.exceptions.Timeout:
            return {"success": False, "error": "API timeout"}
        except requests.exceptions.ConnectionError:
            return {"success": False, "error": "Cannot connect to API"}
        except Exception as e:
            return {"success": False, "error": str(e)}

# Usage in AI Agent
tool = LoanPredictionTool()

result = tool.predict_loan_approval(
    no_of_dependents=2,
    education="Graduate",
    self_employed="No",
    income_annum=9600000,
    loan_amount=29900000,
    loan_term=12,
    cibil_score=778,
    residential_assets_value=2400000,
    commercial_assets_value=17600000,
    luxury_assets_value=22700000,
    bank_asset_value=8000000
)

if result["success"]:
    print(f"Status: {result['status']}")
    print(f"Confidence: {result['confidence']}%")
else:
    print(f"Error: {result['error']}")
```

---

## 🎭 LangChain Tool Implementation

```python
from langchain.tools import BaseTool
from typing import Optional, Type
from pydantic import BaseModel, Field
import requests

class LoanPredictionInput(BaseModel):
    """Input schema for loan prediction tool"""
    no_of_dependents: int = Field(..., description="Number of dependents")
    education: str = Field(..., description="Graduate or Not Graduate")
    self_employed: str = Field(..., description="Yes or No")
    income_annum: float = Field(..., description="Annual income in ₹")
    loan_amount: float = Field(..., description="Loan amount in ₹")
    loan_term: float = Field(..., description="Loan term in months")
    cibil_score: float = Field(..., description="CIBIL score (300-900)")
    residential_assets_value: float = Field(..., description="Residential assets in ₹")
    commercial_assets_value: float = Field(..., description="Commercial assets in ₹")
    luxury_assets_value: float = Field(..., description="Luxury assets in ₹")
    bank_asset_value: float = Field(..., description="Bank assets in ₹")

class LoanPredictionTool(BaseTool):
    name = "predict_loan_approval"
    description = """
    Predicts whether a loan application will be approved or rejected.
    Use this when user asks about loan eligibility or approval chances.
    Input all 11 required financial parameters.
    Returns approval status with confidence score.
    """
    args_schema: Type[BaseModel] = LoanPredictionInput
    
    def _run(self, **kwargs) -> str:
        """Execute the tool"""
        try:
            response = requests.post(
                "http://localhost:8000/predict",
                json=kwargs,
                timeout=10
            )
            
            if response.status_code == 200:
                result = response.json()
                return (
                    f"Loan Prediction Result:\n"
                    f"Status: {result['status']}\n"
                    f"Confidence: {result['confidence']}%\n"
                    f"Approval Probability: {result['approval_probability']}%\n"
                    f"Rejection Probability: {result['rejection_probability']}%\n"
                    f"Message: {result['message']}"
                )
            else:
                return f"Error: API returned status {response.status_code}"
                
        except Exception as e:
            return f"Error calling loan prediction API: {str(e)}"
    
    async def _arun(self, **kwargs) -> str:
        """Async version"""
        # Implement async version if needed
        raise NotImplementedError("Async not implemented")

# Usage with LangChain Agent
from langchain.agents import initialize_agent, AgentType
from langchain.llms import OpenAI

llm = OpenAI(temperature=0)
tools = [LoanPredictionTool()]

agent = initialize_agent(
    tools,
    llm,
    agent=AgentType.ZERO_SHOT_REACT_DESCRIPTION,
    verbose=True
)

# Agent can now use the tool
response = agent.run(
    "I earn ₹9.6M annually, need a ₹30M loan for 12 months. "
    "I have 2 dependents, I'm a graduate, not self-employed, "
    "CIBIL score is 778. Will my loan be approved?"
)
```

---

## 🌐 REST API Call Template

### cURL Template
```bash
curl -X POST "http://localhost:8000/predict" \
  -H "Content-Type: application/json" \
  -d '{
    "no_of_dependents": <INTEGER>,
    "education": "<Graduate|Not Graduate>",
    "self_employed": "<Yes|No>",
    "income_annum": <NUMBER>,
    "loan_amount": <NUMBER>,
    "loan_term": <NUMBER>,
    "cibil_score": <NUMBER>,
    "residential_assets_value": <NUMBER>,
    "commercial_assets_value": <NUMBER>,
    "luxury_assets_value": <NUMBER>,
    "bank_asset_value": <NUMBER>
  }'
```

### Python Requests Template
```python
import requests

data = {
    "no_of_dependents": <INTEGER>,
    "education": "<Graduate|Not Graduate>",
    "self_employed": "<Yes|No>",
    "income_annum": <NUMBER>,
    "loan_amount": <NUMBER>,
    "loan_term": <NUMBER>,
    "cibil_score": <NUMBER>,
    "residential_assets_value": <NUMBER>,
    "commercial_assets_value": <NUMBER>,
    "luxury_assets_value": <NUMBER>,
    "bank_asset_value": <NUMBER>
}

response = requests.post(
    "http://localhost:8000/predict",
    json=data
)

result = response.json()
```

---

## 📤 Response Format

### Success Response (HTTP 200)
```json
{
  "status": "Approved",
  "confidence": 85.43,
  "approval_probability": 85.43,
  "rejection_probability": 14.57,
  "message": "✅ Loan Approved! (Confidence: 85.43%)"
}
```

### Error Response (HTTP 422 - Validation Error)
```json
{
  "detail": [
    {
      "loc": ["body", "cibil_score"],
      "msg": "ensure this value is greater than or equal to 300",
      "type": "value_error.number.not_ge"
    }
  ]
}
```

### Error Response (HTTP 503 - Service Unavailable)
```json
{
  "detail": "Model not loaded. Please contact administrator."
}
```

---

## 🎯 AI Agent Conversation Flow Examples

### Example 1: Chatbot with Natural Language

**User:** "I want to apply for a loan. I earn 9.6 million rupees annually and need 30 million for 12 months."

**AI Agent:** "I can help predict your loan approval! I need some additional information:
1. Number of dependents?
2. Are you a graduate?
3. Are you self-employed?
4. What's your CIBIL score?
5. Value of your assets (residential, commercial, luxury, bank)?"

**User:** "I have 2 dependents, I'm a graduate, not self-employed. CIBIL is 778. Assets: residential ₹2.4M, commercial ₹17.6M, luxury ₹22.7M, bank ₹8M."

**AI Agent:** *[Calls predict_loan_approval tool]* 

"Good news! 🎉 Based on your financial profile, your loan is likely to be **Approved** with **85.43% confidence**. 

Your approval probability is **85.43%** and rejection probability is only **14.57%**. Your strong CIBIL score, substantial assets, and good income-to-loan ratio work in your favor!"

---

### Example 2: Voice Assistant

**User:** "Alexa, will I get approved for a 5 million rupee loan?"

**Alexa:** "I'll need to gather some information to predict your loan approval. Let me ask you a few questions..."

*[Collects all 11 parameters through conversation]*

**Alexa:** *[Calls API]* "Based on the information provided, your loan application has a **72.3% chance of approval**. However, improving your CIBIL score could increase your chances."

---

### Example 3: Document Processing Agent

```python
class DocumentProcessingAgent:
    """AI agent that processes loan application PDFs"""
    
    def process_loan_application(self, pdf_path):
        # 1. Extract data from PDF using OCR/NLP
        extracted_data = self.extract_from_pdf(pdf_path)
        
        # 2. Map to API parameters
        loan_params = {
            "no_of_dependents": extracted_data["dependents"],
            "education": extracted_data["education"],
            "self_employed": extracted_data["employment_type"],
            "income_annum": extracted_data["annual_income"],
            "loan_amount": extracted_data["requested_amount"],
            "loan_term": extracted_data["loan_term"],
            "cibil_score": extracted_data["credit_score"],
            "residential_assets_value": extracted_data["residential_assets"],
            "commercial_assets_value": extracted_data["commercial_assets"],
            "luxury_assets_value": extracted_data["luxury_assets"],
            "bank_asset_value": extracted_data["bank_assets"]
        }
        
        # 3. Predict approval
        result = self.loan_tool.predict_loan_approval(**loan_params)
        
        # 4. Generate report
        return self.generate_report(result)
```

---

## 🔄 Multi-Agent System Integration

```python
class LoanAdvisorSystem:
    """Multi-agent system with loan prediction capability"""
    
    def __init__(self):
        self.data_collector_agent = DataCollectorAgent()
        self.loan_predictor_agent = LoanPredictorAgent()
        self.advisor_agent = AdvisorAgent()
    
    def process_user_query(self, user_message):
        # Agent 1: Collect required information
        loan_data = self.data_collector_agent.extract_info(user_message)
        
        if not loan_data.is_complete():
            return loan_data.get_missing_fields_prompt()
        
        # Agent 2: Predict loan approval
        prediction = self.loan_predictor_agent.predict(loan_data)
        
        # Agent 3: Provide financial advice
        advice = self.advisor_agent.generate_advice(loan_data, prediction)
        
        return {
            "prediction": prediction,
            "advice": advice
        }
```

---

## 🧪 Testing the Integration

### Test Data Sets

#### High Approval Chance
```json
{
  "no_of_dependents": 1,
  "education": "Graduate",
  "self_employed": "No",
  "income_annum": 10000000,
  "loan_amount": 25000000,
  "loan_term": 12,
  "cibil_score": 850,
  "residential_assets_value": 5000000,
  "commercial_assets_value": 20000000,
  "luxury_assets_value": 15000000,
  "bank_asset_value": 10000000
}
```

#### Low Approval Chance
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

## ⚡ Performance Considerations

### Response Time
- **Average:** 100-300ms per prediction
- **Timeout recommended:** 10 seconds
- **Batch processing:** Use `/batch-predict` for multiple applications

### Rate Limiting
- **Development:** No limit
- **Production:** Implement your own rate limiting
- **Recommended:** 100 requests/minute per client

### Caching Strategy
```python
# Cache predictions for identical inputs
from functools import lru_cache
import hashlib
import json

def hash_loan_data(data):
    return hashlib.md5(
        json.dumps(data, sort_keys=True).encode()
    ).hexdigest()

@lru_cache(maxsize=1000)
def cached_prediction(data_hash, data_json):
    return requests.post(
        "http://localhost:8000/predict",
        json=json.loads(data_json)
    ).json()
```

---

## 🛡️ Error Handling for AI Agents

```python
def safe_loan_prediction(loan_data):
    """Robust loan prediction with comprehensive error handling"""
    
    try:
        # Validate data before sending
        errors = validate_loan_data(loan_data)
        if errors:
            return {
                "success": False,
                "agent_message": "I need valid information for all fields. " + 
                                ", ".join(errors),
                "errors": errors
            }
        
        # Make API call
        response = requests.post(
            "http://localhost:8000/predict",
            json=loan_data,
            timeout=10
        )
        
        if response.status_code == 200:
            result = response.json()
            return {
                "success": True,
                "status": result["status"],
                "confidence": result["confidence"],
                "agent_message": format_for_user(result)
            }
        
        elif response.status_code == 422:
            # Validation error
            details = response.json()["detail"]
            return {
                "success": False,
                "agent_message": "Some information is invalid. Please check: " +
                                ", ".join([d["msg"] for d in details])
            }
        
        elif response.status_code == 503:
            return {
                "success": False,
                "agent_message": "The loan prediction service is currently unavailable. "
                                "Please try again in a few moments."
            }
        
        else:
            return {
                "success": False,
                "agent_message": "I encountered an error processing your loan application. "
                                "Please try again."
            }
    
    except requests.exceptions.Timeout:
        return {
            "success": False,
            "agent_message": "The prediction service is taking too long to respond. "
                            "Please try again."
        }
    
    except requests.exceptions.ConnectionError:
        return {
            "success": False,
            "agent_message": "I cannot connect to the loan prediction service right now. "
                            "Please check if the service is running."
        }
    
    except Exception as e:
        return {
            "success": False,
            "agent_message": "An unexpected error occurred. Please try again.",
            "error": str(e)
        }

def format_for_user(result):
    """Format API response for natural language"""
    status = result["status"]
    confidence = result["confidence"]
    
    if status == "Approved":
        return (
            f"Great news! Your loan is likely to be approved with "
            f"{confidence:.1f}% confidence. Your financial profile looks strong!"
        )
    else:
        return (
            f"Unfortunately, your loan may not be approved. The prediction "
            f"shows a {confidence:.1f}% confidence in rejection. "
            f"Consider improving your CIBIL score or reducing the loan amount."
        )
```

---

## 📊 Monitoring & Logging for Agents

```python
import logging
from datetime import datetime

class LoanPredictionAgent:
    """Agent with built-in logging and monitoring"""
    
    def __init__(self):
        self.logger = logging.getLogger(__name__)
        self.prediction_count = 0
        self.success_count = 0
        self.error_count = 0
    
    def predict(self, loan_data):
        """Make prediction with logging"""
        self.prediction_count += 1
        
        self.logger.info(
            f"Prediction #{self.prediction_count} started",
            extra={
                "timestamp": datetime.now().isoformat(),
                "loan_amount": loan_data.get("loan_amount"),
                "cibil_score": loan_data.get("cibil_score")
            }
        )
        
        try:
            result = self.call_api(loan_data)
            
            if result["success"]:
                self.success_count += 1
                self.logger.info(
                    f"Prediction successful: {result['status']}",
                    extra={"confidence": result["confidence"]}
                )
            else:
                self.error_count += 1
                self.logger.error(
                    f"Prediction failed: {result.get('error')}",
                    extra={"error_type": type(result.get('error')).__name__}
                )
            
            return result
            
        except Exception as e:
            self.error_count += 1
            self.logger.exception("Unexpected error in prediction")
            raise
    
    def get_stats(self):
        """Get agent statistics"""
        return {
            "total_predictions": self.prediction_count,
            "successful": self.success_count,
            "errors": self.error_count,
            "success_rate": self.success_count / self.prediction_count if self.prediction_count > 0 else 0
        }
```

---

## 🎓 Quick Reference for AI Agents

### Essential Information

**API URL:** `http://localhost:8000/predict`  
**Method:** `POST`  
**Content-Type:** `application/json`  
**Required Fields:** 11 (all mandatory)  
**Response Time:** ~100-300ms  
**Authentication:** None (add in production)  

### Validation Rules Quick Check

✅ `no_of_dependents` ≥ 0 (integer)  
✅ `education` = "Graduate" OR "Not Graduate"  
✅ `self_employed` = "Yes" OR "No"  
✅ `income_annum` > 0  
✅ `loan_amount` > 0  
✅ `loan_term` > 0  
✅ `cibil_score` = 300 to 900  
✅ All asset values ≥ 0  

### Response Fields

- `status`: "Approved" or "Rejected"
- `confidence`: 0-100 (percentage)
- `approval_probability`: 0-100
- `rejection_probability`: 0-100
- `message`: Human-readable message

---

## 📞 Support & Resources

- **API Documentation:** http://localhost:8000/docs
- **Full Integration Guide:** `README.md`
- **Code Examples:** `integration_examples.py`
- **Visual Guide:** `VISUAL_GUIDE.md`

---

## ✅ Pre-Integration Checklist for AI Agents

- [ ] API server is running (`python api.py`)
- [ ] API health check passes (`/health` endpoint)
- [ ] Test prediction works with sample data
- [ ] Error handling implemented
- [ ] Timeout configured (10 seconds recommended)
- [ ] Logging/monitoring set up
- [ ] Input validation implemented
- [ ] User-friendly error messages created
- [ ] Testing completed with edge cases

---

**Your AI agent is now ready to integrate loan prediction capabilities!** 🤖🎉

Use the tool definition, code examples, and error handling patterns above to seamlessly add this feature to your AI system.
