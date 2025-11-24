# Learning Management System (LMS) Backend

A comprehensive Node.js backend for a Learning Management System built with Express.js, MySQL, and JWT authentication.

## 🚀 Features

### Core Features
- **User Authentication & Authorization** - JWT-based auth with refresh tokens
- **Role-Based Access Control (RBAC)** - Student, Instructor, and Admin roles
- **Course Management** - Create, update, and manage courses
- **Student Enrollment** - Course enrollment and progress tracking
- **Assignment System** - Create and manage assignments
- **Quiz Management** - Build and manage quizzes
- **File Upload** - Secure file upload with validation
- **Email Services** - Email verification and notifications

### Security Features
- **Password Hashing** - Bcrypt with 10 salt rounds
- **JWT Authentication** - Access and refresh token system
- **Rate Limiting** - API rate limiting protection
- **Input Validation** - Comprehensive request validation
- **CORS Protection** - Cross-origin resource sharing control
- **Helmet Security** - Security headers middleware
- **SQL Injection Prevention** - Parameterized queries

### Technical Features
- **MVC Architecture** - Model-View-Controller pattern
- **Service Layer** - Business logic separation
- **Repository Pattern** - Data access abstraction
- **Error Handling** - Centralized error management
- **Logging** - Winston-based logging system
- **API Documentation** - OpenAPI/Swagger documentation

## 🛠️ Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **ORM**: Sequelize
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Express-validator, Joi
- **File Upload**: Multer
- **Email**: Nodemailer
- **Logging**: Winston
- **Security**: Helmet, CORS, Rate Limiting
- **Testing**: Jest
- **Documentation**: OpenAPI 3.0 (Swagger)

## 📁 Project Structure

```
lms-backend/
├── src/
│   ├── config/          # Configuration files
│   ├── models/          # Sequelize models
│   ├── controllers/     # Request handlers
│   ├── services/        # Business logic
│   ├── repositories/    # Data access layer
│   ├── middlewares/     # Express middlewares
│   ├── routes/          # API routes
│   ├── validators/      # Input validation
│   ├── dto/             # Data transfer objects
│   ├── utils/           # Utility functions
│   ├── constants/       # Application constants
│   ├── exceptions/      # Custom exceptions
│   ├── seeders/         # Database seeders
│   └── app.js           # Express app setup
├── tests/               # Test files
├── logs/                # Application logs
├── uploads/             # File uploads
├── docs/                # API documentation
├── .env.example         # Environment variables
├── package.json         # Dependencies
├── server.js            # Entry point
└── README.md            # Documentation
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd lms-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```

   Update the `.env` file with your configuration:
   ```env
   # Database
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=lms_db
   DB_USER=root
   DB_PASSWORD=your_password

   # JWT
   JWT_SECRET=your-secret-key
   JWT_EXPIRE=1h
   JWT_REFRESH_SECRET=your-refresh-secret
   JWT_REFRESH_EXPIRE=7d

   # Email (Gmail SMTP)
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASSWORD=your-app-password
   ```

4. **Database Setup**
   ```bash
   # Create database
   mysql -u root -p
   CREATE DATABASE lms_db;
   EXIT;

   # Run migrations (if using migrations)
   npm run migrate
   ```

5. **Start the server**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

The server will start on `http://localhost:8081`

## 📚 API Documentation

API documentation is available via Swagger UI at:
```
http://localhost:8081/api-docs
```

### Key Endpoints

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh-token` - Refresh access token
- `GET /api/auth/me` - Get current user profile

#### Users
- `GET /api/users` - Get users list (Admin)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin)

#### Courses
- `GET /api/courses` - Get courses list
- `POST /api/courses` - Create course (Instructor/Admin)
- `GET /api/courses/:id` - Get course by ID
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course (Admin)

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- tests/auth.test.js
```

## 📜 Scripts

```bash
# Development
npm run dev          # Start with nodemon
npm start            # Start production server

# Testing
npm test             # Run tests
npm run test:watch   # Run tests in watch mode

# Code Quality
npm run lint         # Run ESLint
npm run format       # Run Prettier

# Database
npm run migrate      # Run database migrations
npm run seed         # Run database seeders
```

## 🔒 Security

This application implements several security measures:

- **Password Security**: Bcrypt hashing with salt rounds
- **JWT Tokens**: Secure token-based authentication
- **Rate Limiting**: API request rate limiting
- **Input Validation**: Comprehensive request validation
- **CORS**: Cross-origin resource sharing control
- **Helmet**: Security headers middleware
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Input sanitization

## 📊 Logging

The application uses Winston for logging with the following levels:
- **error**: Error logs
- **warn**: Warning logs
- **info**: Information logs
- **debug**: Debug logs

Logs are stored in the `logs/` directory:
- `error.log` - Error logs
- `combined.log` - All logs
- `access.log` - Access logs

## 🚀 Deployment

### Environment Variables
Make sure to set the following environment variables in production:

```env
NODE_ENV=production
PORT=8081
DB_HOST=your-db-host
DB_NAME=your-db-name
DB_USER=your-db-user
DB_PASSWORD=your-db-password
JWT_SECRET=your-production-jwt-secret
JWT_REFRESH_SECRET=your-production-refresh-secret
SMTP_USER=your-smtp-user
SMTP_PASSWORD=your-smtp-password
```

### PM2 Deployment
```bash
npm install -g pm2
pm2 start ecosystem.config.js --env production
```

### Docker Deployment
```bash
docker build -t lms-backend .
docker run -p 8081:8081 lms-backend
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support, email support@lms.edu or join our Slack channel.

## 🙏 Acknowledgments

- Express.js team for the amazing framework
- Sequelize team for the ORM
- All contributors and maintainers

---

**Built with ❤️ using Node.js and Express.js**
