# Time Off Management System

A comprehensive web-based application for managing employee time-off requests with role-based access control for employees and managers.

## Features

### For Employees
- **User Registration & Login**: Secure authentication with JWT tokens
- **Leave Balance Tracking**: View remaining annual and sick leave days
- **Submit Time-Off Requests**: Request time off with date ranges and reasons
- **Request History**: View all submitted requests and their status
- **Automatic Balance Updates**: Leave balance is automatically deducted when requests are approved

### For Managers
- **Review Requests**: Approve or reject employee time-off requests
- **Dashboard View**: See all pending and historical requests
- **Add Review Comments**: Provide feedback when reviewing requests
- **Employee Overview**: View all employees and their requests

## Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Authentication**: JWT (JSON Web Tokens), bcryptjs
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Testing**: Jest, Supertest

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm (v6 or higher)

### Setup Steps

1. Clone the repository:
   ```bash
   git clone https://github.com/linhqtruong/Time-Off-Management-System.git
   cd Time-Off-Management-System
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment configuration:
   ```bash
   cp .env.example .env
   ```

4. Edit the `.env` file and update the configuration:
   ```
   PORT=3000
   JWT_SECRET=your-secure-secret-key
   NODE_ENV=development
   DB_FILE=./database.sqlite
   ```

## Usage

### Start the Server

```bash
npm start
```

The application will be available at `http://localhost:3000`

### Development Mode (with auto-reload)

```bash
npm run dev
```

### Running Tests

```bash
npm test
```

### Run Tests with Coverage

```bash
npm run test
```

## API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "employee"  // or "manager"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### User Endpoints

#### Get Current User Profile
```http
GET /api/users/me
Authorization: Bearer <token>
```

#### Get Leave Balance
```http
GET /api/users/balance
Authorization: Bearer <token>
```

### Time-Off Request Endpoints

#### Create Request
```http
POST /api/requests
Authorization: Bearer <token>
Content-Type: application/json

{
  "leaveType": "annual",  // or "sick"
  "startDate": "2024-01-15",
  "endDate": "2024-01-19",
  "days": 5,
  "reason": "Vacation"
}
```

#### Get All Requests
```http
GET /api/requests
Authorization: Bearer <token>
```
Returns user's own requests for employees, all requests for managers.

#### Get Pending Requests (Manager Only)
```http
GET /api/requests/pending
Authorization: Bearer <token>
```

#### Review Request (Manager Only)
```http
PATCH /api/requests/:id/review
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "approved",  // or "rejected"
  "reviewComment": "Approved for vacation"
}
```

## Database Schema

### Users Table
- `id`: Primary key
- `email`: Unique email address
- `password`: Hashed password
- `firstName`: User's first name
- `lastName`: User's last name
- `role`: 'employee' or 'manager'
- `annualLeaveDays`: Remaining annual leave days (default: 20)
- `sickLeaveDays`: Remaining sick leave days (default: 10)
- `createdAt`: Timestamp

### Time Off Requests Table
- `id`: Primary key
- `userId`: Foreign key to users table
- `leaveType`: 'annual' or 'sick'
- `startDate`: Start date of leave
- `endDate`: End date of leave
- `days`: Number of days requested
- `reason`: Reason for time off
- `status`: 'pending', 'approved', or 'rejected'
- `reviewedBy`: Foreign key to users table (manager who reviewed)
- `reviewedAt`: Timestamp of review
- `reviewComment`: Manager's comment on the request
- `createdAt`: Timestamp

## Project Structure

```
Time-Off-Management-System/
├── __tests__/           # Test files
│   └── api.test.js
├── database/            # Database configuration
│   └── db.js
├── middleware/          # Express middleware
│   └── auth.js
├── models/              # Data models
│   ├── User.js
│   └── TimeOffRequest.js
├── public/              # Frontend files
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── app.js
│   └── index.html
├── routes/              # API routes
│   ├── auth.js
│   ├── users.js
│   └── requests.js
├── .env.example         # Environment variables template
├── .gitignore
├── jest.config.js       # Jest configuration
├── package.json
├── README.md
└── server.js            # Main application file
```

## Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Role-based access control
- SQL injection prevention through parameterized queries
- CORS enabled for secure cross-origin requests

## Default Leave Balances

- Annual Leave: 20 days per year
- Sick Leave: 10 days per year

Leave balance is automatically deducted when a manager approves a time-off request.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues, questions, or contributions, please open an issue on GitHub.
