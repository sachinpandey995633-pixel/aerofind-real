# AeroFind Enterprise — Imagine Cup Project
AI-Assisted Aviation Baggage Recovery & IATA 753 Middleware

## Deploy to Vercel
1. Import GitHub repository into vercel.com
2. Framework: Vite
3. Build Command: npm run build
4. Output Directory: dist

## Deploy to Azure Static Web Apps

1. Create an Azure Static Web App connected to this repository and the `main` branch.
2. In the repository's Actions secrets, add `AZURE_STATIC_WEB_APPS_API_TOKEN` using the deployment token from the Static Web App.
3. In the Static Web App configuration, add `GEMINI_API_KEY` as an application setting.
4. The `Deploy AeroFind to Azure Static Web Apps` workflow deploys the Vite site and Azure Functions API on pushes to `main`.

The Azure API is in `azure-api/`; it exposes `/api/aerobot`, `/api/bag-match`, and `/api/live-token`.
