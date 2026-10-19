# Google Cloud Platform (GCP) Deployment Guide

This guide details how to deploy **Deep Study** to Google Cloud Platform using either the **Automated CLI Script** or the **Google Cloud Console Web UI**.

---

## Architecture Topology on Google Cloud

```mermaid
flowchart TB
    User[User Browser / PWA / Extension]
    
    subgraph GCP ["Google Cloud Project (deep-study-prod)"]
        subgraph FrontendHost ["Frontend Layer"]
            FBHosting["Firebase Hosting (Google Global CDN)<br/>https://deep-study-prod.web.app"]
        end
        
        subgraph BackendHost ["Backend Layer (Compute)"]
            CloudRun["Google Cloud Run (Serverless Container)<br/>Port: 5000 | Session Affinity: ON<br/>https://deep-study-api-xxxxx.a.run.app"]
        end
        
        subgraph DataLayer ["Data & Storage Layer"]
            Firestore[("Cloud Firestore<br/>(Users, Tasks, Sessions, Notes)")]
            GCS[("Cloud Storage Buckets<br/>(Study PDFs, Avatars)")]
            SecretMgr["Secret Manager<br/>(JWT, Gemini, Razorpay Keys)"]
        end
    end

    User --> FBHosting
    User <--> CloudRun
    CloudRun --> Firestore
    CloudRun --> GCS
    CloudRun --> SecretMgr
```

---

## Method 1: Automated Deployment Script (Fastest)

If you have the Google Cloud SDK (`gcloud`) installed:

```bash
# Run the deployment wizard
./deploy-gcp.sh
```

This script automatically:
1. Enables required GCP APIs (`Cloud Run`, `Cloud Build`, `Firestore`, `Artifact Registry`).
2. Builds the backend container on Google Cloud servers (no local Docker required).
3. Deploys the container to **Cloud Run** with Session Affinity enabled for Socket.IO.
4. Injects the new Cloud Run URL into the frontend environment.
5. Builds and deploys the frontend to **Firebase Hosting**.

---

## Method 2: Google Cloud Console Web UI (No CLI Required)

You can deploy directly using your web browser:

### 1. Create a Project
1. Open the [Google Cloud Console](https://console.cloud.google.com/).
2. Click the project dropdown at the top -> **New Project**.
3. Name: `deep-study-prod` -> Click **Create**.

### 2. Set Up Cloud Firestore
1. Search for **Firestore** in the top search bar.
2. Click **Create Database**.
3. Select **Firestore Native mode**.
4. Choose your region (e.g., `asia-south1` or `us-central1`) and click **Create**.

### 3. Deploy Backend to Cloud Run
1. Search for **Cloud Run** in the search bar.
2. Click **Create Service**.
3. Select **Continuously deploy from a repository (Cloud Build)**:
   - Click **Set up with Cloud Build**.
   - Provider: **GitHub** -> Select `Deep_Study`.
   - Branch: `database/update` (or `main`).
   - Build Type: **Dockerfile** -> Path: `/backend/Dockerfile`.
4. Configure Service Settings:
   - **Service Name**: `deep-study-api`
   - **Region**: `asia-south1` (or matching your Firestore region).
   - **Authentication**: Select **Allow unauthenticated invocations**.
5. Expand **Container, Networking, Security**:
   - **Container port**: `5000`
   - **Session affinity**: Check **Enable session affinity** *(Mandatory for Socket.IO multiplayer rooms)*.
   - **Environment Variables**:
     ```
     NODE_ENV = production
     PORT = 5000
     JWT_SECRET = <secure_random_64_character_string>
     DEFAULT_LLM_MODEL = gemini-3.8-flash
     GEMINI_API_KEY = <your_gemini_api_key>
     ```
6. Click **Create**.
7. Copy your assigned Cloud Run HTTPS URL (e.g. `https://deep-study-api-xxxxx.a.run.app`).

### 4. Deploy Frontend to Firebase Hosting
1. Go to the [Firebase Console](https://console.firebase.google.com/) and select your `deep-study-prod` project.
2. Go to **Hosting** -> Click **Get Started**.
3. Build the frontend locally with your new backend URL:
   ```bash
   cd frontend
   VITE_API_URL=https://deep-study-api-xxxxx.a.run.app npm run build
   npx firebase deploy --only hosting
   ```

---

## Key Configurations for Production Stability

### 1. Cloud Run Session Affinity
In Cloud Run, **Session Affinity** ensures that repeated requests and WebSocket connections from the same user browser land on the same container instance. This keeps Socket.IO focus rooms responsive and eliminates dropped connections.

### 2. Cloud Firestore Location
Choose the same region for both **Cloud Run** and **Firestore** (e.g., both in `asia-south1` Mumbai, or both in `us-central1` Iowa). Co-locating compute and database reduces latency to under **2ms per query**.

### 3. Custom Domain Mapping
- **Cloud Run (Backend)**: In the Cloud Run console, click **Manage Custom Domains** -> Add `api.studyalone.com`. Google will provide DNS CNAME and TXT verification records.
- **Firebase Hosting (Frontend)**: In Firebase Hosting, click **Add Custom Domain** -> Add `studyalone.com`. Google automatically generates free SSL/TLS certificates and handles HTTP to HTTPS redirection.
