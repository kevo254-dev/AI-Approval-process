#!/bin/bash

# AWS ECS Deployment Script for IAP
# Usage: ./deploy-aws.sh [environment] [region]

set -e

# Configuration
ENVIRONMENT=${1:-production}
AWS_REGION=${2:-us-east-1}
STACK_NAME="${ENVIRONMENT}-iap-stack"

echo "=== IAP AWS Deployment Script ==="
echo "Environment: $ENVIRONMENT"
echo "Region: $AWS_REGION"
echo "================================="

# Check AWS CLI
if ! command -v aws &> /dev/null; then
    echo "Error: AWS CLI not installed"
    exit 1
fi

# Verify AWS credentials
echo "Verifying AWS credentials..."
aws sts get-caller-identity > /dev/null || { echo "Error: AWS credentials not configured"; exit 1; }

# Build and push Docker images
echo "Building Docker images..."
AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
ECR_REGISTRY="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"

# Login to ECR
echo "Logging in to ECR..."
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_REGISTRY

# Build and push backend
echo "Building backend..."
docker build -t iap-backend:latest ./backend
docker tag iap-backend:latest ${ECR_REGISTRY}/iap-backend:latest
docker push ${ECR_REGISTRY}/iap-backend:latest

# Build and push frontend
echo "Building frontend..."
docker build -t iap-frontend:latest ./frontend
docker tag iap-frontend:latest ${ECR_REGISTRY}/iap-frontend:latest
docker push ${ECR_REGISTRY}/iap-frontend:latest

# Build and push AI service
echo "Building AI service..."
docker build -t iap-ai-service:latest ./ai_service
docker tag iap-ai-service:latest ${ECR_REGISTRY}/iap-ai-service:latest
docker push ${ECR_REGISTRY}/iap-ai-service:latest

# Build and push verification service
echo "Building verification service..."
docker build -t iap-verification:latest ./verification_service
docker tag iap-verification:latest ${ECR_REGISTRY}/iap-verification:latest
docker push ${ECR_REGISTRY}/iap-verification:latest

# Update ECS services
echo "Updating ECS services..."
aws ecs update-service \
  --cluster ${ENVIRONMENT}-iap-cluster \
  --service ${ENVIRONMENT}-iap-backend \
  --force-new-deployment \
  --region $AWS_REGION

aws ecs update-service \
  --cluster ${ENVIRONMENT}-iap-cluster \
  --service ${ENVIRONMENT}-iap-frontend \
  --force-new-deployment \
  --region $AWS_REGION

aws ecs update-service \
  --cluster ${ENVIRONMENT}-iap-cluster \
  --service ${ENVIRONMENT}-iap-ai-service \
  --force-new-deployment \
  --region $AWS_REGION

aws ecs update-service \
  --cluster ${ENVIRONMENT}-iap-cluster \
  --service ${ENVIRONMENT}-iap-verification \
  --force-new-deployment \
  --region $AWS_REGION

echo "Waiting for services to stabilize..."
aws ecs wait services-stable \
  --cluster ${ENVIRONMENT}-iap-cluster \
  --services ${ENVIRONMENT}-iap-backend ${ENVIRONMENT}-iap-frontend \
  --region $AWS_REGION

echo "================================="
echo "Deployment completed successfully!"
echo "Check status with:"
echo "  aws ecs list-services --cluster ${ENVIRONMENT}-iap-cluster --region $AWS_REGION"
