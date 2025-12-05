#!/bin/bash

# Google Cloud Run Deployment Script for IAP
# Usage: ./deploy-gcp.sh [project-id] [region]

set -e

# Configuration
PROJECT_ID=${1:-""}
REGION=${2:-us-central1}

if [ -z "$PROJECT_ID" ]; then
    echo "Error: Project ID required"
    echo "Usage: ./deploy-gcp.sh PROJECT_ID [REGION]"
    exit 1
fi

echo "=== IAP GCP Deployment Script ==="
echo "Project: $PROJECT_ID"
echo "Region: $REGION"
echo "================================="

# Check gcloud CLI
if ! command -v gcloud &> /dev/null; then
    echo "Error: gcloud CLI not installed"
    exit 1
fi

# Set project
gcloud config set project $PROJECT_ID

# Configure Docker for Artifact Registry
echo "Configuring Docker..."
gcloud auth configure-docker ${REGION}-docker.pkg.dev

# Submit Cloud Build
echo "Submitting build to Cloud Build..."
gcloud builds submit \
  --config=cloudbuild.yaml \
  --substitutions=_REGION=${REGION}

echo "================================="
echo "Deployment completed successfully!"
echo "Check services with:"
echo "  gcloud run services list --region=$REGION"
