# Deployment Guide - Instant Approval Processes (IAP)

Complete guide for deploying the IAP system to production using AWS ECS or Google Cloud Run.

## Prerequisites

- AWS Account (for AWS deployment) OR Google Cloud Account (for GCP deployment)
- Domain name registered
- GitHub repository set up
- Docker installed locally
- AWS CLI or gcloud CLI installed

## Option 1: AWS ECS Deployment

### Step 1: Prepare AWS Account

1. **Create IAM User with Required Permissions**
   ```bash
   # Create user
   aws iam create-user --user-name iap-deploy-user
   
   # Attach policies
   aws iam attach-user-policy --user-name iap-deploy-user --policy-arn arn:aws:iam::aws:policy/AmazonECS_FullAccess
   aws iam attach-user-policy --user-name iap-deploy-user --policy-arn arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryFullAccess
   aws iam attach-user-policy --user-name iap-deploy-user --policy-arn arn:aws:iam::aws:policy/CloudFormationFullAccess
   
   # Create access keys
   aws iam create-access-key --user-name iap-deploy-user
   ```

2. **Set up MongoDB Atlas or AWS DocumentDB**
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Create a new cluster (M10 or higher for production)
   - Whitelist your AWS VPC CIDR block
   - Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/iap_database`

3. **Create Redis ElastiCache Cluster**
   ```bash
   aws elasticache create-cache-cluster \
     --cache-cluster-id iap-redis \
     --cache-node-type cache.t3.micro \
     --engine redis \
     --num-cache-nodes 1
   ```

### Step 2: Create ECR Repositories

```bash
# Set your AWS region
export AWS_REGION=us-east-1

# Create repositories for each service
aws ecr create-repository --repository-name iap-backend --region $AWS_REGION
aws ecr create-repository --repository-name iap-frontend --region $AWS_REGION
aws ecr create-repository --repository-name iap-ai-service --region $AWS_REGION
aws ecr create-repository --repository-name iap-verification --region $AWS_REGION
```

### Step 3: Configure AWS Secrets Manager

```bash
# MongoDB URI
aws secretsmanager create-secret \
  --name iap/mongodb-uri \
  --secret-string "your-mongodb-connection-string"

# JWT Secrets
aws secretsmanager create-secret \
  --name iap/jwt-secret \
  --secret-string "$(openssl rand -hex 32)"

aws secretsmanager create-secret \
  --name iap/jwt-refresh-secret \
  --secret-string "$(openssl rand -hex 32)"

# Redis
aws secretsmanager create-secret \
  --name iap/redis-host \
  --secret-string "your-elasticache-endpoint"

# API Credentials (after obtaining them)
aws secretsmanager create-secret \
  --name iap/ebk-client-id \
  --secret-string "your-ebk-client-id"

aws secretsmanager create-secret \
  --name iap/ebk-client-secret \
  --secret-string "your-ebk-client-secret"
```

### Step 4: Request SSL Certificate

```bash
# Request certificate from AWS Certificate Manager
aws acm request-certificate \
  --domain-name your-domain.com \
  --subject-alternative-names '*.your-domain.com' \
  --validation-method DNS
```

Follow the DNS validation instructions to prove domain ownership.

### Step 5: Deploy Infrastructure

```bash
# Navigate to aws directory
cd aws

# Deploy CloudFormation stack
aws cloudformation create-stack \
  --stack-name iap-production \
  --template-body file://cloudformation-template.yaml \
  --parameters \
    ParameterKey=Environment,ParameterValue=production \
    ParameterKey=DomainName,ParameterValue=your-domain.com \
    ParameterKey=CertificateArn,ParameterValue=arn:aws:acm:... \
  --capabilities CAPABILITY_IAM
```

### Step 6: Set Up GitHub Secrets

In your GitHub repository settings, add these secrets:

- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_ACCOUNT_ID`
- `AWS_REGION`
- `DOMAIN` (your-domain.com)

### Step 7: Deploy Application

```bash
# Push to main branch to trigger deployment
git push origin main
```

The GitHub Actions workflow will:
1. Run tests
2. Build Docker images
3. Push to ECR
4. Update ECS services
5. Run smoke tests

### Step 8: Configure DNS

After deployment, get the Load Balancer DNS:

```bash
aws cloudformation describe-stacks \
  --stack-name iap-production \
  --query 'Stacks[0].Outputs[?OutputKey==`LoadBalancerDNS`].OutputValue' \
  --output text
```

Add DNS records:
- `A` record: `your-domain.com` → Load Balancer DNS (using ALIAS)
- `A` record: `api.your-domain.com` → Load Balancer DNS (using ALIAS)

---

## Option 2: Google Cloud Run Deployment

### Step 1: Set Up GCP Project

```bash
# Create new project
gcloud projects create iap-production --name="IAP Production"

# Set project
gcloud config set project iap-production

# Enable required APIs
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable secretmanager.googleapis.com
gcloud services enable compute.googleapis.com
```

### Step 2: Set Up Databases

**MongoDB:** Use MongoDB Atlas (same as AWS instructions)

**Redis:** Create Memorystore instance

```bash
gcloud redis instances create iap-redis \
  --size=1 \
  --region=us-central1 \
  --redis-version=redis_6_x
```

### Step 3: Configure Secrets

```bash
# Create secrets
echo -n "your-mongodb-uri" | gcloud secrets create mongodb-uri --data-file=-
echo -n "$(openssl rand -hex 32)" | gcloud secrets create jwt-secret --data-file=-
echo -n "your-ebk-client-id" | gcloud secrets create ebk-client-id --data-file=-
# ... add all other secrets
```

### Step 4: Create Artifact Registry

```bash
gcloud artifacts repositories create iap-repo \
  --repository-format=docker \
  --location=us-central1
```

### Step 5: Deploy with Cloud Build

```bash
# Submit build
gcloud builds submit --config=cloudbuild.yaml \
  --substitutions=_REGION=us-central1,_DOMAIN=your-domain.com
```

### Step 6: Set Up Load Balancing and SSL

```bash
# Reserve static IP
gcloud compute addresses create iap-ip --global

# Create SSL certificate
gcloud compute ssl-certificates create iap-ssl \
  --domains=your-domain.com,api.your-domain.com \
  --global
```

Follow GCP documentation to set up:
1. Backend services pointing to Cloud Run services
2. URL map for routing
3. Target HTTPS proxy
4. Forwarding rule

### Step 7: Configure GitHub Secrets

Add to GitHub:
- `GCP_PROJECT_ID`
- `GCP_WORKLOAD_IDENTITY_PROVIDER`
- `GCP_SERVICE_ACCOUNT`
- `DOMAIN`

### Step 8: Set Up DNS

Point your domain's A records to the reserved static IP.

---

## Post-Deployment Steps

### 1. Verify Deployment

```bash
# Test health endpoints
curl https://api.your-domain.com/health
curl https://your-domain.com

# Check logs (AWS)
aws logs tail /ecs/iap-backend --follow

# Check logs (GCP)
gcloud run logs read iap-backend --limit=50
```

### 2. Monitor Application

- AWS: Set up CloudWatch dashboards and alarms
- GCP: Use Cloud Monitoring dashboards

### 3. Set Up Backups

Configure automated database backups:
- MongoDB Atlas: Enable continuous backups
- Redis: Enable snapshots (ElastiCache) or backups (Memorystore)

### 4. Configure Auto-Scaling

Both platforms provide auto-scaling, but verify limits:
- AWS ECS: Check auto-scaling policies in CloudFormation
- GCP Cloud Run: Verify min/max instances in service configs

---

## Rollback Procedure

### AWS ECS

```bash
# List previous task definitions
aws ecs list-task-definitions --family-prefix iap-backend

# Update service to previous version
aws ecs update-service \
  --cluster production-iap-cluster \
  --service production-iap-backend \
  --task-definition iap-backend:PREVIOUS_VERSION
```

### Google Cloud Run

```bash
# List revisions
gcloud run revisions list --service=iap-backend

# Route traffic to previous revision
gcloud run services update-traffic iap-backend \
  --to-revisions=PREVIOUS_REVISION=100
```

---

## Troubleshooting

### Services not starting

1. Check logs for errors
2. Verify environment variables and secrets
3. Ensure database connectivity
4. Check security group/firewall rules

### High latency

1. Check database performance metrics
2. Verify Redis cache is working
3. Review application logs for slow queries
4. Consider upgrading instance types

### 504 Gateway Timeout

1. Increase container timeout settings
2. Check for long-running operations
3. Verify health check configurations

---

## Cost Optimization

- Use reserved instances for predictable workloads
- Set appropriate auto-scaling limits
- Enable cost monitoring and alerts
- Use spot instances for non-critical workloads
- Implement caching aggressively
