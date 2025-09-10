import React from 'react';
import { fileUtils } from '../utils/fileUtils';

interface FileAttachmentPreviewProps {
  files: File[];
  onRemoveFile: (index: number) => void;
}

const FileAttachmentPreview: React.FC<FileAttachmentPreviewProps> = ({ files, onRemoveFile }) => {
  if (files.length === 0) {
    return null;
  }

  return (
    <div style={{
      borderTop: '1px solid #ddd',
      padding: '0.5rem',
      backgroundColor: '#f8f9fa',
      display: 'flex',
      flexWrap: 'wrap',
      gap: '0.5rem'
    }}>
      {files.map((file, index) => (
        <div
          key={`${file.name}-${index}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#white',
            border: '1px solid #ddd',
            borderRadius: '4px',
            padding: '0.25rem 0.5rem',
            fontSize: '0.875rem',
            maxWidth: '200px'
          }}
        >
          <span style={{ marginRight: '0.25rem' }}>
            {fileUtils.getFileIcon(file.type)}
          </span>
          <span
            style={{
              flex: 1,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}
            title={file.name}
          >
            {fileUtils.truncateFilename(file.name, 20)}
          </span>
          <span
            style={{
              fontSize: '0.75rem',
              color: '#666',
              marginLeft: '0.25rem',
              marginRight: '0.25rem'
            }}
          >
            {fileUtils.formatFileSize(file.size)}
          </span>
          <button
            onClick={() => onRemoveFile(index)}
            style={{
              background: 'none',
              border: 'none',
              color: '#dc3545',
              cursor: 'pointer',
              padding: '0',
              fontSize: '0.875rem',
              marginLeft: '0.25rem'
            }}
            title="Remove file"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
};

export default FileAttachmentPreview;
