import { projectId, publicAnonKey } from './supabase/info';
import { createClient } from './supabase/client';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-a70b9b9a`;

// Helper to get access token from Supabase client
async function getAccessToken() {
  const supabase = createClient();
  let { data: { session } } = await supabase.auth.getSession();
  
  if (!session?.access_token) {
    // Attempt to refresh the session if not immediately available
    const { data } = await supabase.auth.refreshSession();
    session = data.session;
  }
  
  if (!session?.access_token) {
    console.warn('⚠️ No active session found in getAccessToken');
  }
  
  return session?.access_token || null;
}

async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = await getAccessToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Use access token if available, otherwise use anon key
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  } else {
    headers['Authorization'] = `Bearer ${publicAnonKey}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const text = await response.text();
    let error;
    try {
        error = JSON.parse(text);
    } catch {
        error = { error: text || 'Unknown error' };
    }
    console.error(`API Error (${response.status}):`, error);
    throw new Error(error.error || `API error: ${response.status}`);
  }

  return response.json();
}

// ============================================================================
// AUTH API
// ============================================================================

export async function signUp(email: string, password: string, name?: string) {
  return apiRequest('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password, name }),
  });
}

// ============================================================================
// ARCHIVE API
// ============================================================================

export async function createArchive(data: {
  name: string;
  description?: string;
  fundingModel?: string;
}) {
  return apiRequest('/archives', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getArchives() {
  return apiRequest('/archives');
}

export async function getArchive(id: string) {
  return apiRequest(`/archives/${id}`);
}

export async function updateArchive(id: string, data: {
  name?: string;
  description?: string;
  fundingModel?: string;
  status?: 'active' | 'resting';
}) {
  return apiRequest(`/archives/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function joinArchive(inviteCode: string) {
  return apiRequest('/archives/join', {
    method: 'POST',
    body: JSON.stringify({ inviteCode }),
  });
}

// ============================================================================
// CONTENT API
// ============================================================================

export async function createContent(archiveId: string, data: {
  type: 'photo' | 'thought' | 'recipe' | 'article' | 'event' | 'audio';
  title?: string;
  content: string;
  metadata?: Record<string, any>;
}) {
  return apiRequest(`/archives/${archiveId}/content`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateContent(contentId: string, data: {
  title?: string;
  content?: string;
  metadata?: Record<string, any>;
}) {
  return apiRequest(`/content/${contentId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteContent(contentId: string) {
  return apiRequest(`/content/${contentId}`, {
    method: 'DELETE',
  });
}

export async function getContent(archiveId: string) {
  return apiRequest(`/archives/${archiveId}/content`);
}

export async function reactToContent(contentId: string, reaction: 'cherish' | 'like' | 'celebrate' | 'support' | null) {
  return apiRequest(`/content/${contentId}/react`, {
    method: 'POST',
    body: JSON.stringify({ reaction }),
  });
}

export async function addComment(contentId: string, text: string) {
  return apiRequest(`/content/${contentId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
}

// ============================================================================
// MEDIA API
// ============================================================================

export async function uploadMedia(file: File, archiveId: string) {
  const token = await getAccessToken();
  
  // 1. Get Signed Upload URL from Server
  const initResponse = await fetch(`${API_BASE}/media/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type,
      archiveId,
    }),
  });

  if (!initResponse.ok) {
    const text = await initResponse.text();
    let error;
    try {
        error = JSON.parse(text);
    } catch {
        error = { error: text || 'Unknown error' };
    }
    throw new Error(error.error || `API error: ${initResponse.status}`);
  }

  const { uploadUrl, path } = await initResponse.json();

  // 2. Upload file directly to Supabase Storage
  const uploadResponse = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type,
    },
    body: file,
  });

  if (!uploadResponse.ok) {
    const errorText = await uploadResponse.text();
    console.error('Storage upload failed:', errorText);
    throw new Error(`Failed to upload file to storage: ${errorText}`);
  }

  // 3. Get Signed Download URL
  const signResponse = await fetch(`${API_BASE}/media/get-url`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ path }),
  });

  if (!signResponse.ok) {
    const text = await signResponse.text();
    let error;
    try {
        error = JSON.parse(text);
    } catch {
        error = { error: text || 'Unknown error' };
    }
    console.error(`Failed to sign URL (Status ${signResponse.status}):`, error);
    throw new Error(error.error || `API error: ${signResponse.status}`);
  }

  const { url: downloadUrl } = await signResponse.json();

  return {
    success: true,
    url: downloadUrl,
    path, // Return the storage path for persistent reference
    type: file.type,
  };
}

// ============================================================================
// MEMBER API
// ============================================================================

export async function getMembers(archiveId: string) {
  return apiRequest(`/archives/${archiveId}/members`);
}

// ============================================================================
// PROFILE API
// ============================================================================

export async function getProfile() {
  return apiRequest('/profile');
}

export async function getOtherProfile(userId: string) {
  return apiRequest(`/profiles/${userId}`);
}

export async function updateProfile(data: {
  name?: string;
  bio?: string;
  location?: string;
  phone?: string;
  avatar?: string;
  coverImage?: string;
}) {
  return apiRequest('/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// ============================================================================
// MESSAGES API
// ============================================================================

export async function getConversations(archiveId: string) {
  return apiRequest(`/archives/${archiveId}/conversations`);
}

export async function createConversation(archiveId: string, participantIds: string[], name?: string) {
  return apiRequest(`/archives/${archiveId}/conversations`, {
    method: 'POST',
    body: JSON.stringify({ participantIds, name }),
  });
}

export async function getMessages(conversationId: string) {
  return apiRequest(`/conversations/${conversationId}/messages`);
}

export async function sendMessage(conversationId: string, content: string) {
  return apiRequest(`/conversations/${conversationId}/messages`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  });
}

// ============================================================================
// INVITATION & REQUEST API
// ============================================================================

export async function createInvitation(archiveId: string) {
  return apiRequest(`/archives/${archiveId}/invitations`, {
    method: 'POST',
  });
}

export async function batchInvite(archiveId: string, emails: string[]) {
  return apiRequest(`/archives/${archiveId}/invitations/batch`, {
    method: 'POST',
    body: JSON.stringify({ emails }),
  });
}

export async function requestInvitation(archiveId: string, recipientEmail: string) {
  return apiRequest(`/archives/${archiveId}/requests`, {
    method: 'POST',
    body: JSON.stringify({ recipientEmail }),
  });
}

export async function getInvitationRequests(archiveId: string) {
  return apiRequest(`/archives/${archiveId}/requests`);
}

export async function approveInvitationRequest(archiveId: string, requestId: string) {
  return apiRequest(`/archives/${archiveId}/requests/${requestId}/approve`, {
    method: 'POST',
  });
}

export async function denyInvitationRequest(archiveId: string, requestId: string) {
  return apiRequest(`/archives/${archiveId}/requests/${requestId}/deny`, {
    method: 'POST',
  });
}

// ============================================================================
// SUPPORT API
// ============================================================================

export async function createSupportTicket(data: {
  message: string;
  category: string;
  metadata?: any;
}) {
  return apiRequest('/support', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getSupportTickets() {
  return apiRequest('/support');
}

export async function updateSupportTicket(ticketId: string, data: {
  status?: string;
  adminNotes?: string;
}) {
  return apiRequest(`/support/${ticketId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

// ============================================================================
// ADMIN API
// ============================================================================

export async function getAdminStats() {
  return apiRequest('/admin/stats');
}

export async function getAdminUsers() {
  return apiRequest('/admin/users');
}

export async function getAdminArchives() {
  return apiRequest('/admin/archives');
}