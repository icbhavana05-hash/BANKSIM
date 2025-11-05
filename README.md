# BankSim

A Next.js application for simulating the Banker's Algorithm with MongoDB persistence and AI-powered safe sequence determination.

## Setup

### Prerequisites

- Node.js 20+
- MongoDB instance (local or Atlas)
- Google AI API key (for Genkit AI features)

### Environment Variables

Create a `.env` file in the root directory:

```env
MONGO_URI=mongodb://localhost:27017
MONGO_DB=banksim
GOOGLE_GENAI_API_KEY=your_google_ai_api_key
```

### Installation

```powershell
npm.cmd install
```

### Running the App

```powershell
npm.cmd run dev
```

The app will be available at `http://localhost:9002`

## Features

- **MongoDB Integration**: All user data and bank simulation state persists in MongoDB
- **Cookie-based Sessions**: Secure httpOnly cookies for authentication
- **AI-Powered Analysis**: Uses Google Gemini to determine safe sequences in the Banker's Algorithm
- **No Client Storage**: Zero reliance on localStorage/sessionStorage; everything is server-backed

## Architecture

- Authentication via server actions with httpOnly cookies
- Bank state (config, customers, available capital) stored per user in MongoDB
- Server-side rendering with localStorage polyfill for Genkit SDK compatibility
