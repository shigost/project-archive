import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";
import * as kvStore from "./kv_store.tsx";
import { sendEmail } from "./email.tsx";
import { extractRecipeFromUrl } from "./recipe_extractor.ts";

// Helper: Safe KV wrappers with retry logic to handle transient 500 errors
async function kvGet(key: string, retries = 3): Promise<any> {
  let lastError;
  for (let i = 0; i < retries; i++) {
    try {
      return await kvStore.get(key);
    } catch (error) {
      lastError = error;
      if (i < retries - 1) await new Promise(resolve => setTimeout(resolve, 300 * (i + 1)));
    }
  }
  throw lastError;
}

async function kvSet(key: string, value: any, retries = 3): Promise<void> {
  let lastError;
  for (let i = 0; i < retries; i++) {
    try {
      return await kvStore.set(key, value);
    } catch (error) {
      lastError = error;
      if (i < retries - 1) await new Promise(resolve => setTimeout(resolve, 300 * (i + 1)));
    }
  }
  throw lastError;
}

const kv = {
  ...kvStore,
  get: kvGet,
  set: kvSet
};

const app = new Hono();

// Create Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// Initialize storage buckets
const MEDIA_BUCKET = 'make-a70b9b9a-media';

async function initializeStorage() {
  try {
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === MEDIA_BUCKET);
    
    if (!bucketExists) {
      console.log('Creating media bucket...');
      const { error } = await supabase.storage.createBucket(MEDIA_BUCKET, {
        public: false,
        fileSizeLimit: 52428800, // 50MB
      });
      if (error) {
        console.error('Error creating bucket:', error);
      } else {
        console.log('Media bucket created successfully');
      }
    }
  } catch (error) {
    console.error('Error initializing storage:', error);
  }
}

// Initialize storage on startup
initializeStorage();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Helper: Get user from access token
async function getUserFromToken(authHeader: string | null) {
  if (!authHeader) {
    // console.log('getUserFromToken: Missing Authorization header');
    return null;
  }
  const token = authHeader.split(' ')[1];
  if (!token) {
    // console.log('getUserFromToken: Malformed Authorization header');
    return null;
  }
  
  const { data: { user }, error } = await supabase.auth.getUser(token);
  
  if (error) {
    // Common errors for "not logged in" or "invalid token"
    const ignoreMessages = [
      'Auth session missing!',
      'Auth session missing', 
      'invalid claim: missing sub claim',
      'invalid token',
      'jwt expired'
    ];
    
    const shouldIgnore = ignoreMessages.some(msg => error.message?.includes(msg));
    
    if (!shouldIgnore) {
      console.error('getUserFromToken auth error:', JSON.stringify(error, null, 2));
    }
    return null;
  }
  
  if (!user) {
    // console.error('getUserFromToken: Valid token but no user found');
    return null;
  }
  
  return user;
}

// Helper: Get full profile from KV (merging with Auth user)
async function getFullProfile(user: any) {
  const profile = await kv.get(`profile:${user.id}`) || {};
  
  // Resolve media URLs
  if (profile.avatar) {
    profile.avatar = await resolveMediaUrl(profile.avatar);
  }
  if (profile.coverImage) {
    profile.coverImage = await resolveMediaUrl(profile.coverImage);
  }

  return {
    id: user.id,
    email: user.email,
    name: profile.name || user.user_metadata?.name || user.email?.split('@')[0],
    avatar: profile.avatar || '',
    preferences: profile.preferences || { theme: 'sage', mode: 'dark' }, // Default preferences
    ...profile
  };
}

// Helper: Resolve media URL (handle paths and expired URLs)
async function resolveMediaUrl(mediaStr: string | undefined): Promise<string> {
  if (!mediaStr) return '';
  
  // If it's already a data URI or external URL (not supabase), return as is
  if (mediaStr.startsWith('data:') || (mediaStr.startsWith('http') && !mediaStr.includes('supabase.co'))) {
    return mediaStr;
  }

  let path = mediaStr;

  // 1. If it's a full Supabase URL, try to extract the path (to refresh it)
  if (mediaStr.startsWith('http') && mediaStr.includes(MEDIA_BUCKET)) {
     // Regex to find path after bucket name
     // URL format: .../sign/make-a70b9b9a-media/PATH?token=...
     const match = mediaStr.match(new RegExp(`${MEDIA_BUCKET}/([^?]+)`));
     if (match && match[1]) {
        path = decodeURIComponent(match[1]);
     } else {
        // Can't parse it, likely valid or external, return as is
        return mediaStr;
     }
  }

  // 2. Sign the path
  // If we successfully extracted a path OR it was passed as a path (no http)
  if (!path.startsWith('http')) {
      const { data } = await supabase.storage
        .from(MEDIA_BUCKET)
        .createSignedUrl(path, 604800); // 7 days

      if (data?.signedUrl) {
          return data.signedUrl;
      }
  }

  return mediaStr;
}

// Helper: Generate random invite code
function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // No confusing chars
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// ============================================================================
// AUTHENTICATION ROUTES
// ============================================================================

// Get current user profile (including preferences)
app.get("/make-server-a70b9b9a/profile", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const profile = await getFullProfile(user);
    return c.json({ profile });
  } catch (error) {
    console.error('Get profile error:', error);
    return c.json({ error: 'Failed to get profile' }, 500);
  }
});

// Update user profile (including preferences)
app.patch("/make-server-a70b9b9a/profile", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const body = await c.req.json();
    const { name, avatar, preferences } = body;

    // Get existing profile
    const existingProfile = await kv.get(`profile:${user.id}`) || {};

    // Update fields
    const updatedProfile = {
      ...existingProfile,
      updatedAt: new Date().toISOString(),
    };

    if (name !== undefined) updatedProfile.name = name;
    if (avatar !== undefined) updatedProfile.avatar = avatar;
    
    // Extended fields
    const extendedFields = ['bio', 'location', 'phone', 'coverImage', 'socials', 'importantDates', 'website'];
    extendedFields.forEach(field => {
      if (body[field] !== undefined) {
        updatedProfile[field] = body[field];
      }
    });

    if (preferences !== undefined) {
      updatedProfile.preferences = {
        ...(existingProfile.preferences || {}),
        ...preferences
      };
    }

    // Save to KV
    await kv.set(`profile:${user.id}`, updatedProfile);

    // Also update Auth metadata if name changed (optional but good for consistency)
    if (name) {
      await supabase.auth.updateUser({ data: { name } });
    }

    return c.json({ profile: await getFullProfile(user) });
  } catch (error) {
    console.error('Update profile error:', error);
    return c.json({ error: 'Failed to update profile' }, 500);
  }
});

// Get specific user profile
app.get("/make-server-a70b9b9a/profiles/:id", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const userId = c.req.param('id');
    
    // Get profile from KV
    const profile = await kv.get(`profile:${userId}`);
    
    if (profile) {
      if (profile.avatar) {
        profile.avatar = await resolveMediaUrl(profile.avatar);
      }
      if (profile.coverImage) {
        profile.coverImage = await resolveMediaUrl(profile.coverImage);
      }
      // Remove sensitive data if any (though usually profile is public)
      return c.json({ profile });
    }

    // Fallback to Auth user if possible (admin only usually, but we might have partial data)
    // For now, if no KV profile, we return 404 or minimal info if we had it.
    // However, getUserById is admin only. We can try it.
    const { data: { user: targetUser }, error } = await supabase.auth.admin.getUserById(userId);
    
    if (targetUser) {
      return c.json({
        profile: {
          id: targetUser.id,
          name: targetUser.user_metadata?.name || targetUser.email?.split('@')[0],
          email: targetUser.email, // Maybe hide email for privacy?
          avatar: '',
          bio: '',
          location: ''
        }
      });
    }

    return c.json({ error: 'Profile not found' }, 404);
  } catch (error) {
    console.error('Get specific profile error:', error);
    return c.json({ error: 'Failed to get profile' }, 500);
  }
});

// Sign up
app.post("/make-server-a70b9b9a/auth/signup", async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, name } = body;

    if (!email || !password) {
      return c.json({ error: "Email and password required" }, 400);
    }

    // Create user with Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name: name || email.split('@')[0] },
      email_confirm: true, // Auto-confirm since email server not configured
    });

    if (error) {
      console.error('Signup error:', error);
      
      // Handle specific error cases
      if (error.message.includes('already been registered') || error.code === 'email_exists') {
        return c.json({ error: 'An account with this email already exists. Please sign in instead.' }, 409);
      }
      
      return c.json({ error: error.message }, 400);
    }

    return c.json({ 
      user: {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata.name,
      }
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    
    // Handle "user already exists" error (422 from Supabase Auth)
    if (error?.code === 'email_exists' || 
        error?.message?.includes('already been registered') ||
        error?.status === 422) {
      return c.json({ error: 'An account with this email already exists. Please sign in instead.' }, 409);
    }
    
    return c.json({ error: 'Failed to create account' }, 500);
  }
});

// ============================================================================
// ARCHIVE ROUTES
// ============================================================================

// Create archive
app.post("/make-server-a70b9b9a/archives", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const body = await c.req.json();
    const { name, description, fundingModel } = body;

    if (!name) {
      return c.json({ error: 'Archive name required' }, 400);
    }

    // Generate unique archive ID and invite code
    const archiveId = crypto.randomUUID();
    const inviteCode = generateInviteCode();

    // Create archive data
    const archive = {
      id: archiveId,
      name,
      description: description || '',
      fundingModel: fundingModel || 'individual',
      inviteCode, // KEEPING FOR LEGACY/FALLBACK but system prefers one-time tickets
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      status: 'active', // active or resting
      archivists: [user.id],
      members: [user.id],
    };

    // Store archive
    await kv.set(`archive:${archiveId}`, archive);
    
    // Create initial one-time invite (legacy support for simple copy/paste on creation)
    const initialInvite = {
        id: inviteCode,
        archiveId,
        createdBy: user.id,
        createdAt: new Date().toISOString(),
        status: 'pending', // active
        type: 'initial_owner_copy' 
    };
    await kv.set(`invite:${inviteCode}`, initialInvite);

    // Add to user's archives
    const userArchives = await kv.get(`user:${user.id}:archives`) || [];
    userArchives.push(archiveId);
    await kv.set(`user:${user.id}:archives`, userArchives);

    return c.json({ archive });
  } catch (error) {
    console.error('Create archive error:', error);
    return c.json({ error: 'Failed to create archive' }, 500);
  }
});

// Get user's archives
app.get("/make-server-a70b9b9a/archives", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const archiveIds = await kv.get(`user:${user.id}:archives`) || [];
    const archives = [];

    for (const id of archiveIds) {
      const archive = await kv.get(`archive:${id}`);
      if (archive) {
        archives.push(archive);
      }
    }

    return c.json({ archives });
  } catch (error) {
    console.error('Get archives error:', error);
    return c.json({ error: 'Failed to get archives' }, 500);
  }
});

// Get single archive
app.get("/make-server-a70b9b9a/archives/:id", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const archiveId = c.req.param('id');
    const archive = await kv.get(`archive:${archiveId}`);

    if (!archive) {
      return c.json({ error: 'Archive not found' }, 404);
    }

    // Check if user is a member
    if (!archive.members.includes(user.id)) {
      return c.json({ error: 'Not a member of this archive' }, 403);
    }

    return c.json({ archive });
  } catch (error) {
    console.error('Get archive error:', error);
    return c.json({ error: 'Failed to get archive' }, 500);
  }
});

// Join archive with invite code
app.post("/make-server-a70b9b9a/archives/join", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const body = await c.req.json();
    const { inviteCode } = body;

    if (!inviteCode) {
      return c.json({ error: 'Invite code required' }, 400);
    }

    // Look up invite code
    const invite = await kv.get(`invite:${inviteCode.toUpperCase()}`);
    if (!invite) {
      return c.json({ error: 'Invalid or expired invite code' }, 404);
    }
    
    // Check if used (if it has a status field)
    if (invite.status === 'used') {
        return c.json({ error: 'This invite code has already been used.' }, 400);
    }

    const { archiveId } = invite;
    const archive = await kv.get(`archive:${archiveId}`);

    if (!archive) {
      return c.json({ error: 'Archive not found' }, 404);
    }

    // Check if already a member
    if (archive.members.includes(user.id)) {
      return c.json({ error: 'Already a member of this archive' }, 400);
    }

    // Add user to archive members
    archive.members.push(user.id);
    await kv.set(`archive:${archiveId}`, archive);
    
    // MARK INVITE AS USED
    // We update the invite object to status: 'used' and set usedBy/usedAt
    invite.status = 'used';
    invite.usedBy = user.id;
    invite.usedAt = new Date().toISOString();
    await kv.set(`invite:${inviteCode.toUpperCase()}`, invite);

    // Add archive to user's archives
    const userArchives = await kv.get(`user:${user.id}:archives`) || [];
    userArchives.push(archiveId);
    await kv.set(`user:${user.id}:archives`, userArchives);

    return c.json({ archive });
  } catch (error) {
    console.error('Join archive error:', error);
    return c.json({ error: 'Failed to join archive' }, 500);
  }
});

// Update archive details
app.patch("/make-server-a70b9b9a/archives/:id", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const archiveId = c.req.param('id');
    const body = await c.req.json();
    const { name, description, fundingModel, status } = body;

    const archive = await kv.get(`archive:${archiveId}`);
    if (!archive) {
      return c.json({ error: 'Archive not found' }, 404);
    }

    // Check if user is an archivist
    if (!archive.archivists.includes(user.id)) {
      return c.json({ error: 'Only archivists can update archive settings' }, 403);
    }

    // Update fields
    if (name !== undefined) archive.name = name;
    if (description !== undefined) archive.description = description;
    if (fundingModel !== undefined) archive.fundingModel = fundingModel;
    if (status !== undefined) {
      if (!['active', 'resting'].includes(status)) {
        return c.json({ error: 'Invalid status' }, 400);
      }
      archive.status = status;
    }

    archive.updatedAt = new Date().toISOString();

    await kv.set(`archive:${archiveId}`, archive);

    return c.json({ archive });
  } catch (error) {
    console.error('Update archive error:', error);
    return c.json({ error: 'Failed to update archive' }, 500);
  }
});

// ============================================================================
// INVITATION & REQUEST ROUTES
// ============================================================================

// Generate a new one-time invite (Archivist only)
app.post("/make-server-a70b9b9a/archives/:id/invitations", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const archiveId = c.req.param('id');
    const archive = await kv.get(`archive:${archiveId}`);
    if (!archive) return c.json({ error: 'Archive not found' }, 404);

    // Only archivists can generate invites
    if (!archive.archivists.includes(user.id)) {
      return c.json({ error: 'Only archivists can create invitations' }, 403);
    }

    const code = generateInviteCode();
    const invite = {
      id: code,
      archiveId,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      status: 'pending',
      type: 'manual_generation'
    };

    await kv.set(`invite:${code}`, invite);

    // Track active invites list for this archive? (Optional, maybe for "Revoke")
    // For now, fire and forget (ticket style).

    return c.json({ code });
  } catch (error) {
    console.error('Create invitation error:', error);
    return c.json({ error: 'Failed to create invitation' }, 500);
  }
});

// Batch Invite (Archivist only)
app.post("/make-server-a70b9b9a/archives/:id/invitations/batch", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const archiveId = c.req.param('id');
    const archive = await kv.get(`archive:${archiveId}`);
    if (!archive) return c.json({ error: 'Archive not found' }, 404);

    if (!archive.archivists.includes(user.id)) {
      return c.json({ error: 'Only archivists can create invitations' }, 403);
    }

    const { emails } = await c.req.json();
    if (!Array.isArray(emails) || emails.length === 0) {
      return c.json({ error: 'List of emails required' }, 400);
    }

    const results = [];

    for (const email of emails) {
      if (!email || !email.includes('@')) continue; // Skip invalid emails

      const code = generateInviteCode();
      const invite = {
        id: code,
        archiveId,
        createdBy: user.id,
        createdAt: new Date().toISOString(),
        status: 'pending',
        recipientEmail: email,
        type: 'batch_invite'
      };

      await kv.set(`invite:${code}`, invite);

      // Send Mock Email
      await sendEmail({
        to: email,
        subject: `You're invited to join ${archive.name}`,
        html: `
          <h1>Welcome to Project Archive</h1>
          <p>You have been invited to join the archive <strong>${archive.name}</strong>.</p>
          <p>Use the following invite code to join:</p>
          <h2>${code}</h2>
          <p>This code is unique to you. Please do not share it.</p>
        `
      });

      results.push({ email, code, status: 'sent' });
    }

    return c.json({ results });
  } catch (error) {
    console.error('Batch invite error:', error);
    return c.json({ error: 'Failed to process batch invites' }, 500);
  }
});

// Member Request Invitation for someone else
app.post("/make-server-a70b9b9a/archives/:id/requests", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const archiveId = c.req.param('id');
    const { recipientEmail } = await c.req.json();
    
    if (!recipientEmail || !recipientEmail.includes('@')) {
        return c.json({ error: 'Valid email required' }, 400);
    }

    const archive = await kv.get(`archive:${archiveId}`);
    if (!archive) return c.json({ error: 'Archive not found' }, 404);
    if (!archive.members.includes(user.id)) return c.json({ error: 'Not a member' }, 403);

    const requestId = crypto.randomUUID();
    const request = {
      id: requestId,
      archiveId,
      requesterId: user.id,
      requesterName: user.user_metadata?.name || user.email,
      recipientEmail,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    // Store the request
    await kv.set(`request:${requestId}`, request);
    
    // Add to archive's request list so we can find it
    const requestListKey = `archive:${archiveId}:requests`;
    const requests = await kv.get(requestListKey) || [];
    requests.push(requestId);
    await kv.set(requestListKey, requests);

    // NOTIFY ARCHIVISTS
    const archivistEmails = [];
    for (const archivistId of archive.archivists) {
      const profile = await kv.get(`profile:${archivistId}`);
      if (profile && profile.email) {
        archivistEmails.push(profile.email);
      } else {
        const { data: { user: archivistUser } } = await supabase.auth.admin.getUserById(archivistId);
        if (archivistUser?.email) archivistEmails.push(archivistUser.email);
      }
    }

    if (archivistEmails.length > 0) {
      await sendEmail({
        to: archivistEmails,
        subject: `New Membership Request for ${archive.name}`,
        html: `
          <h1>New Membership Request</h1>
          <p><strong>${user.user_metadata?.name || 'A user'}</strong> (${user.email}) has requested to join <strong>${archive.name}</strong>.</p>
          <p>Recipient Email: ${recipientEmail}</p>
          <p>Please log in to your archive settings to approve or deny this request.</p>
        `
      });
    }

    return c.json({ success: true, request });
  } catch (error) {
    console.error('Create request error:', error);
    return c.json({ error: 'Failed to request invitation' }, 500);
  }
});

// Get pending requests (Archivist only)
app.get("/make-server-a70b9b9a/archives/:id/requests", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const archiveId = c.req.param('id');
    const archive = await kv.get(`archive:${archiveId}`);
    
    if (!archive) return c.json({ error: 'Archive not found' }, 404);
    if (!archive.archivists.includes(user.id)) return c.json({ error: 'Access denied' }, 403);

    const requestListKey = `archive:${archiveId}:requests`;
    const requestIds = await kv.get(requestListKey) || [];
    
    const requests = [];
    for (const rid of requestIds) {
        const req = await kv.get(`request:${rid}`);
        if (req && req.status === 'pending') {
            requests.push(req);
        }
    }

    return c.json({ requests });
  } catch (error) {
    console.error('Get requests error:', error);
    return c.json({ error: 'Failed to fetch requests' }, 500);
  }
});

// Approve Request -> Returns a One-Time Code
app.post("/make-server-a70b9b9a/archives/:id/requests/:requestId/approve", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const archiveId = c.req.param('id');
    const requestId = c.req.param('requestId');
    
    const archive = await kv.get(`archive:${archiveId}`);
    if (!archive) return c.json({ error: 'Archive not found' }, 404);
    if (!archive.archivists.includes(user.id)) return c.json({ error: 'Access denied' }, 403);

    const request = await kv.get(`request:${requestId}`);
    if (!request) return c.json({ error: 'Request not found' }, 404);

    // Update Request Status
    request.status = 'approved';
    request.approvedBy = user.id;
    request.approvedAt = new Date().toISOString();
    await kv.set(`request:${requestId}`, request);

    // Generate One-Time Invite Code linked to this approval
    const code = generateInviteCode();
    const invite = {
      id: code,
      archiveId,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      status: 'pending',
      recipientEmail: request.recipientEmail, // Bind it to email for tracking
      type: 'request_approval'
    };
    await kv.set(`invite:${code}`, invite);

    // NOTIFY RECIPIENT
    await sendEmail({
      to: request.recipientEmail,
      subject: `Welcome to ${archive.name} - Invitation Approved`,
      html: `
        <h1>You're Invited!</h1>
        <p>Your request to join <strong>${archive.name}</strong> has been approved.</p>
        <p>Your invite code is: <strong>${code}</strong></p>
        <p>Please return to the app and enter this code to join.</p>
      `
    });

    return c.json({ success: true, code, recipientEmail: request.recipientEmail });
  } catch (error) {
    console.error('Approve request error:', error);
    return c.json({ error: 'Failed to approve request' }, 500);
  }
});

// Deny Request
app.post("/make-server-a70b9b9a/archives/:id/requests/:requestId/deny", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const archiveId = c.req.param('id');
    const requestId = c.req.param('requestId');
    
    const archive = await kv.get(`archive:${archiveId}`);
    if (!archive) return c.json({ error: 'Archive not found' }, 404);
    if (!archive.archivists.includes(user.id)) return c.json({ error: 'Access denied' }, 403);

    const request = await kv.get(`request:${requestId}`);
    if (!request) return c.json({ error: 'Request not found' }, 404);

    request.status = 'rejected';
    request.rejectedBy = user.id;
    request.rejectedAt = new Date().toISOString();
    await kv.set(`request:${requestId}`, request);

    // NOTIFY RECIPIENT
    await sendEmail({
      to: request.recipientEmail,
      subject: `Update regarding ${archive.name}`,
      html: `
        <p>Your request to join <strong>${archive.name}</strong> was not approved at this time.</p>
      `
    });

    return c.json({ success: true });
  } catch (error) {
    console.error('Deny request error:', error);
    return c.json({ error: 'Failed to deny request' }, 500);
  }
});


// ============================================================================
// CONTENT ROUTES
// ============================================================================

// Create content in archive
app.post("/make-server-a70b9b9a/archives/:id/content", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const archiveId = c.req.param('id');
    const archive = await kv.get(`archive:${archiveId}`);

    if (!archive) {
      return c.json({ error: 'Archive not found' }, 404);
    }

    // Check if user is a member
    if (!archive.members.includes(user.id)) {
      return c.json({ error: 'Not a member of this archive' }, 403);
    }

    // Check if archive is active
    if (archive.status === 'resting') {
      return c.json({ error: 'Archive is resting. Reactivate to add content.' }, 403);
    }

    const body = await c.req.json();
    const { type, title, content, metadata } = body;

    if (!type || !content) {
      return c.json({ error: 'Type and content required' }, 400);
    }

    // Create content item
    const contentId = crypto.randomUUID();
    const contentItem = {
      id: contentId,
      archiveId,
      type, // photo, thought, recipe, article, event
      title: title || '',
      content,
      metadata: metadata || {},
      createdBy: user.id,
      createdByName: user.user_metadata?.name || user.email,
      createdAt: new Date().toISOString(),
    };

    // Store content
    await kv.set(`content:${contentId}`, contentItem);

    // Add to archive's content list
    const archiveContentKey = `archive:${archiveId}:content`;
    const archiveContent = await kv.get(archiveContentKey) || [];
    archiveContent.unshift(contentId); // Add to beginning (newest first)
    await kv.set(archiveContentKey, archiveContent);

    return c.json({ content: contentItem });
  } catch (error) {
    console.error('Create content error:', error);
    return c.json({ error: 'Failed to create content' }, 500);
  }
});

// Get archive content
app.get("/make-server-a70b9b9a/archives/:id/content", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const archiveId = c.req.param('id');
    const archive = await kv.get(`archive:${archiveId}`);

    if (!archive) {
      return c.json({ error: 'Archive not found' }, 404);
    }

    // Check if user is a member
    if (!archive.members.includes(user.id)) {
      return c.json({ error: 'Not a member of this archive' }, 403);
    }

    // Get content IDs
    const contentIds = await kv.get(`archive:${archiveId}:content`) || [];
    const content = [];
    const authorIds = new Set<string>();

    for (const id of contentIds) {
      const item = await kv.get(`content:${id}`);
      if (item) {
        content.push(item);
        if (item.createdBy) {
          authorIds.add(item.createdBy);
        }
      }
    }

    // Fetch author profiles
    const authorProfiles: Record<string, any> = {};
    for (const authorId of authorIds) {
      const profile = await kv.get(`profile:${authorId}`);
      if (profile) {
        authorProfiles[authorId] = profile;
      }
    }

    // Enrich content with author avatar
    const enrichedContent = content.map(item => {
      const profile = authorProfiles[item.createdBy];
      if (profile) {
        // Only attach avatar if the content creator name matches the profile name
        // This prevents "proxy" posts (created by archivist on behalf of someone else)
        // from incorrectly showing the archivist's avatar
        const namesMatch = !item.createdByName || 
                          (profile.name && item.createdByName && 
                           profile.name.trim().toLowerCase() === item.createdByName.trim().toLowerCase());
                           
        if (namesMatch) {
          return {
            ...item,
            authorAvatar: profile.avatar || '',
            // Do not overwrite createdByName to preserve original attribution context
          };
        }
      }
      return item;
    });

    return c.json({ content: enrichedContent });
  } catch (error) {
    console.error('Get content error:', error);
    return c.json({ error: 'Failed to get content' }, 500);
  }
});

// Update content
app.patch("/make-server-a70b9b9a/content/:id", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const contentId = c.req.param('id');
    const body = await c.req.json();
    const { title, content, metadata } = body;

    const contentItem = await kv.get(`content:${contentId}`);
    if (!contentItem) {
      return c.json({ error: 'Content not found' }, 404);
    }

    // Check ownership
    if (contentItem.createdBy !== user.id) {
      return c.json({ error: 'Unauthorized to edit this content' }, 403);
    }

    // Update fields
    if (title !== undefined) contentItem.title = title;
    if (content !== undefined) contentItem.content = content;
    if (metadata !== undefined) contentItem.metadata = metadata;
    
    contentItem.updatedAt = new Date().toISOString();

    await kv.set(`content:${contentId}`, contentItem);

    return c.json({ content: contentItem });
  } catch (error) {
    console.error('Update content error:', error);
    return c.json({ error: 'Failed to update content' }, 500);
  }
});

// Delete content
app.delete("/make-server-a70b9b9a/content/:id", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const contentId = c.req.param('id');
    const contentItem = await kv.get(`content:${contentId}`);
    
    if (!contentItem) {
      return c.json({ error: 'Content not found' }, 404);
    }

    // Check ownership
    if (contentItem.createdBy !== user.id) {
      return c.json({ error: 'Unauthorized to delete this content' }, 403);
    }

    // Remove from KV
    await kv.del(`content:${contentId}`);

    // Remove from archive's content list
    const archiveContentKey = `archive:${contentItem.archiveId}:content`;
    const archiveContent = await kv.get(archiveContentKey) || [];
    const newArchiveContent = archiveContent.filter((id: string) => id !== contentId);
    await kv.set(archiveContentKey, newArchiveContent);

    return c.json({ success: true });
  } catch (error) {
    console.error('Delete content error:', error);
    return c.json({ error: 'Failed to delete content' }, 500);
  }
});

// Add or remove reaction to content
app.post("/make-server-a70b9b9a/content/:id/react", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const contentId = c.req.param('id');
    const body = await c.req.json();
    const { reaction } = body; // 'cherish', 'like' or null

    if (reaction && !['cherish', 'like', 'celebrate', 'support'].includes(reaction)) {
      return c.json({ error: 'Invalid reaction type' }, 400);
    }

    // Get the content item
    const contentItem = await kv.get(`content:${contentId}`);
    if (!contentItem) {
      return c.json({ error: 'Content not found' }, 404);
    }

    // Verify user is a member of the archive
    const archive = await kv.get(`archive:${contentItem.archiveId}`);
    if (!archive || !archive.members.includes(user.id)) {
      return c.json({ error: 'Not authorized to react to this content' }, 403);
    }

    // Initialize reactions if not present
    if (!contentItem.reactions) {
      contentItem.reactions = {};
    }
    
    // Ensure all types exist
    ['like', 'cherish', 'celebrate', 'support'].forEach(type => {
      if (!contentItem.reactions[type]) {
        contentItem.reactions[type] = [];
      }
    });

    // Mutually exclusive reaction logic (Facebook style)
    // 1. Find if user has reacted with anything
    let currentReaction = null;
    for (const type of Object.keys(contentItem.reactions)) {
      if (contentItem.reactions[type].includes(user.id)) {
        currentReaction = type;
        break;
      }
    }

    if (reaction) {
      if (currentReaction === reaction) {
        // Toggle off if clicking the same reaction
        contentItem.reactions[reaction] = contentItem.reactions[reaction].filter((id: string) => id !== user.id);
      } else {
        // Switch reaction: Remove from old (if exists) and add to new
        if (currentReaction) {
          contentItem.reactions[currentReaction] = contentItem.reactions[currentReaction].filter((id: string) => id !== user.id);
        }
        contentItem.reactions[reaction].push(user.id);
      }
    } else {
      // If reaction is null/undefined but logic requires a type to add, 
      // we might treat this as "toggle default like" or just "remove all".
      // But the updated frontend will always send a type.
      // If we want to support "remove all" explicitly:
       if (currentReaction) {
          contentItem.reactions[currentReaction] = contentItem.reactions[currentReaction].filter((id: string) => id !== user.id);
        }
    }

    // Save updated content
    await kv.set(`content:${contentId}`, contentItem);

    return c.json({ content: contentItem });
  } catch (error) {
    console.error('React to content error:', error);
    return c.json({ error: 'Failed to react to content' }, 500);
  }
});

// Add comment to content
app.post("/make-server-a70b9b9a/content/:id/comments", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const contentId = c.req.param('id');
    const body = await c.req.json();
    const { text } = body;

    if (!text || !text.trim()) {
      return c.json({ error: 'Comment text required' }, 400);
    }

    // Get the content item
    const contentItem = await kv.get(`content:${contentId}`);
    if (!contentItem) {
      return c.json({ error: 'Content not found' }, 404);
    }

    // Verify user is a member of the archive
    const archive = await kv.get(`archive:${contentItem.archiveId}`);
    if (!archive || !archive.members.includes(user.id)) {
      return c.json({ error: 'Not authorized to comment on this content' }, 403);
    }

    // Initialize comments if not present
    if (!contentItem.comments) {
      contentItem.comments = [];
    }

    // Create comment
    const comment = {
      id: crypto.randomUUID(),
      userId: user.id,
      userName: user.user_metadata?.name || user.email?.split('@')[0],
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };

    contentItem.comments.push(comment);

    // Save updated content
    await kv.set(`content:${contentId}`, contentItem);

    return c.json({ content: contentItem, comment });
  } catch (error) {
    console.error('Add comment error:', error);
    return c.json({ error: 'Failed to add comment' }, 500);
  }
});

// ============================================================================
// MESSAGES ROUTES
// ============================================================================

// Get all conversations for a user in an archive
app.get("/make-server-a70b9b9a/archives/:id/conversations", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const archiveId = c.req.param('id');
    
    // Get user's conversations for this archive
    // Key structure: user:{userId}:archive:{archiveId}:conversations -> [conversationId, ...]
    const userConversationsKey = `user:${user.id}:archive:${archiveId}:conversations`;
    const conversationIds = await kv.get(userConversationsKey) || [];
    
    const conversations = [];
    for (const id of conversationIds) {
      const conv = await kv.get(`conversation:${id}`);
      if (conv) {
        // Fetch last message for preview
        const messages = await kv.get(`conversation:${id}:messages`) || [];
        const lastMessageId = messages[messages.length - 1];
        let lastMessage = null;
        if (lastMessageId) {
          lastMessage = await kv.get(`message:${lastMessageId}`);
        }
        
        conversations.push({
          ...conv,
          lastMessage
        });
      }
    }

    // --- MIGRATION LOGIC ---
    // If no conversations found (or even if they are, checking for stragglers is good, but let's stick to empty for now to avoid duplicates if migration partially ran)
    // Actually, to be safe, we check if we found any conversations. If not, we definitely look for legacy ones.
    if (conversations.length === 0) {
        const messagePrefix = `messages:${archiveId}:`;
        const allLegacyMessages = await kv.getByPrefix(messagePrefix);
        
        if (allLegacyMessages && allLegacyMessages.length > 0) {
            // Group by other user
            const legacyGroups = new Map(); // otherUserId -> messages[]

            for (const msg of allLegacyMessages) {
                // Legacy format: participants [id1, id2]
                if (msg.participants && Array.isArray(msg.participants)) {
                    if (msg.participants.includes(user.id)) {
                        const otherId = msg.participants.find((p: string) => p !== user.id) || user.id;
                        if (!legacyGroups.has(otherId)) {
                            legacyGroups.set(otherId, []);
                        }
                        legacyGroups.get(otherId).push(msg);
                    }
                }
            }

            // Create conversations for these groups
            for (const [otherId, legacyMsgs] of legacyGroups.entries()) {
                 // Create new conversation
                 const conversationId = crypto.randomUUID();
                 const now = new Date().toISOString();
                 const participants = [user.id, otherId].sort();
                 
                 // Sort messages
                 legacyMsgs.sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
                 
                 const conversation = {
                     id: conversationId,
                     archiveId,
                     type: 'direct',
                     participants,
                     name: '', 
                     createdAt: legacyMsgs[0]?.createdAt || now,
                     updatedAt: legacyMsgs[legacyMsgs.length - 1]?.createdAt || now,
                     createdBy: user.id
                 };

                 // Save conversation
                 await kv.set(`conversation:${conversationId}`, conversation);

                 // Migrate messages
                 const newMessageIds = [];
                 for (const oldMsg of legacyMsgs) {
                     const newMsgId = crypto.randomUUID();
                     const newMsg = {
                         id: newMsgId,
                         conversationId,
                         senderId: oldMsg.senderId,
                         recipientId: oldMsg.recipientId || (oldMsg.senderId === user.id ? otherId : user.id),
                         participants, 
                         content: oldMsg.content,
                         createdAt: oldMsg.createdAt
                     };
                     await kv.set(`message:${newMsgId}`, newMsg);
                     newMessageIds.push(newMsgId);
                 }

                 // Save message list
                 await kv.set(`conversation:${conversationId}:messages`, newMessageIds);

                 // Link to users
                 for (const pid of participants) {
                    const key = `user:${pid}:archive:${archiveId}:conversations`;
                    const list = await kv.get(key) || [];
                    if (!list.includes(conversationId)) {
                        list.push(conversationId);
                        await kv.set(key, list);
                    }
                 }
                 
                 // Add to response
                 conversations.push({
                     ...conversation,
                     lastMessage: {
                         content: legacyMsgs[legacyMsgs.length - 1].content,
                         createdAt: legacyMsgs[legacyMsgs.length - 1].createdAt,
                         senderId: legacyMsgs[legacyMsgs.length - 1].senderId
                     }
                 });
            }
        }
    }
    
    // Sort by last updated (newest first)
    conversations.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    return c.json({ conversations });
  } catch (error) {
    console.error('Get conversations error:', error);
    return c.json({ error: 'Failed to get conversations' }, 500);
  }
});

// Create a conversation (or get existing if direct 1:1)
app.post("/make-server-a70b9b9a/archives/:id/conversations", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const archiveId = c.req.param('id');
    const { participantIds, name } = await c.req.json(); // IDs of OTHER participants
    
    if (!participantIds || !Array.isArray(participantIds) || participantIds.length === 0) {
      return c.json({ error: 'Participants required' }, 400);
    }
    
    // Add current user to participants list for logic
    const allParticipants = [...new Set([...participantIds, user.id])];
    const isGroup = allParticipants.length > 2; // More than 2 people (user + 1 other) is a group
    
    // If it's a direct message (2 people), check if conversation already exists
    if (!isGroup) {
      const otherUserId = participantIds[0];
      const userConversationsKey = `user:${user.id}:archive:${archiveId}:conversations`;
      const myConversationIds = await kv.get(userConversationsKey) || [];
      
      for (const id of myConversationIds) {
        const conv = await kv.get(`conversation:${id}`);
        if (conv && conv.type === 'direct' && conv.participants.includes(otherUserId)) {
          return c.json({ conversation: conv, existing: true });
        }
      }
    }
    
    // Create new conversation
    const conversationId = crypto.randomUUID();
    const now = new Date().toISOString();
    
    const conversation = {
      id: conversationId,
      archiveId,
      type: isGroup ? 'group' : 'direct',
      participants: allParticipants,
      name: name || (isGroup ? 'New Group' : ''), // For groups, we can allow naming
      createdAt: now,
      updatedAt: now,
      createdBy: user.id
    };
    
    await kv.set(`conversation:${conversationId}`, conversation);
    
    // Add to each participant's conversation list
    for (const pid of allParticipants) {
      const key = `user:${pid}:archive:${archiveId}:conversations`;
      const list = await kv.get(key) || [];
      list.push(conversationId);
      await kv.set(key, list);
    }
    
    return c.json({ conversation });
  } catch (error) {
    console.error('Create conversation error:', error);
    return c.json({ error: 'Failed to create conversation' }, 500);
  }
});

// Get messages for a conversation
app.get("/make-server-a70b9b9a/conversations/:id/messages", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const conversationId = c.req.param('id');
    const conversation = await kv.get(`conversation:${conversationId}`);
    
    if (!conversation) return c.json({ error: 'Conversation not found' }, 404);
    if (!conversation.participants.includes(user.id)) return c.json({ error: 'Not a participant' }, 403);
    
    const messageIds = await kv.get(`conversation:${conversationId}:messages`) || [];
    const messages = [];
    
    for (const msgId of messageIds) {
      const msg = await kv.get(`message:${msgId}`);
      if (msg) messages.push(msg);
    }
    
    return c.json({ messages });
  } catch (error) {
    console.error('Get messages error:', error);
    return c.json({ error: 'Failed to get messages' }, 500);
  }
});

// Send a message
app.post("/make-server-a70b9b9a/conversations/:id/messages", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const conversationId = c.req.param('id');
    const { content } = await c.req.json();
    
    if (!content || !content.trim()) return c.json({ error: 'Message content required' }, 400);
    
    const conversation = await kv.get(`conversation:${conversationId}`);
    if (!conversation) return c.json({ error: 'Conversation not found' }, 404);
    if (!conversation.participants.includes(user.id)) return c.json({ error: 'Not a participant' }, 403);
    
    const messageId = crypto.randomUUID();
    const now = new Date().toISOString();
    
    const message = {
      id: messageId,
      conversationId,
      senderId: user.id,
      content: content.trim(),
      createdAt: now
    };
    
    // Store message
    await kv.set(`message:${messageId}`, message);
    
    // Add to conversation's message list
    const messagesKey = `conversation:${conversationId}:messages`;
    const messages = await kv.get(messagesKey) || [];
    messages.push(messageId);
    await kv.set(messagesKey, messages);
    
    // Update conversation timestamp
    conversation.updatedAt = now;
    await kv.set(`conversation:${conversationId}`, conversation);
    
    return c.json({ message });
  } catch (error) {
    console.error('Send message error:', error);
    return c.json({ error: 'Failed to send message' }, 500);
  }
});

// ============================================================================
// MEMBER ROUTES
// ============================================================================

// Get archive members
app.get("/make-server-a70b9b9a/archives/:id/members", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const archiveId = c.req.param('id');
    const archive = await kv.get(`archive:${archiveId}`);

    if (!archive) {
      return c.json({ error: 'Archive not found' }, 404);
    }

    // Check if user is a member
    if (!archive.members.includes(user.id)) {
      return c.json({ error: 'Not a member of this archive' }, 403);
    }

    // Get member details
    const members = [];
    for (const memberId of archive.members) {
      // Try to get profile from KV first for avatar and custom details
      const profile = await kv.get(`profile:${memberId}`);
      
      if (profile) {
        members.push({
          id: memberId,
          email: profile.email,
          name: profile.name,
          avatar: profile.avatar ? await resolveMediaUrl(profile.avatar) : '',
          isArchivist: archive.archivists.includes(memberId),
        });
      } else {
        // Fallback to Auth user data
        const { data: { user: memberUser }, error } = await supabase.auth.admin.getUserById(memberId);
        if (memberUser) {
          members.push({
            id: memberUser.id,
            email: memberUser.email,
            name: memberUser.user_metadata?.name || memberUser.email?.split('@')[0],
            avatar: '',
            isArchivist: archive.archivists.includes(memberId),
          });
        }
      }
    }

    return c.json({ members });
  } catch (error) {
    console.error('Get members error:', error);
    return c.json({ error: 'Failed to get members' }, 500);
  }
});

// ============================================================================
// SUPPORT & ADMIN ROUTES
// ============================================================================

// Create support ticket
app.post("/make-server-a70b9b9a/support", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const body = await c.req.json();
    const { message, category, metadata } = body;

    if (!message) return c.json({ error: 'Message required' }, 400);

    const ticketId = crypto.randomUUID();
    const ticket = {
      id: ticketId,
      userId: user.id,
      userEmail: user.email,
      userName: user.user_metadata?.name || user.email,
      message,
      category: category || 'general',
      status: 'open', // open, in_progress, resolved
      metadata: metadata || {},
      createdAt: new Date().toISOString(),
    };

    await kv.set(`ticket:${ticketId}`, ticket);

    // Add to support list
    const tickets = await kv.get('list:support') || [];
    tickets.push(ticketId);
    await kv.set('list:support', tickets);

    // NOTIFY ADMIN
    await sendEmail({
      to: 'alyssa@studiostills.io',
      subject: `New Support Ticket: ${category}`,
      html: `
        <h1>New Ticket from ${user.user_metadata?.name || 'User'}</h1>
        <p><strong>Category:</strong> ${category}</p>
        <p><strong>Message:</strong></p>
        <blockquote style="background: #f5f5f5; padding: 10px;">${message}</blockquote>
        <p>User Email: ${user.email}</p>
        <p>Ticket ID: ${ticketId}</p>
      `
    });

    return c.json({ ticket });
  } catch (error) {
    console.error('Create ticket error:', error);
    return c.json({ error: 'Failed to create ticket' }, 500);
  }
});

// Get support tickets (Admin only - simplified to allow all for demo, or strict check)
app.get("/make-server-a70b9b9a/support", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    // In a real app, we'd check a role here. 
    // For this prototype, we'll allow it but log it.
    console.log(`User ${user.email} accessing admin tickets`);

    const ticketIds = await kv.get('list:support') || [];
    const tickets = [];

    for (const id of ticketIds) {
      const ticket = await kv.get(`ticket:${id}`);
      if (ticket) {
        tickets.push(ticket);
      }
    }

    // Sort by newest first
    tickets.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return c.json({ tickets });
  } catch (error) {
    console.error('Get tickets error:', error);
    return c.json({ error: 'Failed to get tickets' }, 500);
  }
});

// Update ticket status
app.patch("/make-server-a70b9b9a/support/:id", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const ticketId = c.req.param('id');
    const { status, adminNotes } = await c.req.json();

    const ticket = await kv.get(`ticket:${ticketId}`);
    if (!ticket) return c.json({ error: 'Ticket not found' }, 404);

    if (status) ticket.status = status;
    if (adminNotes) ticket.adminNotes = adminNotes;
    
    ticket.updatedAt = new Date().toISOString();
    ticket.updatedBy = user.email;

    await kv.set(`ticket:${ticketId}`, ticket);

    return c.json({ ticket });
  } catch (error) {
    console.error('Update ticket error:', error);
    return c.json({ error: 'Failed to update ticket' }, 500);
  }
});

// ============================================================================
// SYSTEM ADMIN ROUTES (Protected)
// ============================================================================

// Get system stats
app.get("/make-server-a70b9b9a/admin/stats", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);
    
    // 1. Fetch Archives for Health Stats
    const archiveKeys = await kv.getByPrefix('archive:'); // Returns values
    const archives = archiveKeys || [];
    const activeArchives = archives.filter((a: any) => a.status === 'active').length;
    const restingArchives = archives.filter((a: any) => a.status === 'resting').length;

    // 2. Fetch Content for Velocity & Composition
    // We scan all content to aggregate stats. 
    // In production, this would be a cached counter or SQL query.
    const contentItems = await kv.getByPrefix('content:');
    
    const contentStats = {
      total: contentItems.length,
      byType: {} as Record<string, number>,
      activity: [] as Array<{ date: string, type: string }>
    };

    contentItems.forEach((item: any) => {
      // Aggregate by type
      const type = item.type || 'unknown';
      contentStats.byType[type] = (contentStats.byType[type] || 0) + 1;

      // Collect activity log (date + type) for graphs
      // We only need the date part for daily aggregation
      contentStats.activity.push({
        date: item.createdAt,
        type: `content_${type}`
      });
    });

    // 3. Fetch Users for Total Count from Auth (Single Source of Truth)
    // We use listUsers to get the accurate account count, falling back to KV profiles if needed.
    const { data: { users: authUsers }, error: authError } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
    
    if (authError) {
        console.error('Stats: Auth listUsers failed', authError);
    }

    const profileKeys = await kv.getByPrefix('profile:');
    // If authUsers is available, use that length. Otherwise fallback to profile keys.
    const totalUsers = authUsers ? authUsers.length : profileKeys.length;

    // 4. Fetch Tickets
    const ticketIds = await kv.get('list:support') || [];

    return c.json({
      stats: {
        users: {
          total: totalUsers,
        },
        archives: {
          total: archives.length,
          active: activeArchives,
          resting: restingArchives,
          restingRate: archives.length > 0 ? (restingArchives / archives.length) : 0
        },
        content: contentStats,
        tickets: {
          total: ticketIds.length
        }
      }
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    return c.json({ error: 'Failed to get stats' }, 500);
  }
});

// Get all users
app.get("/make-server-a70b9b9a/admin/users", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    // Fetch both KV profiles and Auth users to merge data
    // Increase perPage to ensure we get all users (default is 50)
    const [profiles, { data: { users: authUsers }, error: authError }, archives, contentItems] = await Promise.all([
      kv.getByPrefix('profile:'),
      supabase.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      kv.getByPrefix('archive:'),
      kv.getByPrefix('content:')
    ]);

    if (authError) {
      console.error('Error fetching auth users:', authError);
    }

    // 1. Map Content Counts (Activity)
    const contentCounts: Record<string, number> = {};
    if (contentItems) {
        contentItems.forEach((item: any) => {
            const uid = item.createdBy;
            if (uid) contentCounts[uid] = (contentCounts[uid] || 0) + 1;
        });
    }

    // 2. Map Archive Memberships (Roles)
    const userMemberships: Record<string, any[]> = {};
    if (archives) {
        archives.forEach((arc: any) => {
            if (arc.members) {
                arc.members.forEach((memberId: string) => {
                    if (!userMemberships[memberId]) userMemberships[memberId] = [];
                    
                    const isArchivist = arc.archivists?.includes(memberId);
                    userMemberships[memberId].push({
                        id: arc.id,
                        name: arc.name,
                        role: isArchivist ? 'Archivist' : 'Member',
                        status: arc.status
                    });
                });
            }
        });
    }

    // Create a map of profiles for quick lookup
    const profileMap = new Map((profiles || []).map((p: any) => [p.id, p]));
    
    // Use authUsers as the primary source if available, otherwise profiles
    const sourceUsers = authUsers || (profiles || []).map((p: any) => ({ id: p.id, email: p.email, created_at: p.createdAt }));

    const combinedUsers = sourceUsers.map((u: any) => {
      const profile = profileMap.get(u.id) || {};
      const memberships = userMemberships[u.id] || [];
      
      // Determine effective "Joined" date. 
      // Prefer confirmed_at (when they actually joined/accepted) over created_at (when invite was sent)
      // to align with user expectations of "Growth".
      const effectiveJoinDate = u.email_confirmed_at || u.confirmed_at || u.created_at || profile.createdAt || new Date().toISOString();

      // Determine best display values
      return {
        id: u.id,
        email: u.email || profile.email,
        name: profile.name || u.user_metadata?.name || u.email?.split('@')[0] || 'User',
        avatar: profile.avatar || '',
        location: profile.location || '',
        createdAt: effectiveJoinDate,
        lastActive: u.last_sign_in_at || profile.lastActive || null,
        provider: u.app_metadata?.provider || 'email',
        // New enriched stats
        stats: {
            archivesCount: memberships.length,
            memoriesCreated: contentCounts[u.id] || 0,
            memberships: memberships
        }
      };
    });

    // Sort by most recently active, then join date
    combinedUsers.sort((a: any, b: any) => {
      const dateA = a.lastActive ? new Date(a.lastActive).getTime() : 0;
      const dateB = b.lastActive ? new Date(b.lastActive).getTime() : 0;
      return dateB - dateA;
    });

    return c.json({ users: combinedUsers });
  } catch (error) {
    console.error('Get admin users error:', error);
    return c.json({ error: 'Failed to get users' }, 500);
  }
});

// Get all archives
app.get("/make-server-a70b9b9a/admin/archives", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const archives = await kv.getByPrefix('archive:');
    
    const archiveList = archives.map((a: any) => ({
      id: a.id,
      name: a.name,
      memberCount: a.members?.length || 0,
      status: a.status,
      createdAt: a.createdAt,
      createdBy: a.createdBy,
    }));

    return c.json({ archives: archiveList });
  } catch (error) {
    console.error('Get admin archives error:', error);
    return c.json({ error: 'Failed to get archives' }, 500);
  }
});

// ============================================================================
// MEDIA UPLOAD ROUTES
// ============================================================================

// Upload media (Get Signed Upload URL)
app.post("/make-server-a70b9b9a/media/upload", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { filename, contentType, archiveId } = await c.req.json();

    if (!filename || !contentType || !archiveId) {
      return c.json({ error: 'Missing file metadata' }, 400);
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(7);
    // Sanitize filename
    const safeFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
    const path = `${archiveId}/${timestamp}-${randomStr}-${safeFilename}`;

    // Get Signed Upload URL
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(MEDIA_BUCKET)
      .createSignedUploadUrl(path);

    if (uploadError) {
      console.error('Error creating signed upload URL:', uploadError);
      return c.json({ error: 'Failed to create upload URL' }, 500);
    }

    return c.json({
      success: true,
      uploadUrl: uploadData.signedUrl,
      path: path,
      type: contentType,
    });
  } catch (error) {
    console.error('Error in media upload endpoint:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get Signed Download URL
app.post("/make-server-a70b9b9a/media/get-url", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { path } = await c.req.json();
    if (!path) {
      return c.json({ error: 'Missing path' }, 400);
    }

    const { data, error } = await supabase.storage
      .from(MEDIA_BUCKET)
      .createSignedUrl(path, 604800); // 7 days

    if (error) {
      console.error('Error creating signed download URL:', error);
      return c.json({ error: 'Failed to create download URL' }, 500);
    }

    return c.json({ success: true, url: data.signedUrl });
  } catch (error) {
    console.error('Error in sign-url endpoint:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ============================================================================
// USER PROFILE ROUTES
// ============================================================================

// Get user profile
app.get("/make-server-a70b9b9a/profile", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Get profile from kv store
    let profile = await kv.get(`profile:${user.id}`);
    
    // If no profile exists, create default from user metadata
    if (!profile) {
      profile = {
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
        bio: '',
        location: '',
        phone: '',
        avatar: '',
        coverImage: '',
        createdAt: new Date().toISOString(),
      };
      await kv.set(`profile:${user.id}`, profile);
    }

    if (profile.avatar) {
      profile.avatar = await resolveMediaUrl(profile.avatar);
    }
    if (profile.coverImage) {
      profile.coverImage = await resolveMediaUrl(profile.coverImage);
    }

    return c.json({ success: true, profile });
  } catch (error) {
    console.error('Error getting user profile:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Update user profile
app.put("/make-server-a70b9b9a/profile", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const body = await c.req.json();
    const { name, bio, location, phone, avatar, coverImage } = body;

    // Get existing profile
    let profile = await kv.get(`profile:${user.id}`) || {
      id: user.id,
      email: user.email,
      createdAt: new Date().toISOString(),
    };

    // Update profile fields
    if (name !== undefined) profile.name = name;
    if (bio !== undefined) profile.bio = bio;
    if (location !== undefined) profile.location = location;
    if (phone !== undefined) profile.phone = phone;
    if (avatar !== undefined) profile.avatar = avatar;
    if (coverImage !== undefined) profile.coverImage = coverImage;
    profile.updatedAt = new Date().toISOString();

    // Save updated profile
    await kv.set(`profile:${user.id}`, profile);

    // Also update user metadata in Supabase Auth
    if (name) {
      await supabase.auth.admin.updateUserById(user.id, {
        user_metadata: { ...user.user_metadata, name },
      });
    }

    const responseProfile = { ...profile };
    if (responseProfile.avatar) {
      responseProfile.avatar = await resolveMediaUrl(responseProfile.avatar);
    }
    if (responseProfile.coverImage) {
      responseProfile.coverImage = await resolveMediaUrl(responseProfile.coverImage);
    }

    return c.json({ success: true, profile: responseProfile });
  } catch (error) {
    console.error('Error updating user profile:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// ============================================================================
// MESSAGING ROUTES
// ============================================================================

// Get conversations list (members you've messaged with)
app.get("/make-server-a70b9b9a/archives/:archiveId/messages/conversations", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const archiveId = c.req.param('archiveId');

    // Verify user is member of archive
    const archive = await kv.get(`archive:${archiveId}`);
    if (!archive || !archive.members.includes(user.id)) {
      return c.json({ error: 'Not a member of this archive' }, 403);
    }

    // Get all messages for this user in this archive
    const messagePrefix = `messages:${archiveId}:`;
    const allMessages = await kv.getByPrefix(messagePrefix);

    // Build conversation map
    const conversationMap = new Map();
    
    for (const msg of allMessages) {
      const [senderId, recipientId] = msg.participants;
      
      // Only include conversations involving current user
      if (senderId === user.id || recipientId === user.id) {
        const otherUserId = senderId === user.id ? recipientId : senderId;
        
        if (!conversationMap.has(otherUserId) || 
            new Date(msg.createdAt) > new Date(conversationMap.get(otherUserId).lastMessage.createdAt)) {
          conversationMap.set(otherUserId, {
            userId: otherUserId,
            lastMessage: {
              content: msg.content,
              createdAt: msg.createdAt,
              senderId: msg.senderId,
            }
          });
        }
      }
    }

    // Get user profiles for conversation participants
    const conversations = [];
    for (const [userId, conv] of conversationMap.entries()) {
      const profile = await kv.get(`profile:${userId}`) || { id: userId, name: 'Unknown' };
      conversations.push({
        ...conv,
        name: profile.name,
        avatar: profile.avatar,
      });
    }

    // Sort by most recent message
    conversations.sort((a, b) => 
      new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime()
    );

    return c.json({ conversations });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get messages with a specific user
app.get("/make-server-a70b9b9a/archives/:archiveId/messages/:otherUserId", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const archiveId = c.req.param('archiveId');
    const otherUserId = c.req.param('otherUserId');

    // Verify user is member of archive
    const archive = await kv.get(`archive:${archiveId}`);
    if (!archive || !archive.members.includes(user.id)) {
      return c.json({ error: 'Not a member of this archive' }, 403);
    }

    // Get all messages between these two users
    const messagePrefix = `messages:${archiveId}:`;
    const allMessages = await kv.getByPrefix(messagePrefix);

    const conversationMessages = allMessages.filter(msg => {
      const [senderId, recipientId] = msg.participants;
      return (senderId === user.id && recipientId === otherUserId) ||
             (senderId === otherUserId && recipientId === user.id);
    });

    // Sort by creation time
    conversationMessages.sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    return c.json({ messages: conversationMessages });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Send a message
app.post("/make-server-a70b9b9a/archives/:archiveId/messages/:recipientId", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const archiveId = c.req.param('archiveId');
    const recipientId = c.req.param('recipientId');
    const body = await c.req.json();
    const { content } = body;

    if (!content || content.trim() === '') {
      return c.json({ error: 'Message content required' }, 400);
    }

    // Verify user is member of archive
    const archive = await kv.get(`archive:${archiveId}`);
    if (!archive || !archive.members.includes(user.id)) {
      return c.json({ error: 'Not a member of this archive' }, 403);
    }

    // Verify recipient is member of archive
    if (!archive.members.includes(recipientId)) {
      return c.json({ error: 'Recipient is not a member of this archive' }, 403);
    }

    // Create message
    const messageId = crypto.randomUUID();
    const message = {
      id: messageId,
      archiveId,
      senderId: user.id,
      recipientId,
      participants: [user.id, recipientId].sort(), // Sorted for consistent keys
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };

    // Store message
    await kv.set(`messages:${archiveId}:${messageId}`, message);

    return c.json({ success: true, message });
  } catch (error) {
    console.error('Error sending message:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Health check endpoint
app.get("/make-server-a70b9b9a/health", (c) => {
  return c.json({ status: "ok" });
});

// ============================================================================
// RECIPE ROUTES
// ============================================================================

app.post("/make-server-a70b9b9a/extract-recipe", async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { url } = await c.req.json();
    if (!url) {
      return c.json({ error: 'URL is required' }, 400);
    }

    const recipeData = await extractRecipeFromUrl(url);
    return c.json(recipeData);
  } catch (error) {
    console.error('Recipe extraction error:', error);
    return c.json({ error: 'Failed to extract recipe' }, 500);
  }
});

Deno.serve(app.fetch);