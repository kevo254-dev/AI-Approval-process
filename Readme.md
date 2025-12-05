# Instant Approval Processes (IAP)

A comprehensive, production-ready building plan approval system for County Governments in Kenya.

## 🏗️ Project Overview

Instant Approval Processes (IAP) is a modern platform designed to streamline the building plan approval process. It integrates:
- **Multi-role User Management**: For Applicants, Professionals, County Officials, and Admins.
- **AI-Powered Analysis**: Automatic building plan reading and compliance checking against Kenya Building Code.
- **Professional Verification**: Real-time integration with EBK, BORAQS, NCA, and ISK.
- **M-Pesa Payment Integration**: Seamless mobile money payments for application fees.
- **Digital Approval Workflow**: Efficient review process with digital certificates.

## 🚀 Technology Stack

- **Backend**: Node.js, Express, MongoDB, Redis
- **Frontend**: React, Vite, Tailwind CSS
- **AI Service**: Python, FastAPI, PyTorch/Computer Vision
- **Verification Service**: Python, Flask
- **Payment**: M-Pesa Daraja API (STK Push)
- **Deployment**: Docker, Nginx, AWS ECS / Google Cloud Run

## 🛠️ Prerequisites

- Docker & Docker Compose
- Node.js (v18+)
- Python (v3.10+)

## 📦 Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/instant-approval-processes.git
   cd instant-approval-processes
   ```

2. **Environment Configuration**
   Copy the example environment file and update variables:
   ```bash
   cp backend/.env.example backend/.env
   ```
   
   **For M-Pesa payments** (sandbox for development):
   - Get sandbox credentials from [Safaricom Daraja Portal](https://developer.safaricom.co.ke)
   - Update `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, and `MPESA_PASSKEY`
   - Set `MPESA_CALLBACK_URL` to your ngrok URL for local testing

3. **Start with Docker Compose (Recommended)**
   ```bash
   docker-compose up --build
   ```
   This will start all services:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - AI Service: http://localhost:8000
   - Verification Service: http://localhost:8001
   - MongoDB: localhost:27017
   - Redis: localhost:6379

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Manual Verification
1. Access the frontend at http://localhost:3000
2. Register a new account
3. Upload a building plan (PDF/DWG)
4. Check the AI analysis results

## 📚 API Documentation

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for detailed endpoint descriptions.

## 🌍 SDG Alignment

- **SDG 9**: Industry, Innovation, and Infrastructure - By digitizing construction approvals.
- **SDG 11**: Sustainable Cities and Communities - Ensuring safe and compliant buildings.
- **SDG 16**: Peace, Justice, and Strong Institutions - Promoting transparency in government processes.

## 👥 Developers

- **Kelvin Karani**
- **Margaret Waithera**

## 📞 Contact

- **Phone**: 0704072989

## 📄 License

MIT License

## 🚀 Production Deployment

For production deployment to AWS ECS or Google Cloud Run, see:
- [Deployment Guide](./docs/DEPLOYMENT.md) - Complete deployment instructions
- [API Credentials Guide](./docs/API_CREDENTIALS_GUIDE.md) - How to obtain real API access
- [AI Training Guide](./docs/AI_TRAINING_GUIDE.md) - Model training instructions

### Quick Deploy

**AWS ECS:**
```bash
./scripts/deploy-aws.sh production us-east-1
```

**Google Cloud Run:**
```bash
./scripts/deploy-gcp.sh YOUR_PROJECT_ID us-central1
```

### Production Features

- ✅ AWS ECS & Google Cloud Run configurations
- ✅ SSL/TLS with automatic certificate management
- ✅ Auto-scaling and load balancing
- ✅ Real API integration with Kenyan government services
- ✅ CI/CD pipelines with GitHub Actions
- ✅ Production-optimized Docker containers
- ✅ Comprehensive monitoring and logging
- ✅ AI model training infrastructure
