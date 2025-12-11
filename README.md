# Inngest Project Documentation

## Overview

This project demonstrates progressive implementation of Inngest, a reliable job queue for building robust applications with durable functions and workflows. The project is organized into 4 chapters, each building upon the previous one.

---

## 📂 Project Structure

```
inngest/
├── Chapter01/  - Basic Inngest Functions (Core Concepts)
├── Chapter02/  - Express Server Integration
├── Chapter03/  - User Signup Workflow System
├── Chapter04/  - Scheduled Jobs & Cron Tasks
├── .gitignore
├── .prettierrc
└── README.md
```

---

## Chapter 01: Basic Inngest Functions

**Location:** `Chapter01/`

### Overview

Introduction to Inngest fundamentals, demonstrating basic function creation and multi-step workflows without a server integration.

### Files Structure

```
Chapter01/
├── package.json
├── .prettierrc
├── .prettierignore
└── src/
    └── index.ts
```

### Key Features

#### 1. **Hello World Function** (`index.ts`)

- **ID:** `hello-world`
- **Event Trigger:** `test/hello`
- **Purpose:** Simple greeting function demonstrating basic Inngest workflow
- **Functionality:**
  - Receives event with optional name parameter
  - Logs event details to console
  - Returns greeting message with timestamp
  - Shows basic event handling pattern

```typescript
const helloFunction = inngest.createFunction(
  { id: "hello-world" },
  { event: "test/hello" },
  async ({ event, step }) => {
    console.log(`Hello from Inngest`);
    // ... implementation
  }
);
```

#### 2. **Multi-Step Demo Function** (`index.ts`)

- **ID:** `multistepdemo`
- **Event Trigger:** `demo/multisteps`
- **Purpose:** Demonstrates durable execution with multiple steps
- **Step Breakdown:**
  - **Step 1:** Execute first task and retrieve data
  - **Step 2:** Sleep/delay for 5 seconds (demonstrates step.sleep)
  - **Step 3:** Execute second task with reference to previous results
- **Key Concepts:**
  - Step retries and durability
  - Sleep/delay between steps
  - Data passing between steps
  - Error recovery capabilities

### Dependencies

- `inngest@^3.47.0` - Core Inngest library

### How to Run

```bash
cd Chapter01
yarn install
yarn start
```

---

## Chapter 02: Express Server Integration

**Location:** `Chapter02/`

### Overview

Integrates Inngest with an Express.js server, providing HTTP endpoints to trigger workflows and manage events.

### Files Structure

```
Chapter02/
├── package.json
├── .prettierrc
├── .prettierignore
└── src/
    ├── index.ts          (Express Server)
    └── inngest/
        ├── client.ts     (Inngest Client)
        └── functions.ts  (Function Definitions)
```

### Key Components

#### **1. Client Module** (`inngest/client.ts`)

```typescript
export const inngest = new Inngest({
  id: "my-express-app",
});
```

- Centralizes Inngest client configuration
- Instantiates the Inngest client with unique app ID
- Used by all functions for event sending and handling

#### **2. Functions Module** (`inngest/functions.ts`)

**Hello World Function**

- **ID:** `hello-world`
- **Event:** `test/hello.world`
- **Steps:**
  - Create greeting message with optional name parameter
  - Sleep for 2 seconds
  - Log completion message
- **Returns:** Greeting message with timestamp

**Multi-Step Demo Function**

- **ID:** `multi-step-demo`
- **Event:** `demo/multistep`
- **Steps:**
  - Fetch data (1 second simulation)
  - Process data with reference to fetched data
  - Sleep for 3 seconds
  - Save processed result
- **Returns:** Complete workflow results from all steps

#### **3. Server Module** (`src/index.ts`)

**Express Routes:**

| Endpoint           | Method | Purpose                      | Request Body                           |
| ------------------ | ------ | ---------------------------- | -------------------------------------- |
| `/`                | GET    | Health check & endpoint info | -                                      |
| `/test`            | POST   | Trigger hello world function | `{ name?: string }`                    |
| `/test/test-multi` | POST   | Trigger multi-step function  | `{ userId?: string, action?: string }` |
| `/api/inngest`     | POST   | Inngest webhook handler      | (Managed by serve middleware)          |

**Middleware:**

- Inngest serve middleware at `/api/inngest`
- Request logging middleware
- JSON body parser (4MB limit)
- URL-encoded body parser

### Key Features

- Server runs on port 3000 (configurable via `PORT` env var)
- Comprehensive request logging
- Error handling with detailed error messages
- Inngest SDK integration for event sending
- Function event triggering via REST endpoints

### Dependencies

- `express@^5.0.6`
- `inngest@^3.47.0`
- `tsx@^4.21.0` - TypeScript runtime

### How to Run

```bash
cd Chapter02
yarn install
yarn dev          # Run with auto-reload
# or
yarn start        # Run once
yarn inngest      # Run Inngest Dev Server (http://localhost:8288)
```

### API Examples

**Trigger Hello World:**

```bash
curl -X POST http://localhost:3000/test \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice"}'
```

**Trigger Multi-Step:**

```bash
curl -X POST http://localhost:3000/test/test-multi \
  -H "Content-Type: application/json" \
  -d '{"userId":"user123","action":"demo"}'
```

---

## Chapter 03: User Signup Workflow System

**Location:** `Chapter03/`

### Overview

Complete user onboarding system demonstrating real-world workflow patterns with parallel function execution triggered by a single signup event.

### Files Structure

```
Chapter03/
├── package.json
├── .prettierrc
├── .prettierignore
└── src/
    ├── index.ts          (Express Server & Signup Endpoint)
    └── inngest/
        ├── client.ts     (Inngest Client)
        └── functions/
            └── user-signup.ts  (User Signup Workflows)
```

### Key Components

#### **1. Client Module** (`inngest/client.ts`)

```typescript
export const inngest = new Inngest({ id: "user-sign-app" });
```

#### **2. User Signup Functions** (`inngest/functions/user-signup.ts`)

All functions are triggered by `user/signup.completed` event.

**Function 1: Send Welcome Email**

- **ID:** `send-welcome-email`
- **Trigger:** `user/signup.completed`
- **Steps:**
  1. Prepare email content based on plan type
  2. Send email (simulated with 1.5s delay)
  3. Log email sent event
- **Returns:** Success status with email details
- **Features:**
  - Plan-specific benefits in email
  - Professional email formatting
  - Event logging for analytics

**Function 2: Setup User Preferences**

- **ID:** `setup-user-preferences`
- **Trigger:** `user/signup.completed`
- **Features:** Initialize user preferences based on plan
- **Status:** Partial implementation in code

**Function 3: Track Signup Analytics**

- **ID:** `track-signup-analytics`
- **Trigger:** `user/signup.completed`
- **Features:** Record signup metrics and user segments

#### **3. User Model**

```typescript
interface User {
  id: string;
  email: string;
  name: string;
  password: string;
  plan: "free" | "pro" | "enterprise";
  createdAt: string;
}
```

#### **4. Server Module** (`src/index.ts`)

**Express Routes:**

| Endpoint       | Method | Purpose                             | Request Body                       |
| -------------- | ------ | ----------------------------------- | ---------------------------------- |
| `/`            | GET    | Health check with user stats        | -                                  |
| `/api/signup`  | POST   | Create new user & trigger workflows | `{ email, name, password, plan? }` |
| `/api/users`   | GET    | List all registered users           | -                                  |
| `/api/inngest` | POST   | Inngest webhook handler             | (Managed)                          |

**Signup Workflow:**

1. Validate input (email, name, password required)
2. Validate plan type (free/pro/enterprise)
3. Check for duplicate email
4. Create user with unique ID
5. Trigger `user/signup.completed` event
6. Functions execute in parallel:
   - Send welcome email
   - Setup user preferences
   - Track signup analytics

**Server Statistics:**

- Tracks total users count
- Breaks down users by plan type
- Returns stats on health check endpoint

### Key Features

- Real-world user signup workflow
- Parallel function execution from single event
- Data validation and duplicate checking
- In-memory user storage (for demo)
- Comprehensive logging

### Dependencies

- `express@^5.0.6`
- `inngest@^3.47.0`
- `tsx@^4.21.0`

### How to Run

```bash
cd Chapter03
yarn install
yarn dev          # Run with auto-reload
yarn inngest      # Run Inngest Dev Server
```

### API Examples

**Create New User:**

```bash
curl -X POST http://localhost:3000/api/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email":"alice@example.com",
    "name":"Alice Johnson",
    "password":"secure123",
    "plan":"pro"
  }'
```

**Get User Stats:**

```bash
curl http://localhost:3000/
```

---

## Chapter 04: Scheduled Jobs & Cron Tasks

**Location:** `Chapter04/`

### Overview

Demonstrates scheduled job execution using cron expressions for time-based automation.

### Files Structure

```
Chapter04/
├── package.json
├── .prettierrc
├── .prettierignore
└── src/
    ├── index.ts          (Empty - ready for implementation)
    └── inngest/
        ├── client.ts     (Inngest Client)
        └── functions/
            └── schedule.ts  (Scheduled Functions)
```

### Key Components

#### **1. Client Module** (`inngest/client.ts`)

```typescript
export const inngest = new Inngest({
  id: "schedule-job-app",
});
```

#### **2. Scheduled Functions** (`inngest/functions/schedule.ts`)

**Function 1: Daily Sales Report**

- **ID:** `daily-sales-report`
- **Cron Schedule:** `TZ=America/New_York 0 9 * * *`
- **Execution Time:** Every day at 9:00 AM (EST)
- **Trigger:** Cron schedule
- **Current Behavior:** Logs "Daily report sent"

**Function 2: Abandoned Cart Recovery**

- **ID:** `abandoned-cart-report`
- **Cron Schedule:** `0 */2 * * *`
- **Execution Time:** Every 2 hours
- **Trigger:** Cron schedule
- **Current Behavior:** Logs "Report sent"

### Cron Expression Breakdown

| Schedule                        | Meaning            |
| ------------------------------- | ------------------ |
| `TZ=America/New_York 0 9 * * *` | Daily at 9 AM EST  |
| `0 */2 * * *`                   | Every 2 hours      |
| `0 0 * * *`                     | Daily at midnight  |
| `0 0 * * 0`                     | Weekly on Sunday   |
| `0 0 1 * *`                     | Monthly on 1st day |

### Key Features

- Time-zone aware scheduling
- Multiple cron patterns
- Lightweight job definitions
- Ready for step-based logic implementation

### How to Run

```bash
cd Chapter04
yarn install
yarn dev          # Run with auto-reload
yarn inngest      # Run Inngest Dev Server
```

---

## 🛠️ Common Setup & Configuration

### All Chapters Include

#### **.prettierrc**

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false
}
```

#### **.prettierignore**

```
node_modules
dist
build
coverage
*.log
.DS_Store
```

### Environment Variables

- `PORT` - Server port (default: 3000)
- Inngest dev server runs on http://localhost:8288

### Root .gitignore

Covers:

- Node modules and lock files
- Build artifacts and logs
- Environment files
- IDE configurations
- Inngest-specific files

---

## 📦 Dependencies Overview

| Package      | Version | Purpose              |
| ------------ | ------- | -------------------- |
| `inngest`    | ^3.47.0 | Core workflow engine |
| `express`    | ^5.0.6  | Web server framework |
| `typescript` | ^5.9.3  | Type safety          |
| `tsx`        | ^4.21.0 | TypeScript runtime   |
| `prettier`   | ^3.7.4  | Code formatting      |

---

## 🚀 Quick Start Guide

### 1. Install Dependencies

```bash
# Install root dependencies if needed
yarn install

# Or for each chapter
cd Chapter01 && yarn install
cd Chapter02 && yarn install
cd Chapter03 && yarn install
cd Chapter04 && yarn install
```

### 2. Run Inngest Dev Server

```bash
yarn inngest  # From any chapter directory
# Opens http://localhost:8288
```

### 3. Run Application Server

```bash
yarn dev  # From chapter directory
```

### 4. Trigger Events (Chapters 2-3)

Use provided `curl` examples or make HTTP requests to endpoints.

---

## 🎯 Learning Path

**Beginner:** Start with Chapter 01

- Understand basic functions
- Learn step execution
- Explore multi-step workflows

**Intermediate:** Progress to Chapter 02

- Integrate with Express
- Send events via HTTP
- Build REST API workflows

**Advanced:** Move to Chapter 03

- Implement real-world workflows
- Parallel function execution
- Complex data models

**Expert:** Explore Chapter 04

- Time-based automation
- Scheduled jobs
- Production patterns

---

## 📝 Notes

- All chapters use TypeScript for type safety
- Inngest Dev Server provides UI to monitor execution
- Functions are durable and retry on failure
- Events can trigger multiple functions in parallel
- Each chapter is independent and can run separately
- Code includes TODO comments for future enhancements

---

## 🔗 Resources

- [Inngest Documentation](https://www.inngest.com/docs)
- [Express.js Documentation](https://expressjs.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Cron Expression Guide](https://crontab.guru/)

---

**Last Updated:** December 11, 2025
