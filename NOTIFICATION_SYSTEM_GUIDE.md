# JobSphere Notification System

## Overview
I've implemented a simple yet effective notification system for your JobSphere application. The system automatically sends notifications in the following scenarios:

1. **New Job Posted**: All normal users receive notifications when employers post new jobs
2. **Application Status Updates**: Job applicants receive notifications when employers update their application status

## Features

### For Normal Users (Job Seekers)
- Receive notifications when new jobs are posted
- Get notified when application status changes (reviewed, accepted, rejected)
- View all notifications with pagination
- Mark notifications as read/unread
- Delete notifications
- View notification statistics

### For Employers
- Automatically notify all job seekers when posting new jobs
- Notifications sent to applicants when updating application status

## API Endpoints

### Get Notifications
```
GET /api/notifications
```
**Query Parameters:**
- `page` (default: 1): Page number for pagination
- `limit` (default: 20): Number of notifications per page
- `unreadOnly` (true/false): Filter for unread notifications only

**Response:**
```json
{
  "success": true,
  "count": 10,
  "total": 25,
  "unreadCount": 5,
  "page": 1,
  "pages": 3,
  "data": [
    {
      "_id": "notification_id",
      "user": "user_id",
      "message": "New job posted: Software Engineer at TechCorp in New York",
      "type": "job_posted",
      "relatedJob": {
        "_id": "job_id",
        "title": "Software Engineer",
        "company": "TechCorp",
        "location": "New York"
      },
      "isRead": false,
      "data": {
        "jobTitle": "Software Engineer",
        "company": "TechCorp",
        "location": "New York",
        "jobType": "full-time",
        "experienceLevel": "mid"
      },
      "createdAt": "2025-01-15T10:30:00.000Z",
      "updatedAt": "2025-01-15T10:30:00.000Z"
    }
  ]
}
```

### Mark Notification as Read
```
PATCH /api/notifications/:id/read
```

### Mark All Notifications as Read
```
PATCH /api/notifications/mark-all-read
```

### Delete Notification
```
DELETE /api/notifications/:id
```

### Get Notification Statistics
```
GET /api/notifications/stats
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 25,
    "unread": 5,
    "read": 20,
    "byType": {
      "job_posted": {
        "total": 15,
        "unread": 3
      },
      "application_status": {
        "total": 10,
        "unread": 2
      }
    }
  }
}
```

## Database Schema

### Notification Model
```javascript
{
  user: ObjectId,           // Reference to User
  message: String,          // Notification message
  type: String,             // 'job_posted', 'application_status', 'general'
  relatedJob: ObjectId,     // Reference to Job (optional)
  isRead: Boolean,          // Read status (default: false)
  data: Mixed,              // Additional data (optional)
  createdAt: Date,
  updatedAt: Date
}
```

## How It Works

### 1. New Job Notifications
When an employer creates a new job:
1. Job is saved to database
2. System finds all users with `userType: 'normal'`
3. Creates notification for each normal user
4. Notification includes job details (title, company, location)

### 2. Application Status Notifications
When an employer updates an application status:
1. Application status is updated
2. System checks if status actually changed
3. Creates notification for the specific applicant
4. Notification includes job details and status change

## Notification Types

### `job_posted`
- **Triggered:** When a new job is posted
- **Recipients:** All normal users
- **Message:** "New job posted: [Title] at [Company] in [Location]"

### `application_status`
- **Triggered:** When application status changes
- **Recipients:** Specific applicant
- **Messages:**
  - **reviewed:** "Your application is being reviewed"
  - **accepted:** "Congratulations! Your application has been accepted"
  - **rejected:** "Your application has been declined"

### `general`
- **Triggered:** Manual notifications (for future use)
- **Recipients:** Specified users

## Testing the System

1. **Start your backend server:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Test job posting notifications:**
   - Login as an employer
   - Create a new job posting
   - Check that normal users receive notifications

3. **Test application status notifications:**
   - Login as employer
   - Update an application status
   - Check that the applicant receives a notification

## Usage in Frontend

You can integrate this notification system into your React frontend by:

1. **Fetching notifications:**
   ```javascript
   const fetchNotifications = async () => {
     const response = await fetch('/api/notifications', {
       headers: {
         'Authorization': `Bearer ${token}`
       }
     });
     const data = await response.json();
     return data;
   };
   ```

2. **Creating a notification bell with unread count:**
   ```javascript
   const [unreadCount, setUnreadCount] = useState(0);
   
   useEffect(() => {
     fetchNotificationStats().then(stats => {
       setUnreadCount(stats.data.unread);
     });
   }, []);
   ```

3. **Marking notifications as read:**
   ```javascript
   const markAsRead = async (notificationId) => {
     await fetch(`/api/notifications/${notificationId}/read`, {
       method: 'PATCH',
       headers: {
         'Authorization': `Bearer ${token}`
       }
     });
   };
   ```

## Benefits

1. **Simple Implementation:** No complex real-time features, easy to maintain
2. **Scalable:** Efficient database queries with proper indexing
3. **User-Friendly:** Clear notification messages and status tracking
4. **Flexible:** Easy to add new notification types in the future
5. **Complete CRUD Operations:** Full management of notifications

The notification system is now fully integrated into your JobSphere application and ready to use!
