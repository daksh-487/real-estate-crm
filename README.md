<div align="center">

<img src="https://img.shields.io/badge/PropCRM-Professional%20Real%20Estate%20CRM-5b73e8?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiPjxwYXRoIGQ9Ik0zIDlsOC04IDggOHYxMWEyIDIgMCAwIDEtMiAySDE1di03SDl2N0g1YTIgMiAwIDAgMS0yLTJ6Ii8+PC9zdmc+" alt="PropCRM"/>

# 🏠 PropCRM — Professional Real Estate CRM

### *A full-stack, internship-level Real Estate CRM platform built with React, Node.js & PostgreSQL*

[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)](https://reactjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![Node.js](https://img.shields.io/badge/Node.js-20-339933?style=flat-square&logo=nodedotjs)](https://nodejs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql)](https://postgresql.org)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat-square&logo=prisma)](https://prisma.io)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite)](https://vitejs.dev)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

<br/>

**[View Demo](#-screenshots) · [Quick Start](#-quick-start) · [API Docs](#-api-reference) · [Report Bug](https://github.com/daksh-487/real-estate-crm/issues)**

</div>

---

## 📸 Screenshots

<table>
  <tr>
    <td align="center"><b>🔐 Login</b></td>
    <td align="center"><b>📊 Admin Dashboard</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/login.png" alt="Login Page" width="100%"/></td>
    <td><img src="docs/screenshots/dashboard.png" alt="Dashboard" width="100%"/></td>
  </tr>
  <tr>
    <td align="center"><b>👥 Lead Pipeline</b></td>
    <td align="center"><b>🏘️ Properties Catalog</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/leads.png" alt="Leads" width="100%"/></td>
    <td><img src="docs/screenshots/properties.png" alt="Properties" width="100%"/></td>
  </tr>
  <tr>
    <td align="center"><b>📅 Follow-ups</b></td>
    <td align="center"><b>⚙️ Admin Settings</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/followups.png" alt="Follow-ups" width="100%"/></td>
    <td><img src="docs/screenshots/settings.png" alt="Settings" width="100%"/></td>
  </tr>
</table>

---

## ✨ Features

### 🎯 Core Modules

| Module | Features |
|--------|----------|
| **Lead Management** | Multi-source capture · Pipeline status tracking · Agent assignment · Follow-up reminders |
| **Property Management** | CRUD listings (residential/commercial/industrial) · Availability status · ₹ pricing · Search & filter |
| **Deal / Transaction** | Kanban pipeline (Inquiry → Closed) · Commission calculation · Stage tracking · Deal analytics |
| **Client Management** | Buyer/seller profiles · Interaction history · Link to leads & deals |
| **Follow-up System** | Scheduled reminders · Overdue alerts · Call/Email/Meeting types |
| **Reports & Analytics** | Revenue charts · Lead funnel · Agent performance · Conversion rates |
| **Notification Center** | In-app bell · Unread badge · Mark as read · Real-time polling |
| **Admin Settings** | User CRUD · Role management · Commission rate defaults · Company profile |

### 👤 Role-Based Access Control

```
ADMIN    → Full access: all modules + settings + user management
MANAGER  → Dashboard + Leads + Properties + Deals + Reports
AGENT    → Personal dashboard + assigned leads + deals
```

### 🎨 UI/UX Highlights
- **Material Dashboard** inspired design (Creative Tim style)
- Floating gradient icon boxes on KPI cards
- Dark rounded sidebar with gradient active state
- Chart cards with colored gradient headers
- Loading skeletons on all data tables
- Empty state illustrations
- Toast notifications for all actions
- Confirm dialogs before destructive actions
- Fully responsive — mobile, tablet & desktop

---

## 🏗️ Architecture

```
real-estate-crm/
├── client/                    # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.tsx        # Sidebar + TopBar layout
│   │   │   ├── PrivateRoute.tsx
│   │   │   └── ui/
│   │   │       └── shared.tsx    # Skeletons, EmptyState, ConfirmDialog
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx   # JWT auth state
│   │   ├── lib/
│   │   │   └── axios.ts          # API client with interceptors
│   │   └── pages/
│   │       ├── Login.tsx
│   │       ├── AdminDashboard.tsx
│   │       ├── ManagerDashboard.tsx
│   │       ├── AgentPanel.tsx
│   │       ├── Leads.tsx
│   │       ├── Properties.tsx
│   │       ├── Deals.tsx
│   │       ├── FollowUps.tsx
│   │       ├── Reports.tsx
│   │       └── Settings.tsx
│   └── package.json
│
├── server/                    # Express + TypeScript backend
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.ts
│   │   │   ├── leadController.ts
│   │   │   ├── propertyController.ts
│   │   │   ├── dealController.ts
│   │   │   ├── clientController.ts
│   │   │   ├── reportController.ts
│   │   │   ├── notificationController.ts
│   │   │   └── activityController.ts
│   │   ├── middleware/
│   │   │   └── auth.ts           # JWT verify + RBAC guards
│   │   ├── routes/
│   │   │   └── index.ts
│   │   ├── lib/
│   │   │   └── prisma.ts         # Singleton Prisma client
│   │   ├── app.ts
│   │   └── index.ts
│   ├── prisma/
│   │   ├── schema.prisma         # Full data model
│   │   └── seed.ts               # Realistic Indian RE data
│   └── package.json
│
└── README.md
```

---

## 🗄️ Database Schema

```prisma
User       → Role (ADMIN | MANAGER | AGENT)
Lead       → source, status, budgetMax, assignedAgent, followUpDate
Property   → type, subType, price, bedrooms, status, agent
Deal       → stage, dealValue, commissionRate, commissionAmount
Client     → name, email, phone, type (BUYER | SELLER)
Activity   → type (CALL | EMAIL | MEETING | NOTE), scheduledAt
Notification → message, isRead, userId
```

**Full ERD:** 7 tables, 15+ relations, UUID primary keys, Prisma migrations.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm / yarn

### 1. Clone & Install

```bash
git clone https://github.com/daksh-487/real-estate-crm.git
cd real-estate-crm

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Environment Setup

```bash
# server/.env
cp server/.env.example server/.env
```

Edit `server/.env`:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/propcrm"
JWT_SECRET="your_super_secret_key_here"
PORT=5000
```

### 3. Database Setup

```bash
cd server

# Run migrations
npx prisma migrate dev --name init

# Seed with realistic Indian real estate data
npx prisma db seed
```

The seed script creates:
- **7 users** (1 Admin, 2 Managers, 4 Agents) across Mumbai, Pune, Bangalore
- **8 clients** (buyers & sellers)
- **15 properties** (apartments, villas, commercial, land)
- **20 leads** with various pipeline stages
- **10 deals** at different transaction stages
- **Activities, notifications, and follow-ups**

### 4. Start Development Servers

```bash
# Terminal 1 — Backend
cd server && npm run dev
# → Server running on http://localhost:5000

# Terminal 2 — Frontend
cd client && npm run dev
# → App running on http://localhost:5173
```

### 5. Login

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@propcrm.in | password123 |
| **Manager** | manager1@propcrm.in | password123 |
| **Agent** | agent1@propcrm.in | password123 |

---

## 🔌 API Reference

### Authentication
```
POST   /api/auth/login           → { accessToken, user }
POST   /api/auth/register        → Create user (ADMIN only)
GET    /api/auth/users           → List all users (ADMIN only)
PUT    /api/auth/users/:id       → Update user (ADMIN only)
DELETE /api/auth/users/:id       → Delete user (ADMIN only)
```

### Leads
```
GET    /api/leads                → List leads (filtered by role)
POST   /api/leads                → Create lead
GET    /api/leads/stats          → KPI stats
GET    /api/leads/:id            → Get lead detail
PUT    /api/leads/:id            → Update lead
DELETE /api/leads/:id            → Delete lead
```

### Properties
```
GET    /api/properties           → List with filters
POST   /api/properties           → Create listing
GET    /api/properties/stats     → Availability stats
GET    /api/properties/:id       → Property detail
PUT    /api/properties/:id       → Update listing
DELETE /api/properties/:id       → Remove listing
```

### Deals
```
GET    /api/deals                → Kanban pipeline data
POST   /api/deals                → Create deal
GET    /api/deals/stats          → Deal analytics
PUT    /api/deals/:id/stage      → Move deal stage
DELETE /api/deals/:id            → Close/remove deal
```

### Reports & Analytics
```
GET    /api/reports/dashboard    → KPIs + charts data
GET    /api/reports/agents       → Agent performance table
```

### Notifications
```
GET    /api/notifications        → Last 10 + unread count
PUT    /api/notifications/:id/read     → Mark single read
PUT    /api/notifications/read-all     → Mark all read
```

### Activities / Follow-ups
```
GET    /api/activities/follow-ups      → All follow-ups
POST   /api/activities               → Create activity/follow-up
```

All protected routes require `Authorization: Bearer <token>` header.

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| **React 18** | UI framework with hooks |
| **TypeScript** | Type safety throughout |
| **Vite 5** | Lightning-fast dev server & bundler |
| **TailwindCSS v4** | Utility-first styling |
| **Recharts** | Revenue charts, donut charts, area charts |
| **Lucide React** | 500+ consistent SVG icons |
| **React Router v6** | Client-side routing with protected routes |
| **Axios** | HTTP client with JWT interceptors |
| **react-hot-toast** | Elegant toast notifications |

### Backend
| Technology | Purpose |
|-----------|---------|
| **Node.js + Express** | REST API server |
| **TypeScript** | Full type safety |
| **Prisma ORM** | Type-safe database access |
| **PostgreSQL** | Primary relational database |
| **JWT** | Stateless authentication |
| **bcryptjs** | Password hashing |
| **dotenvx** | Environment variable management |
| **nodemon + ts-node** | Hot reload in development |

---

## 📋 Problem Statement Coverage

This project fulfills all 9 modules from the Real Estate CRM Requirements:

| # | Module | Status |
|---|--------|--------|
| 1 | Lead Management | ✅ Multi-source capture, pipeline, assignment, reminders |
| 2 | Property Management | ✅ Full CRUD, search, filter, availability tracking |
| 3 | Client Management | ✅ Buyer/seller profiles, interaction history |
| 4 | Deal / Transaction Management | ✅ Kanban board, commission calc, stage tracking |
| 5 | Communication & Follow-ups | ✅ Activity timeline, follow-up scheduler, overdue alerts |
| 6 | Agent / User Management | ✅ RBAC (Admin/Manager/Agent), agent dashboard, task assignment |
| 7 | Reports & Analytics | ✅ Revenue charts, funnel, agent performance, KPIs |
| 8 | Integration Features | ✅ REST API, JWT auth, role-based endpoints |
| 9 | Mobile & Accessibility | ✅ Fully responsive, collapsible sidebar, mobile hamburger |

---

## 🔒 Security Features

- **JWT Authentication** — Stateless tokens with 15-min expiry
- **Role-Based Access Control** — Middleware guards on every route
- **Password Hashing** — bcrypt with salt rounds
- **CORS Configuration** — Whitelist-only origins
- **Input Validation** — Type-safe Prisma queries prevent SQL injection
- **Environment Variables** — Secrets never committed to git

---

## 📦 Environment Variables

```env
# server/.env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
JWT_SECRET="your_jwt_secret_minimum_32_chars"
PORT=5000
NODE_ENV=development
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

<div align="center">

**Built with ❤️ for the Real Estate CRM Internship Assignment**

*React · TypeScript · Node.js · PostgreSQL · Prisma · TailwindCSS*

⭐ **Star this repo if it helped you!** ⭐

</div>
