import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Download, FileText, Code, BookOpen, FileCode } from "lucide-react";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const readmeContent = `# G69 Water ATM Integration Package

Welcome! This package contains everything you need to integrate your Water ATM machines with the G69 platform.

## 📦 What's Included

This integration package contains three comprehensive documents:

### 1. **INTEGRATION-GUIDE** - Start Here!
Your step-by-step guide to integrating the G69 API into your Water ATM POS system.

**Includes:**
- Getting started checklist
- Complete integration flow
- Code examples in JavaScript, Python, and C#
- Testing procedures
- Production deployment guide
- Troubleshooting tips

👉 **Start with this document if you're implementing the integration.**

### 2. **API-REFERENCE** - Technical Reference
Complete API documentation with all endpoints, request/response formats, and examples.

**Includes:**
- Authentication details
- Full endpoint documentation
- Request/response examples
- Error handling
- Pricing formula
- Rate limiting information

👉 **Use this as your technical reference during development.**

### 3. **openapi-spec.yaml** - OpenAPI Specification
Machine-readable API specification in OpenAPI 3.0 format.

**Use this to:**
- Import into Postman, Insomnia, or other API testing tools
- Auto-generate client libraries
- Validate requests/responses
- Share with your development team

👉 **Import this into your API testing tool for easy testing.**

---

## 🚀 Quick Start

### For Product Managers

1. Read the **INTEGRATION-GUIDE** overview section
2. Share this package with your engineering team
3. Contact G69 support to obtain API keys: watertokenwalletrelay@gmail.com

### For Software Engineers

1. **Read**: INTEGRATION-GUIDE (15 minutes)
2. **Import**: openapi-spec.yaml into Postman/Insomnia
3. **Test**: Get your test API key and try the /locations endpoint
4. **Build**: Follow the integration steps with code examples
5. **Reference**: Use API-REFERENCE for detailed specifications

---

## 📋 Integration Overview

### What This API Does

Your Water ATM will:
1. **Fetch** available well locations
2. **Calculate** water pricing
3. **Process** customer payments (using your existing terminal)
4. **Generate** unique pickup codes
5. **Display** instructions to customers

### Simple Flow

\`\`\`
┌─────────────┐
│  Customer   │
│   Selects   │ ──────┐
│   Gallons   │       │
└─────────────┘       │
                      │
┌─────────────┐       │
│   ATM POS   │       │
│ Calculates  │ <─────┘
│    Price    │
└─────────────┘
       │
       ▼
┌─────────────┐
│  Customer   │
│    Pays     │
│  at ATM     │
└─────────────┘
       │
       ▼
┌─────────────┐
│  ATM Calls  │
│  G69 API    │ ───────┐
└─────────────┘        │
                       │
┌─────────────┐        │
│  G69 Issues │ <──────┘
│ Pickup Code │
└─────────────┘
       │
       ▼
┌─────────────┐
│     ATM     │
│  Displays   │
│    Code     │
└─────────────┘
\`\`\`

---

## 🔑 Getting API Access

### Step 1: Contact G69

**Email**: watertokenwalletrelay@gmail.com  
**Phone**: (205) 578-1740

Request:
- Test API key for development
- Production API key for live deployment
- API base URL endpoints

---

## 📊 API Endpoints Summary

### 1. Get Locations
\`\`\`http
GET /api/atm/locations
Header: X-API-Key: your-key-here
\`\`\`

Returns list of available well pickup locations.

### 2. Process Purchase
\`\`\`http
POST /api/atm/purchase
Header: X-API-Key: your-key-here
Content-Type: application/json

Body: {
  "wellId": "well-uuid",
  "gallons": 5,
  "paymentConfirmation": { ... }
}
\`\`\`

Returns pickup code and transaction details.

---

## 💰 Pricing

Water is priced dynamically based on:
- Number of gallons (1 gallon = 128 tokens)
- Current token price (market-based)
- 4.2% platform fee

**Typical Pricing (October 2024):**
- 1 gallon ≈ $0.24
- 5 gallons ≈ $1.25
- 10 gallons ≈ $2.50
- 20 gallons ≈ $5.00

---

## 📞 Support

**Email**: watertokenwalletrelay@gmail.com  
**Phone**: (205) 578-1740  
**Hours**: 24/7`;

const apiRefContent = `# G69 Water ATM API Reference

**Version:** 1.0  
**Base URL:** \`https://your-domain.replit.dev/api/atm\`  
**Authentication:** API Key (Header-based)

---

## Authentication

All ATM API endpoints require authentication using an API key.

### Header Format
\`\`\`
X-API-Key: your-api-key-here
\`\`\`

### Example Request
\`\`\`bash
curl -H "X-API-Key: atm_live_abc123xyz789" \\
     https://your-domain.replit.dev/api/atm/locations
\`\`\`

---

## Endpoints

### GET /locations

Retrieve a list of available well locations for water pickup.

**Endpoint:** \`GET /api/atm/locations\`

**Authentication:** Required

#### Response

\`\`\`json
{
  "success": true,
  "locations": [
    {
      "wellId": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Rippling Brook Genesis Well",
      "location": "1920 US Route 3, Colebrook, NH 03576",
      "coordinates": "44.894722,-71.496111",
      "qualityGrade": "excellent",
      "flowRateGpm": 25,
      "isActive": true
    }
  ],
  "count": 1
}
\`\`\`

#### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| success | boolean | Indicates if the request was successful |
| locations | array | List of available well locations |
| locations[].wellId | string (UUID) | Unique identifier for the well |
| locations[].name | string | Name of the well |
| locations[].location | string | Physical address |
| locations[].coordinates | string | GPS coordinates (lat,lng) |
| locations[].qualityGrade | string | Water quality: "excellent", "good", "fair", or "poor" |
| locations[].flowRateGpm | number | Flow rate in gallons per minute |
| locations[].isActive | boolean | Whether the location is currently active |
| count | number | Total number of locations |

---

### POST /purchase

Process a water purchase after payment has been confirmed by the ATM's payment terminal.

**Endpoint:** \`POST /api/atm/purchase\`

**Authentication:** Required

**Content-Type:** \`application/json\`

#### Request Body

\`\`\`json
{
  "wellId": "550e8400-e29b-41d4-a716-446655440000",
  "gallons": 5,
  "paymentConfirmation": {
    "externalTransactionId": "TXN-20241031-123456",
    "amountPaid": 1.25,
    "paymentMethod": "credit_card",
    "timestamp": "2024-10-31T14:30:00Z"
  },
  "customerInfo": {
    "email": "customer@example.com",
    "phone": "+1-555-0123"
  }
}
\`\`\`

#### Request Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| wellId | string (UUID) | Yes | ID of the well location (from /locations) |
| gallons | number | Yes | Number of gallons purchased (1-1000) |
| paymentConfirmation | object | Yes | Payment details from your terminal |
| paymentConfirmation.externalTransactionId | string | Yes | Your terminal's transaction ID |
| paymentConfirmation.amountPaid | number | Yes | Amount charged in USD |
| paymentConfirmation.paymentMethod | string | Yes | "credit_card", "debit_card", or "cash" |
| paymentConfirmation.timestamp | string (ISO 8601) | Yes | When payment was processed |
| customerInfo | object | No | Optional customer contact info |

#### Response

\`\`\`json
{
  "success": true,
  "transaction": {
    "redemptionId": "650e8400-e29b-41d4-a716-446655440001",
    "pickupCode": "A3X7K9",
    "gallons": 5,
    "tokensIssued": 640,
    "wellName": "Rippling Brook Genesis Well",
    "wellLocation": "1920 US Route 3, Colebrook, NH 03576",
    "amountPaid": 1.25,
    "baseAmount": "1.20",
    "platformFee": "0.05",
    "externalTransactionId": "TXN-20241031-123456",
    "timestamp": "2024-10-31T14:30:05.123Z"
  }
}
\`\`\`

---

## Error Handling

All error responses follow this format:

\`\`\`json
{
  "success": false,
  "error": "Brief error description",
  "message": "Detailed error message (optional)"
}
\`\`\`

---

## Response Codes

| Code | Status | Description |
|------|--------|-------------|
| 200 | OK | Request successful |
| 400 | Bad Request | Invalid request data or validation error |
| 401 | Unauthorized | Missing or invalid API key |
| 404 | Not Found | Well location not found |
| 500 | Internal Server Error | Server-side error, contact support |

---

## Pricing Formula

The system calculates pricing as follows:

1. **Token Conversion**: 1 gallon = 128 tokens (1 token = 1 fluid ounce)
2. **Base Price**: tokens × current_token_price
3. **Platform Fee**: base_price × 4.2%
4. **Total**: base_price + platform_fee

**Example for 5 gallons:**
- Tokens: 5 × 128 = 640 tokens
- Current price: $0.00187 per token
- Base: 640 × $0.00187 = $1.197
- Fee: $1.197 × 0.042 = $0.050
- Total: $1.197 + $0.050 = **$1.25**`;

const integrationGuideContent = `# G69 Water ATM Integration Guide

**For Water ATM Manufacturers**

This guide will help you integrate your Water ATM machines with the G69 platform.

---

## Integration Flow

\`\`\`
Customer selects gallons → ATM calculates price → Customer pays at terminal
→ ATM calls G69 API → G69 issues pickup code → ATM displays code to customer
\`\`\`

### Prerequisites

- Active internet connection for the ATM
- HTTPS capable (TLS 1.2 or higher)
- Ability to make REST API calls (HTTP client)
- Payment terminal integration already working
- API key from G69 (contact support to obtain)

---

## Integration Steps

### Step 1: Fetch Available Locations

When your ATM starts up or periodically (every hour), fetch the list of available well locations.

**API Call:**
\`\`\`
GET /api/atm/locations
Header: X-API-Key: your-api-key-here
\`\`\`

### Step 2: Display Location Selection

Show the customer available pickup locations with:
- Well name
- Address
- Water quality grade
- Distance (if GPS available on ATM)

### Step 3: Calculate Pricing

Before the customer pays, calculate the total price:

**Formula:**
\`\`\`
tokens = gallons × 128
base_price = tokens × current_token_price
platform_fee = base_price × 0.042
total = base_price + platform_fee
\`\`\`

### Step 4: Process Payment

Use your existing payment terminal to collect payment. Supported methods:
- Credit cards
- Debit cards
- Cash (if your ATM accepts cash)

**Important:** Only proceed to Step 5 after payment is successfully confirmed.

### Step 5: Call Purchase API

After successful payment, immediately call the G69 API to register the purchase.

**API Call:**
\`\`\`
POST /api/atm/purchase
Header: X-API-Key: your-api-key-here
Header: Content-Type: application/json
\`\`\`

**Request Body:**
\`\`\`json
{
  "wellId": "550e8400-e29b-41d4-a716-446655440000",
  "gallons": 5,
  "paymentConfirmation": {
    "externalTransactionId": "TXN-20241031-123456",
    "amountPaid": 1.25,
    "paymentMethod": "credit_card",
    "timestamp": "2024-10-31T14:30:00Z"
  }
}
\`\`\`

### Step 6: Display Pickup Code

Extract the pickup code from the API response and display it prominently to the customer.

**Display Requirements:**
- Show pickup code in LARGE font (6 characters: A3X7K9)
- Display well name and address
- Show pickup instructions
- Optionally print a receipt

---

## Code Examples

### JavaScript/Node.js

\`\`\`javascript
const axios = require('axios');

class G69WaterAPI {
  constructor(apiKey, baseUrl) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
    this.client = axios.create({
      baseURL: baseUrl,
      headers: {
        'X-API-Key': apiKey,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });
  }

  async getLocations() {
    try {
      const response = await this.client.get('/locations');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch locations:', error.message);
      throw error;
    }
  }

  async processPurchase(wellId, gallons, paymentInfo) {
    const requestBody = {
      wellId,
      gallons,
      paymentConfirmation: {
        externalTransactionId: paymentInfo.transactionId,
        amountPaid: paymentInfo.amount,
        paymentMethod: paymentInfo.method,
        timestamp: new Date().toISOString()
      }
    };

    try {
      const response = await this.client.post('/purchase', requestBody);
      return response.data;
    } catch (error) {
      console.error('Purchase failed:', error.message);
      throw error;
    }
  }
}

// Usage
const api = new G69WaterAPI('atm_live_abc123xyz789', 
                            'https://your-domain.replit.dev/api/atm');

// Fetch locations on startup
async function initialize() {
  const locations = await api.getLocations();
  console.log(\`Found \${locations.count} locations\`);
  return locations.locations;
}
\`\`\`

### Python

\`\`\`python
import requests
from datetime import datetime

class G69WaterAPI:
    def __init__(self, api_key, base_url):
        self.api_key = api_key
        self.base_url = base_url
        self.headers = {
            'X-API-Key': api_key,
            'Content-Type': 'application/json'
        }
    
    def get_locations(self):
        url = f"{self.base_url}/locations"
        response = requests.get(url, headers=self.headers, timeout=30)
        response.raise_for_status()
        return response.json()
    
    def process_purchase(self, well_id, gallons, payment_info):
        url = f"{self.base_url}/purchase"
        
        request_body = {
            "wellId": well_id,
            "gallons": gallons,
            "paymentConfirmation": {
                "externalTransactionId": payment_info['transaction_id'],
                "amountPaid": payment_info['amount'],
                "paymentMethod": payment_info['method'],
                "timestamp": datetime.utcnow().isoformat() + 'Z'
            }
        }
        
        response = requests.post(url, json=request_body, 
                                headers=self.headers, timeout=30)
        response.raise_for_status()
        return response.json()
\`\`\`

---

## Testing

### Test Scenarios

1. **Happy Path**: 5 gallons, credit card payment
2. **Maximum Purchase**: 1000 gallons (edge case)
3. **Payment Mismatch**: Send wrong amount to test error handling
4. **Invalid Well ID**: Test error handling for bad well ID
5. **Network Failure**: Disconnect during API call to test retry logic

---

## Troubleshooting

**Issue**: "Invalid API key" error  
**Solution**: Verify API key is correct, not expired, and includes proper prefix

**Issue**: "Payment mismatch" error  
**Solution**: Check pricing calculation formula, ensure rounding to 2 decimal places

**Issue**: "Well not found" error  
**Solution**: Refresh locations list, verify wellId is current

---

## Support

**Technical Support**:
- Email: watertokenwalletrelay@gmail.com
- Phone: (205) 578-1740

**Support Hours**: 24/7`;

const openapiSpecContent = `openapi: 3.0.3
info:
  title: G69 Water ATM API
  description: |
    API for integrating Water ATM machines with the G69 platform.
  version: 1.0.0

servers:
  - url: https://your-domain.replit.dev/api/atm
    description: Production server

security:
  - ApiKeyAuth: []

paths:
  /locations:
    get:
      summary: Get available well locations
      responses:
        '200':
          description: Successfully retrieved locations
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                  locations:
                    type: array
                    items:
                      $ref: '#/components/schemas/WellLocation'

  /purchase:
    post:
      summary: Process water purchase
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/PurchaseRequest'
      responses:
        '200':
          description: Purchase successful
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/PurchaseResponse'

components:
  securitySchemes:
    ApiKeyAuth:
      type: apiKey
      in: header
      name: X-API-Key

  schemas:
    WellLocation:
      type: object
      properties:
        wellId:
          type: string
          format: uuid
        name:
          type: string
        location:
          type: string
        coordinates:
          type: string
        qualityGrade:
          type: string
          enum: [excellent, good, fair, poor]
        flowRateGpm:
          type: integer
        isActive:
          type: boolean

    PurchaseRequest:
      type: object
      required:
        - wellId
        - gallons
        - paymentConfirmation
      properties:
        wellId:
          type: string
          format: uuid
        gallons:
          type: integer
          minimum: 1
          maximum: 1000
        paymentConfirmation:
          type: object
          required:
            - externalTransactionId
            - amountPaid
            - paymentMethod
            - timestamp

    PurchaseResponse:
      type: object
      properties:
        success:
          type: boolean
        transaction:
          type: object
          properties:
            redemptionId:
              type: string
            pickupCode:
              type: string
            gallons:
              type: integer`;

export default function AtmIntegrationDocs() {
  const [activeTab, setActiveTab] = useState("overview");

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2" data-testid="heading-atm-docs">
            ATM Integration Documentation
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Complete API integration package for Water ATM manufacturers
          </p>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="border-b bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
            <CardTitle className="flex items-center gap-2">
              <Code className="h-6 w-6" />
              G69 Water ATM API Integration Package
            </CardTitle>
            <CardDescription className="text-blue-100">
              Everything you need to integrate your Water ATM POS systems with the G69 platform
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-6">
                <TabsTrigger value="overview" className="flex items-center gap-2" data-testid="tab-overview">
                  <BookOpen className="h-4 w-4" />
                  Overview
                </TabsTrigger>
                <TabsTrigger value="api-ref" className="flex items-center gap-2" data-testid="tab-api-ref">
                  <FileText className="h-4 w-4" />
                  API Reference
                </TabsTrigger>
                <TabsTrigger value="integration" className="flex items-center gap-2" data-testid="tab-integration">
                  <Code className="h-4 w-4" />
                  Integration Guide
                </TabsTrigger>
                <TabsTrigger value="openapi" className="flex items-center gap-2" data-testid="tab-openapi">
                  <FileCode className="h-4 w-4" />
                  OpenAPI Spec
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-semibold">README</h2>
                  <Button
                    onClick={() => downloadFile('README.md', readmeContent)}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                    data-testid="button-download-readme"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </Button>
                </div>
                <div className="prose prose-slate dark:prose-invert max-w-none bg-white dark:bg-gray-950 p-6 rounded-lg overflow-auto max-h-[600px]">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{readmeContent}</ReactMarkdown>
                </div>
              </TabsContent>

              <TabsContent value="api-ref" className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-semibold">API Reference</h2>
                  <Button
                    onClick={() => downloadFile('API-REFERENCE.md', apiRefContent)}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                    data-testid="button-download-api-ref"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </Button>
                </div>
                <div className="prose prose-slate dark:prose-invert max-w-none bg-white dark:bg-gray-950 p-6 rounded-lg overflow-auto max-h-[600px]">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{apiRefContent}</ReactMarkdown>
                </div>
              </TabsContent>

              <TabsContent value="integration" className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-semibold">Integration Guide</h2>
                  <Button
                    onClick={() => downloadFile('INTEGRATION-GUIDE.md', integrationGuideContent)}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                    data-testid="button-download-integration"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </Button>
                </div>
                <div className="prose prose-slate dark:prose-invert max-w-none bg-white dark:bg-gray-950 p-6 rounded-lg overflow-auto max-h-[600px]">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{integrationGuideContent}</ReactMarkdown>
                </div>
              </TabsContent>

              <TabsContent value="openapi" className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-semibold">OpenAPI 3.0 Specification</h2>
                  <Button
                    onClick={() => downloadFile('openapi-spec.yaml', openapiSpecContent)}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                    data-testid="button-download-openapi"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </Button>
                </div>
                <div className="prose prose-slate dark:prose-invert max-w-none">
                  <pre className="whitespace-pre-wrap bg-gray-50 dark:bg-gray-900 p-6 rounded-lg text-sm overflow-auto max-h-[600px] font-mono">
                    {openapiSpecContent}
                  </pre>
                </div>
              </TabsContent>
            </Tabs>

            <div className="mt-8 p-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                Getting Started
              </h3>
              <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                <p><strong>For Product Managers:</strong> Start with the Overview tab to understand the integration</p>
                <p><strong>For Engineers:</strong> Read the Integration Guide, then use the API Reference for details</p>
                <p><strong>For Testing:</strong> Download the OpenAPI spec and import it into Postman or Insomnia</p>
                <p className="mt-4 pt-4 border-t border-blue-300 dark:border-blue-700">
                  <strong>Need API keys?</strong> Contact: <a href="mailto:watertokenwalletrelay@gmail.com" className="text-blue-600 dark:text-blue-400 hover:underline">watertokenwalletrelay@gmail.com</a> or call (205) 578-1740
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
