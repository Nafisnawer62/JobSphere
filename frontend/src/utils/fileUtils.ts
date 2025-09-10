export const fileUtils = {
  // Maximum file size in bytes (10MB)
  MAX_FILE_SIZE: 10 * 1024 * 1024,
  
  // Maximum number of files per message
  MAX_FILES_PER_MESSAGE: 5,
  
  // Allowed file types
  ALLOWED_FILE_TYPES: [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'text/csv',
    'application/zip',
    'application/x-zip-compressed'
  ],
  
  // File type icons mapping
  FILE_TYPE_ICONS: {
    'image/jpeg': '🖼️',
    'image/png': '🖼️',
    'image/gif': '🖼️',
    'image/webp': '🖼️',
    'application/pdf': '📄',
    'application/msword': '📝',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '📝',
    'application/vnd.ms-excel': '📊',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '📊',
    'text/plain': '📃',
    'text/csv': '📊',
    'application/zip': '🗜️',
    'application/x-zip-compressed': '🗜️',
    'default': '📎'
  } as Record<string, string>,

  /**
   * Validates a single file
   */
  validateFile: (file: File): { isValid: boolean; error?: string } => {
    // Check file size
    if (file.size > fileUtils.MAX_FILE_SIZE) {
      return {
        isValid: false,
        error: `File "${file.name}" is too large. Maximum size is ${fileUtils.formatFileSize(fileUtils.MAX_FILE_SIZE)}.`
      };
    }

    // Check file type
    if (!fileUtils.ALLOWED_FILE_TYPES.includes(file.type)) {
      return {
        isValid: false,
        error: `File type "${file.type}" is not allowed for "${file.name}".`
      };
    }

    return { isValid: true };
  },

  /**
   * Validates multiple files
   */
  validateFiles: (files: FileList | File[]): { isValid: boolean; errors: string[] } => {
    const fileArray = Array.from(files);
    const errors: string[] = [];

    // Check total number of files
    if (fileArray.length > fileUtils.MAX_FILES_PER_MESSAGE) {
      errors.push(`Too many files. Maximum ${fileUtils.MAX_FILES_PER_MESSAGE} files allowed per message.`);
      return { isValid: false, errors };
    }

    // Validate each file
    fileArray.forEach(file => {
      const validation = fileUtils.validateFile(file);
      if (!validation.isValid && validation.error) {
        errors.push(validation.error);
      }
    });

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  /**
   * Formats file size in human readable format
   */
  formatFileSize: (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  /**
   * Gets file type icon
   */
  getFileIcon: (fileType: string): string => {
    return fileUtils.FILE_TYPE_ICONS[fileType] || fileUtils.FILE_TYPE_ICONS.default;
  },

  /**
   * Checks if file is an image
   */
  isImage: (fileType: string): boolean => {
    return fileType.startsWith('image/');
  },

  /**
   * Creates a preview for image files
   */
  createImagePreview: (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      if (!fileUtils.isImage(file.type)) {
        reject(new Error('File is not an image'));
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        resolve(e.target?.result as string);
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  },

  /**
   * Gets file extension from filename
   */
  getFileExtension: (filename: string): string => {
    return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2);
  },

  /**
   * Truncates filename if too long
   */
  truncateFilename: (filename: string, maxLength: number = 30): string => {
    if (filename.length <= maxLength) return filename;
    
    const extension = fileUtils.getFileExtension(filename);
    const nameWithoutExt = filename.slice(0, filename.lastIndexOf('.'));
    const truncatedName = nameWithoutExt.slice(0, maxLength - extension.length - 4) + '...';
    
    return truncatedName + '.' + extension;
  }
};
