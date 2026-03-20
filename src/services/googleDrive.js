const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'dummy-client-id';
const SCOPES = 'https://www.googleapis.com/auth/drive.appdata';
const FILE_NAME = 'note-sync-data.json';

let tokenClient;
let accessToken = null;

// Dynamically load the Google Identity Services script
const loadGsiScript = () => {
  return new Promise((resolve) => {
    if (window.google?.accounts?.oauth2) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = resolve;
    document.body.appendChild(script);
  });
};

export const initGoogleAuth = async (onSuccess, onError) => {
  if (CLIENT_ID === 'dummy-client-id') {
    console.warn("Using Mock Login fallback. Add VITE_GOOGLE_CLIENT_ID to .env to enable real Google Drive Sync.");
    setTimeout(() => onSuccess({ name: 'Guest User (Mock)', email: 'guest@mock.com' }), 500);
    return;
  }

  await loadGsiScript();

  tokenClient = window.google.accounts.oauth2.initTokenClient({
    client_id: CLIENT_ID,
    scope: SCOPES,
    callback: async (tokenResponse) => {
      if (tokenResponse.error !== undefined) {
        if (onError) onError(tokenResponse);
        return;
      }
      accessToken = tokenResponse.access_token;
      
      // Fetch user profile info using the token
      try {
        const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const userInfo = await userInfoRes.json();
        onSuccess({ name: userInfo.name, email: userInfo.email, picture: userInfo.picture });
      } catch (err) {
        console.error("Failed to fetch user info", err);
        onSuccess({ name: 'Google User', email: '' });
      }
    },
  });
};

export const signIn = () => {
  if (CLIENT_ID === 'dummy-client-id') {
    return; // Already mocked in init
  }
  if (!tokenClient) {
    console.error("Token client not initialized. Call initGoogleAuth first.");
    return;
  }
  tokenClient.requestAccessToken({ prompt: 'consent' });
};

export const signOut = () => {
   if (accessToken) {
       window.google?.accounts?.oauth2?.revoke(accessToken, () => {
           console.log("Token revoked");
       });
   }
   accessToken = null;
};

// --- Drive Storage Engine ---

const getDriveHeaders = () => {
    return {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
    };
};

/** Finds the appDataFolder file ID. Creates it if missing. */
const getOrCreateFileId = async () => {
  const query = `name='${FILE_NAME}' and spaces='appDataFolder'`;
  
  const searchRes = await fetch(`https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${encodeURIComponent(query)}&fields=files(id)`, {
      headers: getDriveHeaders(),
  });
  const searchData = await searchRes.json();
  
  if (searchData.files && searchData.files.length > 0) {
      return searchData.files[0].id;
  }
  
  // Create file
  const metadata = {
      name: FILE_NAME,
      parents: ['appDataFolder']
  };
  
  const createForm = new FormData();
  createForm.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  createForm.append('file', new Blob([JSON.stringify([])], { type: 'application/json' }));
  
  const createRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` }, // Let browser set multipart content-type
      body: createForm
  });
  
  const createData = await createRes.json();
  return createData.id;
};

export const loadNotesFromDrive = async () => {
  if (CLIENT_ID === 'dummy-client-id') {
      const stored = localStorage.getItem('note-sync-mock');
      if (stored) return JSON.parse(stored);
      
      return [
        { id: '1', title: 'Welcome to Google Drive Syncing', content: 'This is a mocked note because you haven\'t supplied a Google Client ID yet. Changes are saved to LocalStorage safely.', updatedAt: new Date().toISOString() }
      ];
  }

  if (!accessToken) throw new Error("Not authenticated");

  const fileId = await getOrCreateFileId();
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
      headers: getDriveHeaders(),
  });
  
  if (!res.ok) throw new Error("Failed to load notes");
  
  const notes = await res.json();
  return notes;
};

export const saveNotesToDrive = async (notes) => {
    if (CLIENT_ID === 'dummy-client-id') {
        localStorage.setItem('note-sync-mock', JSON.stringify(notes));
        return;
    }

    if (!accessToken) throw new Error("Not authenticated");
    
    // We get fileId from cache or fetch it again
    const fileId = await getOrCreateFileId();
    
    const res = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`, {
        method: 'PATCH',
        headers: getDriveHeaders(),
        body: JSON.stringify(notes)
    });
    
    if (!res.ok) throw new Error("Failed to save notes");
};
