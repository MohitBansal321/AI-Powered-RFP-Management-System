# AI-Powered RFP Management System - Frontend

This is the frontend application for the AI-Powered RFP Management System, built with React, TypeScript, and Vite.

## Features

-   **Natural Language RFP Creation**: Interface to describe procurement needs in plain English.
-   **Dashboard**: View and manage created RFPs.
-   **Vendor Management**: Add, edit, and delete vendor information.
-   **RFP Details**: View structured RFP data, send to vendors, and view proposals.
-   **Proposal Comparison**: AI-powered comparison of vendor proposals with scoring and recommendations.

## Tech Stack

-   **Framework**: React 19
-   **Build Tool**: Vite
-   **Language**: TypeScript
-   **Styling**: TailwindCSS
-   **Icons**: Lucide React
-   **HTTP Client**: Axios
-   **Routing**: React Router DOM

### Configuration
The application uses environment variables for configuration.
1.  Copy `.env.example` to `.env`:
    ```bash
    cp .env.example .env
    ```
2.  Update `VITE_API_URL` if your backend is running on a different port or host.

### Technology Choice Justification
We chose **React 19** with **Vite** instead of a traditional Create React App (CRA) setup:
-   **Performance**: Vite uses native ES modules for development, resulting in near-instant server start and hot module replacement (HMR), significantly improving the developer experience.
-   **Modern Tooling**: React 19 introduces new features like Actions and improved hooks that simplify state management and data fetching.
-   **TypeScript**: The project is built with TypeScript to ensure type safety, which is critical for managing the complex data structures involved in RFPs and proposals.
-   **TailwindCSS**: Provides a utility-first approach to styling that speeds up development and ensures a consistent design system without writing custom CSS files.

## Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/          # Page components (Home, Vendors, RfpDetails)
├── services/       # API service definitions
├── assets/         # Static assets
├── App.tsx         # Main application component
└── main.tsx        # Entry point
```

## Getting Started

### Prerequisites

-   Node.js (v18 or later)
-   Backend server running (see root README)

### Installation

1.  Install dependencies:
    ```bash
    npm install
    ```

2.  Start the development server:
    ```bash
    npm run dev
    ```

The application will be available at `http://localhost:5173`.

## Scripts

-   `npm run dev`: Start the development server
-   `npm run build`: Build for production
-   `npm run preview`: Preview the production build
-   `npm run lint`: Run ESLint
