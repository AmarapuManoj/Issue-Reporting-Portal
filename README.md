# Issue Reporting Portal

A modern, robust, and fully responsive centralized issue management platform designed to help teams report, prioritize, track, and resolve operational issues efficiently. 

This repository contains both the frontend client and the backend API server.

---

## 🚀 Key Features

### 👤 Employee / User Portal
* **Interactive Dashboard**: Quick summary of open, in-progress, and resolved issues.
* **Submit Issues**: Dynamic forms with priority levels (Low, Medium, High) and categorization.
* **Issue Tracking & History**: Searchable and filterable tables/card interfaces with real-time status updates.
* **Collaborative Logs**: View and post comments/activity logs on specific issues.

### 🛡️ Admin Portal
* **Comprehensive Control Center**: Overview of all organization issues and employee tasks.
* **Employee Management**: Direct actions to add, edit, or remove organization employees and assign roles.
* **Branding Settings**: Dynamic personalization options to update the portal name and upload custom branding logos persisted in MongoDB.
* **Email Notification Hub**: Configure global SMTP server details or Resend API key integrations, customize transactional templates (created, assigned, updated, resolved), and toggle alert events.
* **Security Settings**: Edit administrative account details and toggle Two-Factor Authentication (2FA).

### 🎨 Design & Standards Compliance
* **Modern UI**: Tailored color palettes, sleek dark modes, micro-animations, and dynamic sidebar layouts built using **Tailwind CSS v4**.
* **Responsive Layouts**: Designed to adapt perfectly to mobile, tablet, and desktop screens.
* **Accessibility (A11y)**: Built according to W3C ARIA guidelines, featuring explicit semantic landmark mappings (`<main>`, `<header>`, `<aside>`), linked forms (`htmlFor` / `id` bindings), and accessible button labels.
* **Search Engine Optimization (SEO)**: Custom title, meta description, and canonical URL management using a dynamic `useSEO` hook.

---

## 🛠️ Technology Stack

### Frontend (Client)
* **Core**: React 19, JavaScript (ES6+)
* **Styling**: Tailwind CSS v4, Lucide React Icons, Poppins Font Family
* **Routing**: React Router DOM 7
* **Build System**: Vite 8, Rolldown

### Backend (Server)
* **Runtime**: Node.js
* **Framework**: Express 5
* **Database**: MongoDB & Mongoose ODM
* **Authentication**: JSON Web Tokens (JWT) & Bcrypt.js
* **Email Transports**: Nodemailer (SMTP) & Resend API SDK

---

## 📁 Project Structure

```text
Issue-Reporting-Portal/
├── client/                 # React frontend application
│   ├── src/
│   │   ├── components/     # Layouts (AdminLayout, UserLayout)
│   │   ├── pages/          # Public, User, and Admin views
│   │   ├── services/       # API config and useSEO hook
│   │   └── main.jsx        # Entry point
│   ├── index.html          # Shell layout
│   └── package.json
├── server/                 # Express backend API server
│   ├── models/             # Mongoose schemas (User, Issue, EmailSettings)
│   ├── routes/             # Router endpoints (Auth, Issues, Settings)
│   ├── server.js           # Server initializer
│   └── package.json
└── README.md               # Main repository documentation
```

---

## ⚙️ Installation & Setup

### Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher recommended)
* [MongoDB](https://www.mongodb.com/) (Local instance or Atlas Cluster)

### 1. Clone the Repository
```bash
git clone https://github.com/AmarapuManoj/Issue-Reporting-Portal.git
cd Issue-Reporting-Portal
```

### 2. Backend Server Configuration
1. Navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `server` folder:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   ```
4. Start the backend server in development mode:
   ```bash
   npm run dev
   ```

### 3. Frontend Client Configuration
1. Open a new terminal and navigate to the `client` directory:
   ```bash
   cd client
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. To build production assets:
   ```bash
   npm run build
   ```

---

## 📝 License
This project is licensed under the ISC License.
