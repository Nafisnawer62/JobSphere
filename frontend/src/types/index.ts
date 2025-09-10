export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  userType: 'normal' | 'employer' | 'admin';
  status?: 'active' | 'banned';
  bookmarks?: (Job | string)[];
  resume?: {
    filename: string;
    originalName: string;
    uploadDate: string;
  };
}

export interface AuthResponse {
  _id: string;
  name: string;
  email: string;
  userType: 'normal' | 'employer' | 'admin';
  status: 'active' | 'banned';
  token: string;
}

export interface Job {
  _id: string;
  title: string;
  company: string;
  location: string;
  jobType: 'full-time' | 'part-time' | 'contract' | 'internship' | 'freelance';
  experienceLevel: 'entry' | 'mid' | 'senior' | 'executive';
  description: string;
  requirements: string;
  salary?: string;
  employer: {
    _id: string;
    name: string;
    email: string;
  };
  applications: Application[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Application {
  _id: string;
  applicant: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
  };
  appliedDate: string;
  status: 'applied' | 'under-review' | 'shortlisted' | 'interview-scheduled' | 'rejected' | 'hired';
  resume?: {
    filename: string;
    originalName: string;
    path: string;
    uploadDate: string;
  };
}

export interface JobFormData {
  title: string;
  company: string;
  location: string;
  jobType: string;
  experienceLevel: string;
  description: string;
  requirements: string;
  salary?: string;
}

export interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  userType: string;
}

export interface LoginFormData {
  email: string;
  password: string;
}

export interface Notification {
  _id: string;
  user: string;
  message: string;
  type: 'job_posted' | 'application_status' | 'general';
  relatedJob?: {
    _id: string;
    title: string;
    company: string;
    location: string;
  };
  isRead: boolean;
  data?: any;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationResponse {
  success: boolean;
  count: number;
  total: number;
  unreadCount: number;
  page: number;
  pages: number;
  data: Notification[];
}

export interface NotificationStats {
  total: number;
  unread: number;
  read: number;
  byType: {
    [key: string]: {
      total: number;
      unread: number;
    };
  };
}

// Admin interfaces
export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  userType: 'normal' | 'employer';
  status: 'active' | 'banned';
  createdAt: string;
  updatedAt: string;
  jobsPosted?: number;
  messagesCount?: number;
}

export interface AdminStats {
  totalUsers: number;
  normalUsers: number;
  employers: number;
  bannedUsers: number;
  totalJobs: number;
  totalMessages: number;
  recentUsers: number;
}

export interface AdminUsersResponse {
  success: boolean;
  data: {
    users: AdminUser[];
    pagination: {
      page: number;
      limit: number;
      totalPages: number;
      totalUsers: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
  };
}

// Message interfaces
export interface MessageAttachment {
  filename: string;
  originalName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
}

export interface Message {
  _id: string;
  sender: {
    _id: string;
    name: string;
    email: string;
    userType: string;
  };
  receiver: {
    _id: string;
    name: string;
    email: string;
    userType: string;
  };
  content: string;
  attachments?: MessageAttachment[];
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  _id: string;
  otherUser: {
    _id: string;
    name: string;
    email: string;
    userType: string;
  };
  lastMessage: {
    _id: string;
    content: string;
    createdAt: string;
    isRead: boolean;
  };
  unreadCount: number;
}

// Profile update interfaces
export interface ProfileUpdateData {
  name?: string;
  phone?: string;
}

export interface UserSearchResult {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  userType: 'normal' | 'employer';
  resume?: {
    filename: string;
    originalName: string;
    uploadDate: string;
  };
}
