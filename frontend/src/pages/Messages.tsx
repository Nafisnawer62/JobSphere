import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { messageService } from '../services/api';
import { Conversation, Message, UserSearchResult } from '../types';
import { fileUtils } from '../utils/fileUtils';
import FileAttachmentPreview from '../components/FileAttachmentPreview';
import MessageAttachments from '../components/MessageAttachments';
import UserSearch from '../components/UserSearch';
import UserProfileModal from '../components/UserProfileModal';

const Messages: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [selectedNewUser, setSelectedNewUser] = useState<UserSearchResult | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [attachmentErrors, setAttachmentErrors] = useState<string[]>([]);
  const [showUserSearch, setShowUserSearch] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedUserProfile, setSelectedUserProfile] = useState<UserSearchResult | null>(null);

  useEffect(() => {
    if (!user || user.userType === 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchConversations();
  }, [user, navigate]);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const response = await messageService.getConversations();
      setConversations(response.data);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (userId: string) => {
    try {
      const response = await messageService.getMessages(userId);
      setMessages(response.data.messages);
      // Mark messages as read
      await messageService.markAsRead(userId);
      // Refresh conversations to update unread count
      fetchConversations();
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newMessage.trim() && attachments.length === 0) || !selectedConversation || sendingMessage) return;

    try {
      setSendingMessage(true);
      await messageService.sendMessage(
        selectedConversation, 
        newMessage.trim() || '', 
        attachments.length > 0 ? attachments : undefined
      );
      setNewMessage('');
      setAttachments([]);
      setAttachmentErrors([]);
      // Refresh messages and conversations
      fetchMessages(selectedConversation);
      fetchConversations();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to send message');
    } finally {
      setSendingMessage(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newFiles = Array.from(files);
    const totalFiles = [...attachments, ...newFiles];

    // Validate files
    const validation = fileUtils.validateFiles(totalFiles);
    if (!validation.isValid) {
      setAttachmentErrors(validation.errors);
      return;
    }

    setAttachments(totalFiles);
    setAttachmentErrors([]);
    
    // Clear the file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = (index: number) => {
    const updatedFiles = attachments.filter((_, i) => i !== index);
    setAttachments(updatedFiles);
    
    // Clear errors if all issues are resolved
    if (updatedFiles.length === 0) {
      setAttachmentErrors([]);
    }
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const handleConversationSelect = (userId: string) => {
    setSelectedConversation(userId);
    setSelectedNewUser(null); // Clear new user selection when selecting existing conversation
    fetchMessages(userId);
  };

  const handleUserSearchSelect = (user: UserSearchResult, action: 'profile' | 'message') => {
    if (action === 'profile') {
      setSelectedUserProfile(user);
      setShowProfileModal(true);
    } else if (action === 'message') {
      // Start a new conversation with the selected user
      setSelectedConversation(user._id);
      setSelectedNewUser(user);
      fetchMessages(user._id);
      setShowUserSearch(false);
    }
  };

  const handleProfileModalSendMessage = (userId: string) => {
    setSelectedConversation(userId);
    fetchMessages(userId);
    setShowProfileModal(false);
  };

  const formatTime = (date: string) => {
    return new Date(date).toLocaleString();
  };

  const selectedConversationData = conversations.find(conv => conv._id === selectedConversation);

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div className="container">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '1rem'
        }}>
          <h1>Messages</h1>
          <button
            onClick={() => setShowUserSearch(true)}
            className="btn btn-primary"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            🔍 Find Users
          </button>
        </div>
        
        {conversations.length === 0 && !selectedConversation ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
            <p>No conversations yet.</p>
            <p>Start messaging by contacting employers or job seekers through job listings.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '2rem', height: '70vh' }}>
            {/* Conversations List */}
            <div style={{ 
              width: '300px', 
              border: '1px solid #ddd', 
              borderRadius: '8px',
              overflow: 'hidden'
            }}>
              <div style={{
                padding: '1rem',
                backgroundColor: '#f8f9fa',
                borderBottom: '1px solid #ddd',
                fontWeight: 'bold'
              }}>
                Conversations
              </div>
              <div style={{ height: 'calc(100% - 60px)', overflowY: 'auto' }}>
                {conversations.length === 0 ? (
                  <div style={{ padding: '1rem', textAlign: 'center', color: '#666' }}>
                    Start a new conversation
                  </div>
                ) : (
                  conversations.map((conversation) => (
                  <div
                    key={conversation._id}
                    onClick={() => handleConversationSelect(conversation._id)}
                    style={{
                      padding: '1rem',
                      borderBottom: '1px solid #eee',
                      cursor: 'pointer',
                      backgroundColor: selectedConversation === conversation._id ? '#e3f2fd' : 'transparent',
                    }}
                    onMouseEnter={(e) => {
                      if (selectedConversation !== conversation._id) {
                        e.currentTarget.style.backgroundColor = '#f5f5f5';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedConversation !== conversation._id) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }
                    }}
                  >
                    <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>
                      {conversation.otherUser.name}
                    </div>
                    <div style={{ 
                      fontSize: '0.875rem', 
                      color: '#666',
                      marginBottom: '0.25rem'
                    }}>
                      {conversation.otherUser.userType === 'employer' ? 'Employer' : 'Job Seeker'}
                    </div>
                    <div style={{ 
                      fontSize: '0.8rem', 
                      color: '#999',
                      marginBottom: '0.25rem'
                    }}>
                      {conversation.lastMessage.content.length > 50 
                        ? conversation.lastMessage.content.substring(0, 50) + '...'
                        : conversation.lastMessage.content
                      }
                    </div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <div style={{ fontSize: '0.75rem', color: '#999' }}>
                        {formatTime(conversation.lastMessage.createdAt)}
                      </div>
                      {conversation.unreadCount > 0 && (
                        <span style={{
                          backgroundColor: '#007bff',
                          color: 'white',
                          borderRadius: '10px',
                          padding: '2px 6px',
                          fontSize: '0.7rem',
                          minWidth: '18px',
                          textAlign: 'center'
                        }}>
                          {conversation.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                  ))
                )}
              </div>
            </div>

            {/* Messages Panel */}
            <div style={{ 
              flex: 1, 
              border: '1px solid #ddd', 
              borderRadius: '8px',
              display: 'flex',
              flexDirection: 'column'
            }}>
              {selectedConversation ? (
                <>
                  {/* Header */}
                  <div style={{
                    padding: '1rem',
                    backgroundColor: '#f8f9fa',
                    borderBottom: '1px solid #ddd',
                    fontWeight: 'bold'
                  }}>
                    {selectedConversationData?.otherUser.name || selectedNewUser?.name} ({selectedConversationData?.otherUser.userType || selectedNewUser?.userType})
                  </div>

                  {/* Messages */}
                  <div style={{ 
                    flex: 1, 
                    padding: '1rem', 
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem'
                  }}>
                    {messages.length === 0 ? (
                      <div style={{ 
                        textAlign: 'center', 
                        padding: '2rem', 
                        color: '#666',
                        fontStyle: 'italic'
                      }}>
                        No messages yet. Start the conversation!
                      </div>
                    ) : (
                      messages.map((message) => (
                      <div
                        key={message._id}
                        style={{
                          alignSelf: message.sender._id === user?._id ? 'flex-end' : 'flex-start',
                          maxWidth: '70%',
                        }}
                      >
                        <div
                          style={{
                            padding: '0.75rem',
                            borderRadius: '8px',
                            backgroundColor: message.sender._id === user?._id ? '#007bff' : '#e9ecef',
                            color: message.sender._id === user?._id ? 'white' : 'black',
                          }}
                        >
                          {message.content && <div>{message.content}</div>}
                          {message.attachments && message.attachments.length > 0 && (
                            <MessageAttachments attachments={message.attachments} />
                          )}
                          <div style={{
                            fontSize: '0.75rem',
                            marginTop: '0.25rem',
                            opacity: 0.8
                          }}>
                            {formatTime(message.createdAt)}
                          </div>
                        </div>
                      </div>
                      ))
                    )}
                  </div>

                  {/* Message Input */}
                  <div>
                    {/* Attachment Errors */}
                    {attachmentErrors.length > 0 && (
                      <div style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#f8d7da',
                        borderTop: '1px solid #ddd',
                        color: '#721c24',
                        fontSize: '0.875rem'
                      }}>
                        {attachmentErrors.map((error, index) => (
                          <div key={index}>• {error}</div>
                        ))}
                      </div>
                    )}
                    
                    {/* File Attachment Preview */}
                    <FileAttachmentPreview 
                      files={attachments} 
                      onRemoveFile={handleRemoveFile} 
                    />
                    
                    {/* Input Form */}
                    <form onSubmit={handleSendMessage} style={{
                      padding: '1rem',
                      borderTop: attachments.length > 0 ? 'none' : '1px solid #ddd',
                      display: 'flex',
                      gap: '0.5rem'
                    }}>
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your message..."
                        style={{
                          flex: 1,
                          padding: '0.5rem',
                          border: '1px solid #ddd',
                          borderRadius: '4px'
                        }}
                        disabled={sendingMessage}
                      />
                      
                      {/* File Input */}
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                        accept={fileUtils.ALLOWED_FILE_TYPES.join(',')}
                      />
                      
                      {/* Attach Button */}
                      <button
                        type="button"
                        onClick={handleAttachClick}
                        style={{
                          padding: '0.5rem',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          backgroundColor: '#f8f9fa',
                          cursor: 'pointer',
                          fontSize: '1rem'
                        }}
                        disabled={sendingMessage}
                        title="Attach files"
                      >
                        📎
                      </button>
                      
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={(!newMessage.trim() && attachments.length === 0) || sendingMessage}
                      >
                        {sendingMessage ? 'Sending...' : 'Send'}
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  color: '#666'
                }}>
                  Select a conversation to view messages
                </div>
              )}
            </div>
          </div>
        )}

        {/* User Search Modal */}
        <UserSearch
          isOpen={showUserSearch}
          onClose={() => setShowUserSearch(false)}
          onSelectUser={handleUserSearchSelect}
        />

        {/* User Profile Modal */}
        {selectedUserProfile && (
          <UserProfileModal
            user={selectedUserProfile}
            isOpen={showProfileModal}
            onClose={() => {
              setShowProfileModal(false);
              setSelectedUserProfile(null);
            }}
            onSendMessage={handleProfileModalSendMessage}
          />
        )}
      </div>
    </div>
  );
};

export default Messages;
