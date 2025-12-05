# API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

### Register
`POST /auth/register`
- **Body**: `{ email, password, firstName, lastName, phoneNumber, role }`
- **Response**: `{ success: true, token, user }`

### Login
`POST /auth/login`
- **Body**: `{ email, password }`
- **Response**: `{ success: true, token, user }`

### Get Profile
`GET /auth/profile`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: `{ success: true, data: user }`

## Projects

### Get All Projects
`GET /projects`
- **Query**: `page`, `limit`, `status`, `county`
- **Response**: `{ success: true, data: [projects], pagination }`

### Create Project
`POST /projects`
- **Body**: `{ title, description, county, projectType, plotNumber, estimatedCost, plotSize }`
- **Response**: `{ success: true, data: project }`

### Upload Documents
`POST /projects/:id/upload`
- **Form Data**: `documents` (files)
- **Response**: `{ success: true, data: project }`

### Submit Project
`POST /projects/:id/submit`
- **Response**: `{ success: true, data: project }`
- **Note**: Triggers AI analysis

## Professionals

### Get Professionals
`GET /professionals`
- **Query**: `profession`, `verified`, `county`
- **Response**: `{ success: true, data: [professionals] }`

### Register as Professional
`POST /professionals/register`
- **Body**: `{ profession, registrationNumber, verificationBody, licenseExpiry, experience }`
- **Response**: `{ success: true, data: professional }`

### Verify Professional (Admin/Official)
`POST /professionals/:id/verify`
- **Response**: `{ success: true, data: professional, verificationDetails }`

## Dashboard

### Get Stats
`GET /dashboard/stats`
- **Response**: `{ success: true, data: { totalProjects, approved, pending, ... } }`

### Get Analytics
`GET /dashboard/analytics`
- **Query**: `timeframe` (days)
- **Response**: `{ success: true, data: { projectsByStatus, projectsOverTime, ... } }`
