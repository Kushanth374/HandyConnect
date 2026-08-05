# HandyConnect

HandyConnect is a web application designed to connect customers with local service providers.

## Project Structure

```text
handyconnect/
├── client/                  # React Frontend (Vite)
│   ├── public/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── common/      # Button, Modal, Spinner, etc.
│   │   │   ├── layout/      # Navbar, Footer, Sidebar
│   │   │   ├── customer/    # Customer-specific components
│   │   │   ├── provider/    # Provider-specific components
│   │   │   └── admin/       # Admin-specific components
│   │   ├── pages/           # Route-level pages
│   │   │   ├── auth/
│   │   │   ├── customer/
│   │   │   ├── provider/
│   │   │   ├── admin/
│   │   │   └── common/
│   │   ├── context/         # React Context (Auth, Theme)
│   │   ├── hooks/           # Custom hooks
│   │   ├── services/        # Axios API calls
│   │   ├── utils/           # Helpers, constants
│   │   ├── styles/          # Global CSS
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                  # Node.js Backend
│   ├── src/
│   │   ├── config/          # DB, JWT, env config
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/      # Auth, error, upload
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # Express route files
│   │   ├── services/        # Business logic
│   │   ├── utils/           # Helpers
│   │   └── app.js           # Express app setup
│   ├── package.json
│   └── .env
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (running locally or via Atlas)

### Installation

1. Clone the repository.
2. Install dependencies:
   - For backend: `cd server && npm install`
   - For frontend: `cd client && npm install`

### Running the Application

- **Backend (Server)**:
  ```bash
  cd server
  npm run dev
  ```
  The server will run on `http://localhost:5000`.

- **Frontend (Client)**:
  ```bash
  cd client
  npm run dev
  ```
  The frontend will run on `http://localhost:5173`.
