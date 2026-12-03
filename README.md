# SSS LegalTrack

**Legal Case Tracking and Document Retrieval System**

SSS LegalTrack is a web-based prototype designed to help organize legal case records, monitor case processing, manage documents, and support document retrieval within a legal department workflow.

The project was developed as a prototype to demonstrate how case information and supporting documents can be managed through a centralized application.

## Project Objectives

- Centralize legal case and document records.
- Monitor case status, assignments, and processing progress.
- Track submitted and missing case requirements.
- Support document uploading, viewing, downloading, and searching.
- Provide a structured workflow for handling legal cases and documents.

## Features

### 1. Dashboard

- Overview of legal case and document information.
- Summary statistics and recent records.

### 2. Case Management

- Register and manage legal cases.
- Store case titles, types, employer information, descriptions, and other details.
- Update case information and processing status.
- Track case assignments and routing stages.
- Maintain case requirements and their status.

### 3. Document Routing and Workflow Tracking

- Support routing across the following offices:
  - Administrative Officer (AO)
  - Clerk
  - EDMD
  - Lawyer
- Update case assignments, routing stages, and remarks.
- Monitor case processing status.

### 4. Document Management

- Upload and register legal documents.
- Store document information, including title, category, reference number, uploader, description, and keywords.
- Associate documents with related cases.
- View and download uploaded files.
- Update document review status and remarks.

**Supported file formats:** PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, and TXT.

**Maximum upload size:** 10 MB per file.

### 5. Legal Document Search

- Search registered document information.
- Filter documents by category and review status.
- Use document metadata and registered keywords to help locate records.

_Note: The current search functionality does not perform OCR or full-text searching inside uploaded document files._

### 6. Reports and Analytics

- Provides a reporting and analytics interface for viewing system information.

_The completeness and database integration of individual reports should be validated before relying on them for official reporting._

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Axios
- Lucide React

### Backend

- Node.js
- Express.js
- TypeScript
- Multer
- dotenv

### Database

- PostgreSQL
- node-postgres (`pg`)

### Development Tools

- Visual Studio Code
- Git and GitHub
- Postman
- pgAdmin

## Project Structure

```text
SSS-LegalTrack/
│
├── client/                     # React frontend
│
├── server/                     # Express backend
│   ├── src/
│   │   ├── config/             # Database configuration
│   │   ├── controllers/        # API controllers
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/             # API routes
│   │   ├── services/           # Database operations
│   │   ├── types/
│   │   ├── utils/
│   │   └── server.ts           # Backend entry point
│   │
│   └── uploads/
│       └── documents/          # Uploaded document files
│
├── docs/                       # Project documentation
├── sample-data/                # Sample data
├── screenshots/                # Application screenshots
│
├── .gitignore
└── README.md
```

## Local Installation and Setup

### Prerequisites

- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/TubiganJP/SSS-LegalTrack.git
cd SSS-LegalTrack
```

### 2. Configure the database

Create a PostgreSQL database named:

```text
sss_legaltrack
```

Ensure that the required database tables and columns are set up before running the application.

### 3. Configure backend environment variables

Navigate to the server directory:

```bash
cd server
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=sss_legaltrack
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
```

Replace the database credentials with your local PostgreSQL configuration.

**Important:** Do not commit your `.env` file or expose database credentials.

### 4. Install backend dependencies

From the `server` directory:

```bash
npm install
```

### 5. Install frontend dependencies

Open another terminal and navigate to the `client` directory:

```bash
cd client
npm install
```

### 6. Run the backend

From the `server` directory:

```bash
npm run dev
```

The backend API runs at:

```text
http://localhost:5000
```

### 7. Run the frontend

From the `client` directory:

```bash
npm run dev
```

The frontend is available at:

```text
http://localhost:5173
```

Keep both development servers running while using the application.

## API Endpoints

The backend provides REST API endpoints for case and document management.

### General

| Method | Endpoint         | Description                 |
| ------ | ---------------- | --------------------------- |
| GET    | `/`              | API welcome message         |
| GET    | `/api/health`    | Check API status            |
| GET    | `/api/db-health` | Check PostgreSQL connection |

### Case Management

| Method | Endpoint                      | Description                    |
| ------ | ----------------------------- | ------------------------------ |
| GET    | `/api/cases`                  | Retrieve all cases             |
| GET    | `/api/cases/:id`              | Retrieve a case by ID          |
| POST   | `/api/cases`                  | Register a new case            |
| PUT    | `/api/cases/:id`              | Update case information        |
| PUT    | `/api/cases/:id/status`       | Update case status and routing |
| PUT    | `/api/cases/:id/requirements` | Update case requirements       |

### Document Management

| Method | Endpoint                                | Description                        |
| ------ | --------------------------------------- | ---------------------------------- |
| GET    | `/api/documents`                        | Retrieve all documents             |
| GET    | `/api/documents/:id`                    | Retrieve document details          |
| POST   | `/api/documents`                        | Upload and register a document     |
| GET    | `/api/documents/search`                 | Search and filter documents        |
| PUT    | `/api/documents/:id/review`             | Update document review information |
| GET    | `/api/documents/:id/file`               | View an uploaded document          |
| GET    | `/api/documents/:id/file?download=true` | Download an uploaded document      |

### Document Search Parameters

The search endpoint supports:

- `q` — search term
- `category` — document category filter
- `reviewStatus` — document review status filter

Example:

```text
/api/documents/search?q=memorandum
```

## Current Project Status

**Status: Functional prototype under development.**

The application includes working case and document management functionality connected to a PostgreSQL database. Additional testing, refinement, and development are still needed before any production deployment.

## Known Limitations and Future Enhancements

Potential areas for further development include:

- User authentication and role-based access control.
- Comprehensive activity logs and audit trails.
- Document OCR and full-text content search.
- Document archiving and permanent deletion.
- Document version management.
- Notifications and processing deadline reminders.
- Database backup and recovery procedures.
- Improved reporting and analytics.
- Deployment within an authorized organizational network.

## Important Notice

SSS LegalTrack is an independent prototype developed for demonstration and evaluation purposes. It is not an official Social Security System (SSS) application and is not endorsed by SSS.

Only fictional or authorized sample information should be used during development and testing. Deployment, integration, and use with actual organizational records require appropriate authorization and security review.

## Developer

**John Patrick Tubigan**

GitHub: [@TubiganJP](https://github.com/TubiganJP)

Repository: [SSS-LegalTrack](https://github.com/TubiganJP/SSS-LegalTrack)
