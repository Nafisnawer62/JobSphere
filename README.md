# JobSphere - Job Search Platform

A comprehensive job search and recruitment platform built with the MERN stack and TypeScript, following MVC architecture.

## 🚀 Features

### For Job Seekers
- Browse and search jobs with advanced filters
- Apply for jobs with one click
- Track application status in dashboard
- Responsive design for all devices

### For Employers
- Post job listings with detailed requirements
- Manage posted jobs from dashboard
- View and manage applications
- Track hiring statistics

## 🛠️ Tech Stack

### Backend (MVC Architecture)
- **Node.js** with **Express.js**
- **MongoDB** with **Mongoose**
- **JWT** authentication
- **bcryptjs** for password hashing
- **CORS** enabled

### Frontend
- **React** with **TypeScript**
- **React Router DOM** for routing
- **Axios** for API calls
- **Context API** for state management
- **CSS3** with responsive design

## 📁 Project Structure

```
JobSphere/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── jobController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   └── Job.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── jobs.js
│   ├── .env
│   ├── server.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── Navbar.tsx
    │   ├── context/
    │   │   └── AuthContext.tsx
    │   ├── pages/
    │   │   ├── Home.tsx
    │   │   ├── Login.tsx
    │   │   ├── Register.tsx
    │   │   ├── Dashboard.tsx
    │   │   ├── BrowseJobs.tsx
    │   │   └── PostJob.tsx
    │   ├── services/
    │   │   └── api.ts
    │   ├── types/
    │   │   └── index.ts
    │   ├── App.tsx
    │   └── App.css
    └── package.json
```

## 🔧 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   
   Update `.env` file:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/jobsphere
   JWT_SECRET=your_super_secret_jwt_key_here
   NODE_ENV=development
   ```

4. **Start the server:**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

   Server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

   Frontend will run on `http://localhost:3000`

### Database Setup

1. **Install MongoDB locally** or use **MongoDB Atlas** (cloud)

2. **For local MongoDB:**
   - Start MongoDB service
   - Database will be created automatically on first run

3. **For MongoDB Atlas:**
   - Create a cluster
   - Get connection string
   - Update `MONGODB_URI` in `.env`

## 📱 Usage

### Registration & Login

1. **Register as Job Seeker:**
   - Navigate to `/register`
   - Fill in details and select "Job Seeker"
   - Complete registration

2. **Register as Employer:**
   - Navigate to `/register`
   - Fill in details and select "Employer"
   - Complete registration

### Job Seeker Features

1. **Browse Jobs:**
   - Visit `/browse-jobs`
   - Use filters to find relevant jobs
   - Apply directly from job listings

2. **Dashboard:**
   - View application history
   - Track application status
   - See application statistics

### Employer Features

1. **Post Jobs:**
   - Access `/post-job` from dashboard
   - Fill in job details
   - Publish job listing

2. **Manage Jobs:**
   - View all posted jobs in dashboard
   - See application count per job
   - Manage applications

## 🔐 Authentication

The application uses JWT (JSON Web Tokens) for authentication:

- Tokens are stored in localStorage
- Protected routes require valid tokens
- User roles (job seeker/employer) determine access levels

## 🎨 User Interface

The application features a modern, responsive design:

- **Hero Section** with search functionality
- **Navigation Bar** with user authentication
- **Dashboard** with role-specific content
- **Job Listings** with filtering and search
- **Forms** with validation and error handling

## 🔍 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Jobs
- `GET /api/jobs` - Get all jobs (with filters)
- `GET /api/jobs/:id` - Get single job
- `POST /api/jobs` - Create job (employer only)
- `DELETE /api/jobs/:id` - Delete job (employer only)
- `POST /api/jobs/:id/apply` - Apply for job
- `GET /api/jobs/employer/my-jobs` - Get employer jobs
- `GET /api/jobs/user/my-applications` - Get user applications
- `PATCH /api/jobs/:jobId/applications/:applicationId` - Update application status

## 🚀 Deployment

### Backend Deployment (Heroku/Railway/Vercel)

1. Set environment variables in hosting platform
2. Build and deploy backend
3. Update frontend API URL

### Frontend Deployment (Netlify/Vercel)

1. Build the React app:
   ```bash
   npm run build
   ```

2. Deploy build folder
3. Configure redirects for React Router

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error:**
   - Verify MongoDB is running
   - Check connection string in `.env`
   - Ensure network access for MongoDB Atlas

2. **CORS Errors:**
   - Check if backend CORS is configured
   - Verify frontend API URL

3. **Authentication Issues:**
   - Clear localStorage
   - Check JWT secret in `.env`
   - Verify token expiration

4. **Build Errors:**
   - Delete `node_modules` and reinstall
   - Check TypeScript errors
   - Verify all dependencies are installed

## 📝 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Built with ❤️ for learning and demonstration purposes.

---

### 🎯 Next Steps for Enhancement

- Add email notifications
- Implement file upload for resumes
- Add advanced search filters
- Create admin panel
- Add messaging system between employers and candidates
- Implement job recommendations
- Add social authentication (Google, LinkedIn)
- Create mobile app version
