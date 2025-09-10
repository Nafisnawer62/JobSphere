import React from 'react';
import { MessageAttachment } from '../types';
import { fileUtils } from '../utils/fileUtils';
import { messageService } from '../services/api';

interface MessageAttachmentsProps {
  attachments: MessageAttachment[];
}

const MessageAttachments: React.FC<MessageAttachmentsProps> = ({ attachments }) => {
  if (!attachments || attachments.length === 0) {
    return null;
  }

  const handleDownload = async (attachment: MessageAttachment) => {
    try {
      await messageService.downloadAttachment(attachment.filename, attachment.originalName);
    } catch (error) {
      console.error('Error downloading file:', error);
      alert('Failed to download file');
    }
  };

  return (
    <div style={{
      marginTop: '0.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.25rem'
    }}>
      {attachments.map((attachment, index) => (
        <div
          key={`${attachment.filename}-${index}`}
          onClick={() => handleDownload(attachment)}
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '0.25rem 0.5rem',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.875rem',
            transition: 'background-color 0.2s',
            border: '1px solid rgba(255, 255, 255, 0.2)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
          }}
          title={`Click to download ${attachment.originalName}`}
        >
          <span style={{ marginRight: '0.5rem' }}>
            {fileUtils.getFileIcon(attachment.fileType)}
          </span>
          <div style={{ flex: 1 }}>
            <div style={{
              fontWeight: '500',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {fileUtils.truncateFilename(attachment.originalName, 25)}
            </div>
            <div style={{
              fontSize: '0.75rem',
              opacity: 0.8,
              marginTop: '0.125rem'
            }}>
              {fileUtils.formatFileSize(attachment.fileSize)}
            </div>
          </div>
          <span style={{
            marginLeft: '0.5rem',
            fontSize: '0.75rem',
            opacity: 0.7
          }}>
            ⬇️
          </span>
        </div>
      ))}
    </div>
  );
};

export default MessageAttachments;
