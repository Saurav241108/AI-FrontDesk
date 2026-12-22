# AI FrontDesk

### Intelligent AI Receptionist & Business Management Platform

**Live Demo:** [AI FrontDesk](https://ai-front-desk-eosin.vercel.app/)

AI FrontDesk is an AI-powered receptionist and business management platform designed to modernize business communication, streamline appointment management, and simplify front-desk operations.

The platform brings business administration and intelligent customer communication together in one centralized system, providing a secure and scalable foundation for AI-driven receptionist services.

---

## Table of Contents

- [Overview](#overview)
- [Core Features](#core-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Security and Database](#security-and-database)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Author](#author)

---

## Overview

Traditional front-desk operations involve repetitive activities such as handling customer enquiries, managing appointments, coordinating staff, and maintaining business information.

AI FrontDesk simplifies these operations through an integrated platform combining business management, appointment scheduling, and AI-powered communication.

The primary objective is to provide an intelligent digital receptionist that helps businesses improve customer experience while reducing manual administrative workload.

## Core Features

### 1. Business Management
- Manage business profiles and information.
- Organize business-specific data.
- Provide secure business-owner access.

### 2. Appointment Management
- View and manage customer appointments.
- Create new appointments through the dashboard.
- Validate customer booking information.
- Check business availability and operating hours.
- Prevent conflicting appointment bookings.
- Cancel existing appointments.
- Retrieve appointment data through API endpoints.

**Appointment API Endpoints**

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/appointments` | Retrieve appointments |
| POST | `/api/appointments` | Create an appointment |
| PATCH | `/api/appointments` | Update or cancel an appointment |

### 3. Service Management
- Manage available business services.
- Configure service duration and pricing.
- Maintain business-specific service records.

### 4. Staff Management
- Manage staff information and profiles.
- Maintain staff roles.
- Associate staff members with individual businesses.

### 5. Business Hours Management
- Configure business operating hours.
- Manage opening and closing times.
- Maintain business-specific schedules.

### 6. AI Receptionist (In Development)
- AI-assisted customer communication.
- Intelligent appointment-handling workflows.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack application framework |
| TypeScript | Type-safe development |
| Tailwind CSS | Responsive user interface |
| Supabase | Backend infrastructure |
| PostgreSQL | Relational database |
| Supabase Auth | User authentication |
| Supabase RLS | Database access security |
| Vercel | Application deployment |
| Git & GitHub | Version control |

---

## System Architecture

```text
        USER / BUSINESS OWNER
                  |
                  v
           NEXT.JS FRONTEND
                  |
                  v
             SERVER / API
                  |
                  v
              SUPABASE
                  |
        +---------+---------+
        |         |         |
        v         v         v
      AUTH     DATABASE     RLS
        |         |         |
        +---------+---------+
                  |
                  v
           BUSINESS DATA
```

---

## Security and Database

AI FrontDesk uses Supabase Row Level Security (RLS) to enforce business-level data isolation.

The security model is designed to ensure that authenticated business owners can access and manage only the data associated with their authorized businesses.

### Security Implementation

- Business ownership validation.
- Cross-owner data isolation.
- Business data access policies.
- Services access control.
- Staff access control.
- Business hours access control.
- Appointment access policies and testing.

### Database Security Testing

RLS policies are tested against different business-owner accounts to validate authorized access and prevent unauthorized cross-business data access.

Testing covers the following database operations:

- SELECT
- INSERT
- UPDATE
- DELETE

---

## Project Structure

```text
ai_frontdesk/
│
├── app/
│   ├── api/
│   │   └── appointments/
│   │       └── route.ts
│   │
│   ├── rls-test/
│   │   └── page.tsx
│   │
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
│
├── components/
│
├── utils/
│   └── supabase/
│       └── server.ts
│
├── public/
│
├── .env.local
├── package.json
└── README.md
```

*The structure above highlights the main application directories and may evolve as development progresses.*

---

## Getting Started

Follow these instructions to set up the project locally.

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git
- A Supabase account

### 1. Clone the Repository

```bash
git clone https://github.com/Saurav241108/AI-FrontDesk.git
```

### 2. Navigate to the Project Directory

```bash
cd ai_frontdesk
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory.

Add your Supabase configuration:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Security Note:** Never expose your Supabase service-role key in frontend code or commit environment files containing secrets to GitHub.

### 5. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Author

**Saurav Kumar**

Software Developer | B.Tech Student | Full-Stack Development Enthusiast

**Project:** AI FrontDesk

**Live Application:** [AI FrontDesk](https://ai-front-desk-eosin.vercel.app/)

**GitHub:** [github.com/Saurav241108](https://github.com/Saurav241108)

---

<p align="center">
  <strong>AI FrontDesk</strong>
  <br />
  Intelligent Conversations. Smarter Operations. Better Customer Experiences.
</p>
