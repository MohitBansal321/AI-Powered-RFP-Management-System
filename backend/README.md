# AI-Powered RFP Management System - Backend

## Project Setup

### Prerequisites
- Node.js (v18+)
- MongoDB (Local or Atlas)
- Gmail Account (for SMTP/IMAP) with App Password enabled.
- Google Gemini API Key.

### Installation
1.  Clone the repository and navigate to the `backend` folder.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Set up environment variables:
    - Copy `.env.example` to `.env`.
    - Update the values with your credentials.

### Configuration (Email)
To enable email sending and receiving:
1.  Enable 2-Step Verification on your Google Account.
2.  Generate an App Password (search "App Passwords" in Google Account settings).
3.  Use your Gmail address as `EMAIL_USER` and the App Password as `EMAIL_PASS`.

### Running Locally
```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

## Tech Stack
- **Framework**: NestJS (Node.js)
- **Database**: MongoDB (via Mongoose)
- **AI Provider**: Google Gemini (via `@google/generative-ai`)
- **Email**: Nodemailer (SMTP) & Imap-Simple (IMAP)
- **Documentation**: Swagger (available at `/api` when running)

### Technology Choice Justification
While **Node.js with Express** is a common choice for backends, we chose **NestJS** for this project for several reasons:
-   **Architecture**: NestJS provides a structured, opinionated architecture (Controllers, Services, Modules) out of the box, which promotes cleaner code and better maintainability compared to a raw Express setup.
-   **TypeScript Support**: NestJS is built with TypeScript, ensuring type safety across the entire backend, which reduces runtime errors and improves developer productivity.
-   **Scalability**: The modular nature of NestJS makes it easier to scale the application and add new features without creating a "spaghetti code" mess.
-   **Dependency Injection**: Its powerful DI system makes testing and component decoupling much easier.

## API Documentation
The API is documented using Swagger. Start the server and visit:
`http://localhost:3000/api`

### Main Endpoints
- **POST /rfps**: Create a new RFP from natural language.
  - Body: `{ "request": "I need 10 laptops..." }`
- **POST /rfps/:id/send**: Send an RFP to selected vendors.
  - Body: `{ "vendorIds": ["..."] }`
- **POST /proposals**: Manually create a proposal.
- **POST /proposals/check-emails**: Manually trigger email checking for new proposals.
- **GET /proposals/rfp/:rfpId**: Get all proposals for a specific RFP.
- **GET /proposals/compare/:rfpId**: Get AI-powered comparison of proposals.

### Helper Scripts
- **check_models.sh**: Verifies your Google Gemini API key and lists available models.
  ```bash
  ./check_models.sh
  ```

## Decisions & Assumptions

### Key Design Decisions
- **AI-First Approach**: The system relies heavily on AI for parsing unstructured data (RFP requests, vendor emails) into structured JSON.
- **Email-Based Workflow**: Vendors interact via standard email, removing the need for them to log into a portal.
- **Stateless AI**: We use the LLM as a processing engine without maintaining long-term conversation history for each parsing task.

### Assumptions
- **Email Format**: We assume vendors reply to the RFP email or include the RFP ID in the subject line for tracking.
- **Single Tenant**: The system is designed for a single organization/user.
- **Gemini API**: We assume the user has a valid API key with access to `gemini-2.0-flash` or similar models.

## AI Tools Usage
- **Google Gemini**: Used for:
    - Parsing natural language RFP requests into structured data (items, budget, deadline).
    - Extracting structured proposal data (price, timeline) from vendor email bodies.
    - Generating comparison summaries and recommendations.
