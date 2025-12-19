# Frontend - B2B Product Management System

Modern React frontend for Product Information Management system.

## Features

- 🎨 Modern UI with Tailwind CSS
- 🌙 Dark mode support
- 🔄 Real-time search
- 📱 Responsive design
- ✨ Smooth animations with Framer Motion
- 🔐 JWT authentication
- 📄 PDF generation interface

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

The frontend proxies API requests to `http://localhost:8000` by default (configured in `vite.config.js`).

### 3. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### 4. Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/
│   └── ui/              # Reusable UI components
├── pages/               # Page components
├── services/            # API services
├── store/               # State management (Zustand)
├── lib/                 # Utilities
├── index.css            # Global styles
└── main.jsx             # Entry point
```

## Pages

- **Login** - Authentication
- **Dashboard** - Overview and stats
- **Products** - Product management with search
- **Brands** - Brand management
- **Categories** - Category management (nested support)
- **PDF Generator** - Generate price list PDFs

## Technologies

- React 18
- Vite
- Tailwind CSS
- Framer Motion
- React Query
- Zustand
- Axios
- React Router
