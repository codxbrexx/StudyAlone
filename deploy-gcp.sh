#!/usr/bin/env bash
# ==============================================================================
# Deep Study: Automated Google Cloud Platform (GCP) Deployment Script
#
# Deploys:
#   1. Backend API & WebSockets -> Google Cloud Run (Serverless Container)
#   2. Frontend Single Page App -> Firebase Hosting (Global Google CDN)
#   3. Firestore Rules & Indexes -> Cloud Firestore
# ==============================================================================

set -e

# ANSI Color Codes
GREEN="\033[1;32m"
CYAN="\033[1;36m"
YELLOW="\033[1;33m"
RED="\033[1;31m"
BOLD="\033[1m"
RESET="\033[0m"

echo -e "${CYAN}=====================================================${RESET}"
echo -e "${BOLD} Study Alone: Google Cloud Platform (GCP) Deployer${RESET}"
echo -e "${CYAN}=====================================================${RESET}"

# Step 0: Check Prerequisites
if ! command -v gcloud &> /dev/null; then
  echo -e "\n${RED} Google Cloud SDK (gcloud CLI) is not installed.${RESET}"
  echo -e "You can install it in 30 seconds with:"
  echo -e "  ${YELLOW}curl -sSL https://sdk.cloud.google.com | bash${RESET}"
  echo -e "Or you can deploy directly in your browser via the Google Cloud Console Web UI."
  echo -e "See: ${CYAN}docs/guides/GCP_DEPLOYMENT_GUIDE.md${RESET}\n"
  exit 1
fi

# Step 1: Detect or Prompt for GCP Project ID
CURRENT_PROJECT=$(gcloud config get-value project 2>/dev/null || echo "")
read -p "Enter your Google Cloud Project ID [${CURRENT_PROJECT}]: " PROJECT_ID
PROJECT_ID=${PROJECT_ID:-$CURRENT_PROJECT}

if [ -z "$PROJECT_ID" ]; then
  echo -e "${RED} Project ID is required. Exiting.${RESET}"
  exit 1
fi

gcloud config set project "$PROJECT_ID"

# Step 2: Select Region
DEFAULT_REGION="asia-south1"
read -p "Enter Google Cloud Region [${DEFAULT_REGION}]: " REGION
REGION=${REGION:-$DEFAULT_REGION}

echo -e "\n${CYAN}1. Enabling Required Google Cloud APIs...${RESET}"
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  firestore.googleapis.com \
  storage.googleapis.com \
  artifactregistry.googleapis.com

# Step 3: Deploy Backend to Google Cloud Run
echo -e "\n${CYAN}2. Building & Deploying Backend to Google Cloud Run...${RESET}"
cd backend

# Build and deploy directly from source using Google Cloud Build (no local Docker needed!)
gcloud run deploy deep-study-api \
  --source . \
  --region "$REGION" \
  --platform managed \
  --allow-unauthenticated \
  --session-affinity \
  --port 5000 \
  --memory 512Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 10 \
  --set-env-vars NODE_ENV=production,DEFAULT_LLM_MODEL=gemini-3.8-flash

# Fetch the assigned Cloud Run HTTPS URL
BACKEND_URL=$(gcloud run services describe deep-study-api --region "$REGION" --format 'value(status.url)')
echo -e "${GREEN}✔ Backend live at: ${BOLD}${BACKEND_URL}${RESET}"
cd ..

# Step 4: Configure Frontend with Backend URL & Build
echo -e "\n${CYAN}3. Configuring & Building Frontend...${RESET}"
cd frontend

# Generate production env for Vite build
cat <<EOF > .env.production
VITE_API_URL=${BACKEND_URL}
VITE_SOCKET_URL=${BACKEND_URL}
VITE_FIREBASE_PROJECT_ID=${PROJECT_ID}
EOF

npm ci
npm run build
cd ..

# Step 5: Deploy to Firebase Hosting & Deploy Firestore Rules
echo -e "\n${CYAN}4. Deploying to Firebase Hosting & Cloud Firestore...${RESET}"
npx firebase use --add "$PROJECT_ID" 2>/dev/null || true
npx firebase deploy --only hosting,firestore,storage

echo -e "\n${GREEN}=====================================================${RESET}"
echo -e "${BOLD} Deployment Successful!${RESET}"
echo -e "${GREEN}=====================================================${RESET}"
echo -e "• Backend API (Cloud Run):  ${CYAN}${BACKEND_URL}${RESET}"
echo -e "• Frontend (Firebase):      ${CYAN}https://${PROJECT_ID}.web.app${RESET}"
echo -e "• Healthcheck Endpoint:     ${CYAN}${BACKEND_URL}/health${RESET}"
echo -e "${GREEN}=====================================================${RESET}\n"
