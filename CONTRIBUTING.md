# Contributing to Instant Approval Processes (IAP)

Thank you for your interest in contributing to the IAP project! This document provides guidelines for contributing to the project.

## Code of Conduct

This project adheres to a Code of Conduct that all contributors are expected to follow. Please read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before contributing.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the existing issues to avoid duplicates. When creating a bug report, include:

- **Clear title and description**
- **Steps to reproduce** the problem
- **Expected vs actual behavior**
- **Screenshots** if applicable
- **Environment details** (OS, Node version, browser, etc.)

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion:

- Use a clear and descriptive title
- Provide a detailed description of the proposed feature
- Explain why this enhancement would be useful
- Include mockups or examples if applicable

### Pull Requests

1. **Fork the repository** and create your branch from `main`
2. **Make your changes** following our coding standards
3. **Test your changes** thoroughly
4. **Update documentation** as needed
5. **Submit a pull request** with a clear description

## Development Setup

### Prerequisites

- Node.js 18+
- Python 3.10+
- Docker & Docker Compose
- MongoDB
- Redis

### Local Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/instant-approval-processes.git
cd instant-approval-processes

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Start services with Docker Compose
cd ..
docker-compose up
```

## Coding Standards

### JavaScript/Node.js

- Use ES6+ features
- Follow Airbnb JavaScript Style Guide
- Use async/await over callbacks
- Add JSDoc comments for functions
- Keep functions small and focused
- Write meaningful variable names

### Python

- Follow PEP 8 style guide
- Use type hints where appropriate
- Add docstrings to functions and classes
- Keep functions pure when possible

### Git Commit Messages

- Use present tense ("Add feature" not "Added feature")
- Use imperative mood ("Move cursor to..." not "Moves cursor to...")
- Limit first line to 72 characters
- Reference issues and pull requests

Example:
```
Add M-Pesa payment integration

- Implement STK Push functionality
- Add payment callback handler
- Update application model with payment status

Fixes #123
```

## Testing

### Backend Tests

```bash
cd backend
npm test
```

### Frontend Tests

```bash
cd frontend
npm test
```

### Integration Tests

```bash
docker-compose -f docker-compose.test.yml up
```

## Project Structure

```
instant-approval-processes/
├── backend/          # Node.js Express API
├── frontend/         # React application
├── ai_service/       # Python AI service
├── verification_service/  # Professional verification
├── aws/              # AWS deployment configs
├── gcp/              # GCP deployment configs
├── docs/             # Documentation
└── scripts/          # Deployment scripts
```

## API Design Guidelines

- Use RESTful principles
- Return proper HTTP status codes
- Include error messages in responses
- Version your APIs (e.g., `/api/v1/`)
- Document all endpoints

## Security Guidelines

- Never commit sensitive data (API keys, passwords)
- Use environment variables for configuration
- Validate all user inputs
- Sanitize data before database operations
- Use parameterized queries
- Implement rate limiting
- Keep dependencies updated

## Documentation

- Update README.md for major features
- Add inline code comments for complex logic
- Update API documentation
- Include examples in documentation

## Questions?

Feel free to open an issue with your question or contact:
- **Email**: support@instantapproval.co.ke
- **Phone**: 0704072989
- **Developers**: Kelvin Karani, Margaret Waithera

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
