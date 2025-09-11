import axios from 'axios';
import { AuthResponse, LoginFormData, RegisterFormData, Job, JobFormData, NotificationResponse, NotificationStats, AdminStats, AdminUsersResponse, AdminUser, Message, Conversation, MessageAttachment, ProfileUpdateData, User, UserSearchResult } from '../types';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle banned user responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 403 && 
        error.response?.data?.message?.includes('banned')) {
      // Only auto-redirect if this is NOT a login request
      if (!error.config.url?.endsWith('/auth/login')) {
        // Clear local storage and redirect to login for protected routes
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth services
export const authService = {
  register: async (userData: RegisterFormData): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', userData);
    const data = response.data.success ? response.data.data : response.data;
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
    }
    return data;
  },

  login: async (userData: LoginFormData): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', userData);
    const data = response.data.success ? response.data.data : response.data;
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
    }
    return data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data.success ? response.data.data : response.data;
  },
};

// Job services
export const jobService = {
  getAllJobs: async (params?: any): Promise<any> => {
    const response = await api.get('/jobs', { params });
    return response.data.success ? response.data : { data: response.data };
  },

  getJob: async (id: string): Promise<Job> => {
    const response = await api.get(`/jobs/${id}`);
    return response.data.success ? response.data.data : response.data;
  },

  createJob: async (jobData: JobFormData): Promise<Job> => {
    const response = await api.post('/jobs', jobData);
    return response.data.success ? response.data.data : response.data;
  },

  getEmployerJobs: async (): Promise<any> => {
    const response = await api.get('/jobs/employer/my-jobs');
    return response.data.success ? response.data : { data: response.data };
  },

  applyForJob: async (id: string, resumeFile?: File) => {
    const formData = new FormData();
    if (resumeFile) {
      formData.append('resume', resumeFile);
    }
    
    const response = await api.post(`/jobs/${id}/apply`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  cancelApplication: async (id: string) => {
    const response = await api.delete(`/jobs/${id}/application`);
    return response.data;
  },

  getUserApplications: async () => {
    const response = await api.get('/jobs/user/my-applications');
    return response.data.success ? response.data : { data: response.data };
  },

  // Bookmark APIs
  addBookmark: async (jobId: string) => {
    const response = await api.post(`/jobs/${jobId}/bookmark`);
    return response.data;
  },
  removeBookmark: async (jobId: string) => {
    const response = await api.delete(`/jobs/${jobId}/bookmark`);
    return response.data;
  },
  getBookmarks: async () => {
    const response = await api.get('/jobs/bookmarks');
    return response.data.success ? response.data.data : response.data;
  },

  updateApplicationStatus: async (jobId: string, applicationId: string, status: string) => {
    const response = await api.patch(`/jobs/${jobId}/applications/${applicationId}`, { status });
    return response.data;
  },

  getJobApplications: async (jobId: string) => {
    const response = await api.get(`/jobs/${jobId}/applications`);
    return response.data;
  },

  viewResume: async (filename: string) => {
    const response = await api.get(`/jobs/resume/${filename}`, {
      responseType: 'blob',
    });
    
    // Create blob URL and open in new tab
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    window.open(url, '_blank');
    
    // Clean up the URL after a short delay
    setTimeout(() => window.URL.revokeObjectURL(url), 1000);
  },
};

// Notification services
export const notificationService = {
  getNotifications: async (params?: { page?: number; limit?: number; unreadOnly?: boolean }): Promise<NotificationResponse> => {
    const response = await api.get('/notifications', { params });
    return response.data;
  },

  markAsRead: async (id: string) => {
    const response = await api.patch(`/notifications/${id}/read`);
    return response.data;
  },

  markAllAsRead: async () => {
    const response = await api.patch('/notifications/mark-all-read');
    return response.data;
  },

  deleteNotification: async (id: string) => {
    const response = await api.delete(`/notifications/${id}`);
    return response.data;
  },

  getStats: async (): Promise<{ success: boolean; data: NotificationStats }> => {
    const response = await api.get('/notifications/stats');
    return response.data;
  },
};

// Admin services
export const adminService = {
  getStats: async (): Promise<{ success: boolean; data: AdminStats }> => {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  getUsers: async (params?: {
    page?: number;
    limit?: number;
    userType?: string;
    status?: string;
    search?: string;
  }): Promise<AdminUsersResponse> => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  getUserById: async (id: string): Promise<{ success: boolean; data: AdminUser }> => {
    const response = await api.get(`/admin/users/${id}`);
    return response.data;
  },

  banUser: async (id: string): Promise<{ success: boolean; message: string; data: AdminUser }> => {
    const response = await api.put(`/admin/users/${id}/ban`);
    return response.data;
  },

  unbanUser: async (id: string): Promise<{ success: boolean; message: string; data: AdminUser }> => {
    const response = await api.put(`/admin/users/${id}/unban`);
    return response.data;
  },

  deleteUser: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },
};

// Message services
export const messageService = {
  sendMessage: async (receiverId: string, content: string, attachments?: File[]): Promise<{ success: boolean; data: Message }> => {
    if (attachments && attachments.length > 0) {
      const formData = new FormData();
      formData.append('receiverId', receiverId);
      formData.append('content', content);
      
      attachments.forEach((file) => {
        formData.append('attachments', file);
      });
      
      const response = await api.post('/messages/send', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } else {
      const response = await api.post('/messages/send', { receiverId, content });
      return response.data;
    }
  },

  getConversations: async (): Promise<{ success: boolean; data: Conversation[] }> => {
    const response = await api.get('/messages/conversations');
    return response.data;
  },

  getMessages: async (userId: string, params?: {
    page?: number;
    limit?: number;
  }): Promise<{
    success: boolean;
    data: {
      otherUser: {
        _id: string;
        name: string;
        email: string;
        userType: string;
      };
      messages: Message[];
      pagination: {
        page: number;
        limit: number;
        hasMore: boolean;
      };
    };
  }> => {
    const response = await api.get(`/messages/${userId}`, { params });
    return response.data;
  },

  markAsRead: async (userId: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.put(`/messages/read/${userId}`);
    return response.data;
  },

  downloadAttachment: async (filename: string, originalName: string) => {
    const response = await api.get(`/messages/attachment/${filename}`, {
      responseType: 'blob',
    });
    
    // Create blob URL and trigger download
    const blob = new Blob([response.data]);
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = originalName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up the URL
    window.URL.revokeObjectURL(url);
  },
};

// Profile services
export const profileService = {
  updateProfile: async (profileData: ProfileUpdateData): Promise<{ success: boolean; data: User }> => {
    const response = await api.put('/profile/update', profileData);
    return response.data;
  },

  uploadResume: async (resumeFile: File): Promise<{ success: boolean; data: User }> => {
    const formData = new FormData();
    formData.append('resume', resumeFile);
    
    const response = await api.post('/profile/resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  deleteResume: async (): Promise<{ success: boolean; message: string }> => {
    const response = await api.delete('/profile/resume');
    return response.data;
  },

  downloadResume: async (filename: string, originalName: string) => {
    const response = await api.get(`/profile/resume/${filename}`, {
      responseType: 'blob',
    });
    
    // Create blob URL and trigger download
    const blob = new Blob([response.data]);
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = originalName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up the URL
    window.URL.revokeObjectURL(url);
  },
};

// User search services
export const userService = {
  searchUsers: async (query: string): Promise<{ success: boolean; data: UserSearchResult[] }> => {
    const response = await api.get(`/users/search`, { params: { q: query } });
    return response.data;
  },

  getUserProfile: async (userId: string): Promise<{ success: boolean; data: UserSearchResult }> => {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  },
};
