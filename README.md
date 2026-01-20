# SafeStreets Time Off Management System

A full-stack vacation request management system built with Next.js, TypeScript, and SQLite.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up the database:
```bash
npm run db:migrate
npm run db:seed
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Testing

Run the test suite:
```bash
npm test
```

---

## 📋 Assignment Brief

It's November, and everyone is planning their vacation. But management is struggling! They need a solution to approve vacation requests while also ensuring that there are still enough employees in the office to achieve end-of-year goals.  

Your task is to build one HTTP API that allows employees to make vacation requests, and another that provides managers with an overview of all vacation requests and allows them to decline or approve requests.

### Tasks- There should be API routes that allow workers to:
    - See their requests
        - Filter by status (approved, pending, rejected)
    - See their number of remaining vacation days
    - Make a new request if they have not exhausted their total limit (30 per year)
- There should be API routes that allow managers to:
    - See an overview of all requests
        - Filter by pending and approved
    - See an overview for each individual employee
    - See an overview of overlapping requests
    - Process an individual request and either approve or reject it
- Write tests for your business logic

Each request should, at minimum, have the following signature:
```
{
  "id": ENTITY_ID,
  "author": WORKER_ID,
  "status": STATUS_OPTION, // may be one of: "approved", "rejected", "pending"
  "resolved_by": MANAGER_ID,
  "request_created_at": "2020-08-09T12:57:13.506Z",
  "vacation_start_date" "2020-08-24T00:00:00.000Z",
  "vacation_end_date" "2020-09-04T00:00:00.000Z",
}
```
You are expected to design any other required models and routes for your API.

### Evaluation Criteria

There is no time limit on this project, but try to keep it under 3 hours. Outside of base functionality, any desired refactors should be addressed in the final interview.

- Best practices
- Completeness: Did you include all features?
- Correctness: Does the solution perform in a logical way?
- Maintainability: Is the solution written in a clean, maintainable way?
- Documentation: Is the API well-documented?

---

## 🏗️ Architecture

### Tech Stack
- **Frontend & Backend**: Next.js 14 with TypeScript
- **Database**: SQLite with better-sqlite3
- **Testing**: Jest with TypeScript support

### Project Structure

```
├── pages/
│   ├── api/
│   │   ├── workers/          # Worker API routes
│   │   │   ├── requests.ts
│   │   │   ├── remaining-days.ts
│   │   │   └── requests/create.ts
│   │   └── managers/         # Manager API routes
│   │       ├── requests.ts
│   │       ├── requests/[id].ts
│   │       ├── employees/[id].ts
│   │       └── overlapping.ts
│   ├── worker/[id].tsx       # Worker dashboard
│   ├── manager/[id].tsx      # Manager dashboard
│   └── index.tsx             # Home page
├── lib/
│   ├── db.ts                 # Database connection & types
│   └── utils.ts              # Business logic utilities
├── scripts/
│   ├── migrate.js            # Database migration
│   └── seed.js               # Seed sample data
├── __tests__/
│   └── utils.test.ts         # Business logic tests
└── data/
    └── vacation.db           # SQLite database (generated)
```

## 📡 API Documentation

### Worker Endpoints

#### GET `/api/workers/requests?workerId={id}&status={status}`
Get all vacation requests for a worker.
- **Query Parameters:**
  - `workerId` (required): Worker ID
  - `status` (optional): Filter by status (`approved`, `pending`, `rejected`, `all`)

#### GET `/api/workers/remaining-days?workerId={id}`
Get remaining vacation days for a worker.
- **Query Parameters:**
  - `workerId` (required): Worker ID

#### POST `/api/workers/requests/create`
Create a new vacation request.
- **Body:**
  ```json
  {
    "workerId": 1,
    "vacationStartDate": "2024-12-01T00:00:00.000Z",
    "vacationEndDate": "2024-12-05T00:00:00.000Z"
  }
  ```

### Manager Endpoints

#### GET `/api/managers/requests?status={status}`
Get overview of all vacation requests.
- **Query Parameters:**
  - `status` (optional): Filter by status (`approved`, `pending`, `all`)

#### GET `/api/managers/employees/{id}`
Get overview for a specific employee.
- **Path Parameters:**
  - `id`: Employee ID

#### GET `/api/managers/overlapping`
Get all overlapping vacation requests.

#### PATCH `/api/managers/requests/{id}`
Approve or reject a vacation request.
- **Path Parameters:**
  - `id`: Request ID
- **Body:**
  ```json
  {
    "managerId": 4,
    "status": "approved"  // or "rejected"
  }
  ```

## 🎨 Frontend Features

### Worker Dashboard
- View all vacation requests with status filtering
- See remaining vacation days (out of 30 max)
- Create new vacation requests
- Real-time validation (prevents requests exceeding available days)

### Manager Dashboard
- **All Requests Tab**: View and filter all requests, approve/reject pending requests
- **Overlapping Requests Tab**: Identify date conflicts between employees
- **Employee Overview Tab**: View individual employee statistics and all their requests

## 🧪 Testing

The test suite covers core business logic:
- Vacation day calculations
- Date range overlap detection
- Remaining days calculations
- Edge cases and validation

Run tests:
```bash
npm test
```

## 📝 Sample Data

The seed script creates:
- 3 workers (IDs: 1, 2, 3)
- 2 managers (IDs: 4, 5)
- 7 sample vacation requests (mix of pending, approved, rejected)

## 🔒 Validation & Business Rules

- Workers cannot request more days than available (30 max per year)
- Vacation requests cannot have start dates in the past
- Start date must be before or equal to end date
- Managers can only approve/reject pending requests
- Overlapping detection considers approved and pending requests only

---

## 📚 Technical Documentation

### System Architecture

The application follows a **3-tier architecture** pattern:

1. **Presentation Layer**: Next.js pages with React components
2. **Application Layer**: Next.js API routes handling business logic
3. **Data Layer**: SQLite database with structured schema

```
┌─────────────────────────────────────────────────────────┐
│                   Presentation Layer                     │
│  (Next.js Pages - React Components with styled-jsx)     │
│  - Home Page (index.tsx)                                 │
│  - Worker Dashboard (worker/[id].tsx)                    │
│  - Manager Dashboard (manager/[id].tsx)                  │
└───────────────────┬─────────────────────────────────────┘
                    │ HTTP Requests
┌───────────────────▼─────────────────────────────────────┐
│                  Application Layer                       │
│         (Next.js API Routes - TypeScript)                │
│  ┌────────────────────┐  ┌──────────────────────┐      │
│  │  Worker APIs       │  │  Manager APIs        │      │
│  │  - requests.ts     │  │  - requests.ts       │      │
│  │  - remaining-days  │  │  - employees/[id]    │      │
│  │  - requests/create │  │  - overlapping.ts    │      │
│  └────────────────────┘  │  - requests/[id]     │      │
│                          └──────────────────────┘      │
│                    Business Logic                        │
│              (lib/utils.ts - Calculations)               │
└───────────────────┬─────────────────────────────────────┘
                    │ SQL Queries
┌───────────────────▼─────────────────────────────────────┐
│                    Data Layer                            │
│              (SQLite Database)                           │
│  ┌──────────────┐         ┌─────────────────────┐      │
│  │    users     │         │ vacation_requests   │      │
│  └──────────────┘         └─────────────────────┘      │
└─────────────────────────────────────────────────────────┘
```

### Database Schema

#### Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ VACATION_REQUESTS : creates
    USERS ||--o{ VACATION_REQUESTS : resolves
    
    USERS {
        int id PK
        string name
        string email UK
        string role "worker|manager"
    }
    
    VACATION_REQUESTS {
        int id PK
        int author FK
        string status "pending|approved|rejected"
        int resolved_by FK
        datetime request_created_at
        datetime vacation_start_date
        datetime vacation_end_date
    }
```

#### Schema Details

**users** table:
- `id` (INTEGER PRIMARY KEY): Unique identifier
- `name` (TEXT NOT NULL): Full name
- `email` (TEXT NOT NULL UNIQUE): Email address
- `role` (TEXT NOT NULL CHECK): Either 'worker' or 'manager'

**vacation_requests** table:
- `id` (INTEGER PRIMARY KEY): Unique identifier
- `author` (INTEGER NOT NULL FK): References users(id)
- `status` (TEXT NOT NULL DEFAULT 'pending'): 'approved', 'rejected', or 'pending'
- `resolved_by` (INTEGER FK): References users(id) - manager who processed
- `request_created_at` (TEXT NOT NULL): ISO timestamp
- `vacation_start_date` (TEXT NOT NULL): ISO timestamp
- `vacation_end_date` (TEXT NOT NULL): ISO timestamp

**Indexes**:
- `idx_vacation_requests_author`: On `author` for fast worker lookups
- `idx_vacation_requests_status`: On `status` for filtering
- `idx_vacation_requests_dates`: On `(vacation_start_date, vacation_end_date)` for overlap detection

### API Documentation (Detailed)

#### Worker Endpoints

##### GET `/api/workers/requests`

**Description**: Retrieves all vacation requests for a specific worker with optional status filtering.

**Query Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `workerId` | number | Yes | The ID of the worker |
| `status` | string | No | Filter by status: `approved`, `pending`, `rejected`, or `all` (default) |

**Response** (200 OK):
```json
{
  "requests": [
    {
      "id": 1,
      "author": 1,
      "status": "pending",
      "resolved_by": null,
      "request_created_at": "2024-12-01T10:00:00.000Z",
      "vacation_start_date": "2024-12-15T00:00:00.000Z",
      "vacation_end_date": "2024-12-20T00:00:00.000Z"
    }
  ]
}
```

**Error Responses**:
- `400 Bad Request`: Missing or invalid `workerId`
- `500 Internal Server Error`: Database error

---

##### GET `/api/workers/remaining-days`

**Description**: Calculates and returns the number of remaining vacation days for a worker.

**Query Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `workerId` | number | Yes | The ID of the worker |

**Response** (200 OK):
```json
{
  "remainingDays": 25,
  "maxDays": 30
}
```

**Calculation Logic**:
- Retrieves all approved requests for the worker
- Sums vacation days from all approved requests
- Subtracts from maximum (30 days) to get remaining

---

##### POST `/api/workers/requests/create`

**Description**: Creates a new vacation request with validation.

**Request Body**:
```json
{
  "workerId": 1,
  "vacationStartDate": "2024-12-01T00:00:00.000Z",
  "vacationEndDate": "2024-12-05T00:00:00.000Z"
}
```

**Validation Rules**:
1. Dates must be valid ISO format
2. Start date must be <= end date
3. Start date cannot be in the past
4. Remaining days must be sufficient

**Response** (201 Created):
```json
{
  "request": {
    "id": 5,
    "author": 1,
    "status": "pending",
    "resolved_by": null,
    "request_created_at": "2024-12-01T12:00:00.000Z",
    "vacation_start_date": "2024-12-01T00:00:00.000Z",
    "vacation_end_date": "2024-12-05T00:00:00.000Z"
  }
}
```

**Error Responses**:
- `400 Bad Request`: Validation failure or insufficient days
- `500 Internal Server Error`: Database error

---

#### Manager Endpoints

##### GET `/api/managers/requests`

**Description**: Retrieves all vacation requests with optional status filtering. Includes user information.

**Query Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `status` | string | No | Filter: `approved`, `pending`, or `all` (default) |

**Response** (200 OK):
```json
{
  "requests": [
    {
      "id": 1,
      "author": 1,
      "status": "pending",
      "resolved_by": null,
      "request_created_at": "2024-12-01T10:00:00.000Z",
      "vacation_start_date": "2024-12-15T00:00:00.000Z",
      "vacation_end_date": "2024-12-20T00:00:00.000Z",
      "author_name": "John Doe",
      "author_email": "john.doe@safestreets.com",
      "resolved_by_name": null
    }
  ]
}
```

---

##### GET `/api/managers/employees/{id}`

**Description**: Retrieves comprehensive overview for a specific employee.

**Path Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | number | Yes | Employee ID |

**Response** (200 OK):
```json
{
  "employee": {
    "id": 1,
    "name": "John Doe",
    "email": "john.doe@safestreets.com",
    "role": "worker"
  },
  "requests": [...],
  "statistics": {
    "totalRequests": 5,
    "approved": 2,
    "pending": 2,
    "rejected": 1,
    "usedDays": 8,
    "remainingDays": 22,
    "maxDays": 30
  }
}
```

---

##### GET `/api/managers/overlapping`

**Description**: Identifies vacation requests with overlapping date ranges.

**Response** (200 OK):
```json
{
  "overlaps": [
    [
      {
        "id": 1,
        "author": 1,
        "status": "pending",
        "vacation_start_date": "2024-12-20T00:00:00.000Z",
        "vacation_end_date": "2024-12-25T00:00:00.000Z",
        "author_name": "John Doe",
        "author_email": "john.doe@safestreets.com"
      },
      {
        "id": 2,
        "author": 2,
        "status": "approved",
        "vacation_start_date": "2024-12-22T00:00:00.000Z",
        "vacation_end_date": "2024-12-28T00:00:00.000Z",
        "author_name": "Jane Smith",
        "author_email": "jane.smith@safestreets.com"
      }
    ]
  ],
  "totalOverlappingGroups": 1
}
```

**Overlap Detection Algorithm**:
- Uses `isWithinInterval` from `date-fns` library
- Checks if start/end dates fall within other date ranges
- Only considers `approved` and `pending` requests

---

##### PATCH `/api/managers/requests/{id}`

**Description**: Approves or rejects a vacation request.

**Path Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | number | Yes | Request ID |

**Request Body**:
```json
{
  "managerId": 4,
  "status": "approved"
}
```

**Validation**:
- Request must exist
- Request must be in `pending` status
- Status must be either `approved` or `rejected`

**Response** (200 OK):
```json
{
  "request": {
    "id": 1,
    "author": 1,
    "status": "approved",
    "resolved_by": 4,
    "request_created_at": "2024-12-01T10:00:00.000Z",
    "vacation_start_date": "2024-12-15T00:00:00.000Z",
    "vacation_end_date": "2024-12-20T00:00:00.000Z"
  }
}
```

**Error Responses**:
- `400 Bad Request`: Invalid status or request already processed
- `404 Not Found`: Request doesn't exist
- `500 Internal Server Error`: Database error

---

### UML Diagrams

#### Class Diagram

```mermaid
classDiagram
    class VacationRequest {
        +number id
        +number author
        +string status
        +number resolved_by
        +string request_created_at
        +string vacation_start_date
        +string vacation_end_date
    }
    
    class User {
        +number id
        +string name
        +string email
        +string role
    }
    
    class VacationUtils {
        +calculateVacationDays(start, end) number
        +dateRangesOverlap(start1, end1, start2, end2) boolean
        +findOverlappingRequests(requests) array
        +calculateRemainingDays(requests, maxDays) number
    }
    
    class Database {
        +getDb() Database
        +closeDb() void
        +dbRun(sql, params) Promise
        +dbGet(sql, params) Promise
        +dbAll(sql, params) Promise
    }
    
    class WorkerAPI {
        +GET requests(workerId, status)
        +GET remainingDays(workerId)
        +POST createRequest(workerId, dates)
    }
    
    class ManagerAPI {
        +GET requests(status)
        +GET employeeOverview(id)
        +GET overlapping()
        +PATCH updateRequest(id, managerId, status)
    }
    
    User "1" --> "*" VacationRequest : creates
    User "1" --> "*" VacationRequest : resolves
    WorkerAPI --> VacationRequest : manages
    ManagerAPI --> VacationRequest : manages
    VacationUtils --> VacationRequest : processes
    Database --> VacationRequest : stores
    Database --> User : stores
```

#### Sequence Diagram - Create Vacation Request

```mermaid
sequenceDiagram
    participant U as User (Browser)
    participant WD as Worker Dashboard
    participant API as Worker API
    participant DB as Database
    participant Utils as Vacation Utils
    
    U->>WD: Enter dates & click "Submit"
    WD->>API: POST /api/workers/requests/create
    API->>DB: Check remaining days
    DB-->>API: Approved requests
    API->>Utils: calculateRemainingDays()
    Utils-->>API: Remaining days
    API->>Utils: calculateVacationDays()
    Utils-->>API: Requested days
    
    alt Sufficient days
        API->>DB: Insert new request
        DB-->>API: New request ID
        API-->>WD: 201 Created
        WD-->>U: Show success & refresh list
    else Insufficient days
        API-->>WD: 400 Bad Request
        WD-->>U: Show error message
    end
```

#### Sequence Diagram - Approve/Reject Request

```mermaid
sequenceDiagram
    participant M as Manager
    participant MD as Manager Dashboard
    participant API as Manager API
    participant DB as Database
    
    M->>MD: Click "Approve" or "Reject"
    MD->>API: PATCH /api/managers/requests/{id}
    API->>DB: Fetch request
    DB-->>API: Request data
    
    alt Request is pending
        API->>DB: Update status & resolved_by
        DB-->>API: Success
        API-->>MD: 200 OK (updated request)
        MD-->>M: Show success & refresh list
    else Request already processed
        API-->>MD: 400 Bad Request
        MD-->>M: Show error message
    end
```

#### Use Case Diagram

```mermaid
graph TB
    subgraph "Worker Use Cases"
        UC1[View Vacation Requests]
        UC2[Filter Requests by Status]
        UC3[View Remaining Vacation Days]
        UC4[Create Vacation Request]
    end
    
    subgraph "Manager Use Cases"
        UC5[View All Requests]
        UC6[Filter Requests by Status]
        UC7[View Employee Overview]
        UC8[View Overlapping Requests]
        UC9[Approve Vacation Request]
        UC10[Reject Vacation Request]
    end
    
    Worker --> UC1
    Worker --> UC2
    Worker --> UC3
    Worker --> UC4
    
    Manager --> UC5
    Manager --> UC6
    Manager --> UC7
    Manager --> UC8
    Manager --> UC9
    Manager --> UC10
```

#### Component Architecture Diagram

```mermaid
graph TB
    subgraph "Frontend Components"
        HomePage[Home Page]
        WorkerDash[Worker Dashboard]
        ManagerDash[Manager Dashboard]
        
        HomePage --> WorkerDash
        HomePage --> ManagerDash
    end
    
    subgraph "API Layer"
        WorkerAPI[Worker API Routes]
        ManagerAPI[Manager API Routes]
    end
    
    subgraph "Business Logic"
        Utils[Vacation Utils]
        DBLib[Database Library]
    end
    
    subgraph "Data Layer"
        SQLite[(SQLite Database)]
    end
    
    WorkerDash --> WorkerAPI
    ManagerDash --> ManagerAPI
    
    WorkerAPI --> Utils
    WorkerAPI --> DBLib
    ManagerAPI --> Utils
    ManagerAPI --> DBLib
    
    DBLib --> SQLite
```

### Data Flow Diagram

```mermaid
flowchart TD
    A[User Action] --> B{Action Type}
    
    B -->|View Requests| C[Fetch from Database]
    B -->|Create Request| D[Validate Input]
    B -->|Approve/Reject| E[Check Request Status]
    
    D --> F{Validation Pass?}
    F -->|Yes| G[Check Remaining Days]
    F -->|No| H[Return Error]
    
    G --> I{Sufficient Days?}
    I -->|Yes| J[Insert to Database]
    I -->|No| H
    
    E --> K{Is Pending?}
    K -->|Yes| L[Update Status]
    K -->|No| H
    
    C --> M[Return Data]
    J --> M
    L --> M
    
    M --> N[Update UI]
    H --> N
```

### Business Logic Details

#### Vacation Day Calculation

```typescript
calculateVacationDays(startDate: string, endDate: string): number
```

**Algorithm**:
1. Parse ISO date strings to Date objects
2. Calculate difference in days using `differenceInDays` from `date-fns`
3. Add 1 to include both start and end dates (inclusive)

**Example**: 
- Start: Dec 1, End: Dec 5
- Days: (Dec 5 - Dec 1) + 1 = 5 days

---

#### Overlap Detection

```typescript
dateRangesOverlap(start1, end1, start2, end2): boolean
```

**Algorithm**:
1. Convert date strings to Date objects
2. Check if any date in range1 falls within range2 using `isWithinInterval`
3. Also check if any date in range2 falls within range1
4. Return true if any overlap detected

**Edge Cases Handled**:
- Adjacent dates (Dec 5 - Dec 6 overlaps with Dec 6 - Dec 10)
- One range completely inside another
- Partial overlaps

---

#### Remaining Days Calculation

```typescript
calculateRemainingDays(approvedRequests: VacationRequest[], maxDays: number): number
```

**Algorithm**:
1. Iterate through approved requests
2. Sum vacation days for each request
3. Subtract from maximum days (30)
4. Return max(0, remaining) to prevent negative values

---

### Security Considerations

1. **Input Validation**:
   - All user inputs validated on both client and server
   - SQL injection prevented via parameterized queries
   - Date format validation with ISO 8601

2. **Authorization** (Future Enhancement):
   - Currently relies on ID-based access
   - Recommended: Implement JWT-based authentication
   - Role-based access control (RBAC) for manager/worker separation

3. **Data Integrity**:
   - Foreign key constraints in database
   - Check constraints for status values
   - Transaction support for critical operations

4. **Error Handling**:
   - Generic error messages to prevent information leakage
   - Detailed logging for debugging (server-side only)

### Performance Optimizations

1. **Database Indexes**:
   - Indexed on `author`, `status`, and date columns
   - Speeds up filtering and overlap detection queries

2. **Query Optimization**:
   - Single query with JOINs instead of multiple queries
   - Selective field retrieval (not SELECT *)

3. **Caching** (Future Enhancement):
   - Consider Redis for frequently accessed data
   - Cache remaining days calculations

4. **Pagination** (Future Enhancement):
   - Add pagination for large result sets
   - Limit query results to prevent memory issues

### Testing Strategy

1. **Unit Tests**: Business logic functions (`lib/utils.ts`)
   - Vacation day calculations
   - Overlap detection algorithms
   - Edge cases (negative days, invalid dates)

2. **Integration Tests** (Future):
   - API endpoint testing with test database
   - End-to-end user workflows

3. **Manual Testing**:
   - All API endpoints verified
   - Frontend interactions tested
   - Cross-browser compatibility

### Deployment Guide

#### Development Environment
- Node.js 18+
- SQLite (file-based, no external service needed)
- Run with `npm run dev`

#### Production Deployment (Future)

1. **Build Application**:
   ```bash
   npm run build
   npm start
   ```

2. **Database Migration**:
   ```bash
   npm run db:migrate
   ```

3. **Environment Variables**:
   - `DATABASE_PATH`: Path to SQLite file
   - `NODE_ENV`: Set to `production`
   - `PORT`: Server port (default: 3000)

4. **Recommended Production Database**:
   - Migrate from SQLite to PostgreSQL for better concurrency
   - Use connection pooling
   - Set up database backups

5. **Infrastructure**:
   - Use PM2 or similar for process management
   - Set up reverse proxy (Nginx)
   - Enable HTTPS with SSL certificates
   - Configure monitoring and logging

### Future Enhancements

1. **Authentication & Authorization**:
   - JWT-based authentication
   - Role-based access control
   - Session management

2. **Advanced Features**:
   - Email notifications for request status changes
   - Calendar view for vacation requests
   - Bulk approve/reject operations
   - Request templates

3. **Reporting**:
   - Vacation usage reports
   - Team availability charts
   - Annual vacation analytics

4. **Mobile Support**:
   - Responsive design improvements
   - Progressive Web App (PWA)
   - Mobile app (React Native)

5. **Integration**:
   - Calendar integration (Google Calendar, Outlook)
   - HR system integration
   - Slack/Teams notifications

---

### CodeSubmit

Please organize, design and document your code as if it were going into production - then push your changes to the master branch. After you have pushed your code, you must submit the assignment via the assignment page.

All the best and happy coding,

The SafeStreets Team

Please organize, design and document your code as if it were going into production - then push your changes to the master branch. After you have pushed your code, you must submit the assignment via the assignment page.

All the best and happy coding,

The SafeStreets Team