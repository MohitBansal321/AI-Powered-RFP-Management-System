# AI-Powered RFP Management System

## Overview
This is an AI-powered Request for Proposal (RFP) management system designed to streamline the procurement process. It allows users to create RFPs from natural language, manage vendors, send RFPs via email, and automatically parse and compare vendor proposals using AI.

## Project Structure
- **frontend/**: React + TypeScript + Vite application for the user interface.
- **backend/**: NestJS application for the API, database interactions, email processing, and AI integration.

## Prerequisites
- Node.js (v18 or later recommended)
- MongoDB (running locally or via Atlas)
- Google Gemini API Key (for AI features)
- Gmail Account with App Password (for sending/receiving emails)

## Getting Started

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Fill in your MongoDB URI, AI API Key, and Email credentials.
4. Start the server:
   ```bash
   npm run start:dev
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   - Copy `.env.example` to `.env`:
     ```bash
     cp .env.example .env
     ```
   - Update `VITE_API_URL` if your backend is not running on `http://localhost:3000`.
4. Start the development server:
   ```bash
   npm run dev
   ```

### Seed Data
The application starts with an empty database. There are no seed scripts required.
-   **Vendors**: You can add vendors manually via the "Vendors" tab in the frontend.
-   **RFPs**: Create your first RFP using the AI assistant on the home page.

## Features
- **Natural Language RFP Creation**: Describe your needs in plain English, and the system generates a structured RFP.
- **Vendor Management**: Add and manage vendor details.
- **Email Integration**: Send RFPs to vendors and automatically receive/parse their proposals.
- **AI Comparison**: Automatically compare proposals based on price, timeline, and other criteria.

## Tech Stack
- **Frontend**: React 19, TypeScript, Vite, TailwindCSS, Lucide React
- **Backend**: NestJS, Express, Mongoose
- **Database**: MongoDB
- **AI Provider**: Google Gemini (via `@google/generative-ai`)
- **Email Service**: Nodemailer (SMTP) & imap-simple (IMAP) for Gmail integration

## API Documentation

The backend API is fully documented using **Swagger**, which allows you to explore all endpoints and test them interactively.
-   **Swagger UI**: `http://localhost:3000/api` (when backend is running)

### RFPs
### RFPs
- **POST /rfps**: Create a new RFP from natural language
  - **Body**:
    ```json
    { "request": "I need 20 laptops for engineering team, budget 50k" }
    ```
  - **Success Response**:
    ```json
    {
      "_id": "65fab...",
      "title": "Laptops for Engineering",
      "status": "Draft",
      "structuredData": { "budget": "50k", "items": [...] }
    }
    ```
  - **Error Response**:
    ```json
    { "statusCode": 400, "message": "Request cannot be empty" }
    ```
- **GET /rfps**: Get all RFPs
- **GET /rfps/:id**: Get a specific RFP details
- **POST /rfps/:id/send**: Send RFP to selected vendors
  - **Body**:
    ```json
    { "vendorIds": ["65fab...", "65fac..."] }
    ```
  - **Success Response**:
    ```json
    { "success": true, "message": "RFP sent to 2 vendors" }
    ```
  - **Error Response**:
    ```json
    { "statusCode": 404, "message": "RFP not found" }
    ```

### Vendors
- `POST /vendors`: Create a new vendor
- `GET /vendors`: Get all vendors
- `GET /vendors/:id`: Get vendor details
- `PATCH /vendors/:id`: Update vendor details
- `DELETE /vendors/:id`: Delete a vendor

### Proposals
- `GET /proposals`: Get all proposals
- `GET /proposals/rfp/:rfpId`: Get proposals for a specific RFP
- `POST /proposals/check-emails`: Trigger manual check for vendor email responses
- `GET /proposals/compare/:rfpId`: Run AI comparison for proposals

## Decisions & Assumptions
- **Single User System**: As per the requirements, no authentication or multi-tenant support is implemented. The app is designed for a single procurement manager.
- **Email Integration**: The system uses a real Gmail account for sending and receiving emails. It assumes vendors will reply to the emails sent by the system.
- **AI Parsing**: We assume vendor responses will be in English and contain relevant pricing and timeline information that the LLM can extract.
- **Data Persistence**: MongoDB is used for its flexibility with unstructured data, which fits well with the AI-generated JSON structures.

## AI Tools Usage
- **Development Assistant**: Used an AI coding assistant to scaffold the project structure, generate boilerplate code for NestJS modules and React components.
- **Debugging**: AI helped in resolving TypeScript errors and configuring the email service correctly.
- **Design**: The frontend UI components and Tailwind styling were generated with AI assistance to ensure a modern and clean aesthetic.
- **Logic**: AI suggested the logic for parsing emails and structuring the prompts for the Gemini API.

### Notable Prompts
-   *"Extract structured data from the following RFP request. Return ONLY a JSON object with fields: items, budget, deadline."* - Used in `AiService` to parse natural language.
-   *"Compare the following proposals for the given RFP. Return a JSON object with summary, recommendation, and scores."* - Used for the comparison feature.

### Learnings
-   **Structured Output**: Asking LLMs for "ONLY JSON" is crucial for reliable parsing, but a fallback cleanup step (removing markdown code blocks) is always necessary.
-   **Context Window**: Providing clear, concise context in the prompt improves accuracy significantly compared to vague instructions.

## License
MIT
