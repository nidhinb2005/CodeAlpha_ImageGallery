/* ======================================================
   USER GALLERY MODULE
   Handles: sign up / login (client-side demo auth) and
   storing each user's uploaded images + details.

   IMPORTANT (read this before shipping to real users):
   This site is a static front-end with no server, so accounts
   and images are stored in the browser's localStorage on the
   visitor's own device only. Passwords are kept in plain text
   here purely for demo purposes - do NOT reuse this for a real
   login system. For production you'd swap the functions below
   (signUp / logIn / addUserImage) for real API calls to a
   backend that hashes passwords and stores images properly.

   Storage layout (all under localStorage):
   - "gx_users"        -> [{ name, email, password }, ...]
   - "gx_session"      -> "someone@example.com" | null
   - "gx_user_images"  -> [
        {
          id, ownerEmail, ownerName, title, category,
          location, description, image, thumbnail, createdAt
        }, ...
     ]
   ====================================================== */

'use strict';

const SESSION_KEY = 'gx_session';
const USER_IMAGES_KEY = 'gx_user_images';

// The backend server started with `npm start` inside /backend
const API_BASE = 'https://codealpha-imagegallery-122w.onrender.com/api';

/* ------------------------------------------------------
   1. LOW-LEVEL STORAGE HELPERS
   ------------------------------------------------------ */

function getAllUserImages() {
  try {
    return JSON.parse(localStorage.getItem(USER_IMAGES_KEY) || '[]');
  } catch (e) {
    return [];
  }
}

function saveAllUserImages(images) {
  localStorage.setItem(USER_IMAGES_KEY, JSON.stringify(images));
}

/* ------------------------------------------------------
   2. AUTH: SIGN UP / LOG IN / LOG OUT / SESSION
   ------------------------------------------------------ */

async function signUp({ name, email, password }) {
  try {
    const res = await fetch(`${API_BASE}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (data.ok) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(data.user));
    }
    return data;
  } catch (err) {
    return { ok: false, message: 'Could not reach the server. Is the backend running (npm start in /backend)?' };
  }
}

async function logIn(email, password) {
  try {
    const res = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.ok) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(data.user));
    }
    return data;
  } catch (err) {
    return { ok: false, message: 'Could not reach the server. Is the backend running (npm start in /backend)?' };
  }
}

function logOut() {
  localStorage.removeItem(SESSION_KEY);
}

function getCurrentUser() {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

/* ------------------------------------------------------
   3. PERSONAL GALLERY: ADD / READ USER IMAGES
   ------------------------------------------------------ */

function getUserImages(ownerEmail) {
  return getAllUserImages().filter(img => img.ownerEmail === ownerEmail);
}

/**
 * Reads the chosen file, builds the image record with all the
 * details from the upload form, and appends it to gx_user_images.
 * This is "the file" where every upload's details get added.
 */
function addUserImage({ title, location, description }, file) {
  return new Promise((resolve, reject) => {
    const user = getCurrentUser();
    if (!user) {
      reject(new Error('You need to be logged in to add images.'));
      return;
    }
    if (!file) {
      reject(new Error('Please choose an image file.'));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;

      const record = {
        id: 'u_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
        ownerEmail: user.email,
        ownerName: user.name,
        title: title.trim() || 'Untitled',
        category: 'My Gallery',
        location: (location || '').trim() || 'Personal upload',
        photographer: user.name,
        description: (description || '').trim() || 'Added to my personal gallery.',
        image: dataUrl,
        thumbnail: dataUrl,
        createdAt: new Date().toISOString(),
      };

      const all = getAllUserImages();
      all.push(record);
      saveAllUserImages(all);

      resolve(record);
    };
    reader.onerror = () => reject(new Error('Could not read that file.'));
    reader.readAsDataURL(file);
  });
}

function deleteUserImage(id) {
  const all = getAllUserImages().filter(img => img.id !== id);
  saveAllUserImages(all);
}

/* ------------------------------------------------------
   4. WIRING INTO THE EXISTING GALLERY (script.js)
   ------------------------------------------------------
   script.js defines `appState`, `imageDatabase`, `filterAndRender`
   and `renderGallery` as top-level bindings, so they're reachable
   here since this file loads after script.js.
   ------------------------------------------------------ */

/**
 * Rebuilds appState.images from the curated imageDatabase plus
 * the logged-in user's own uploads, then re-renders the grid.
 * Ids are reassigned sequentially because the existing lightbox
 * code indexes appState.images by (id - 1).
 */
function rebuildImagePool() {
  if (typeof appState === 'undefined' || typeof imageDatabase === 'undefined') return;

  const user = getCurrentUser();
  const personalImages = user ? getUserImages(user.email) : [];
  const combined = imageDatabase.concat(personalImages);

  appState.images = combined.map((img, i) => Object.assign({}, img, { id: i + 1 }));

  // If nobody's logged in, "My Gallery" has nothing to show - fall back to All.
  if (!user && appState.currentCategory === 'My Gallery') {
    appState.currentCategory = 'All';
    document.querySelectorAll('.category-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.category === 'All');
    });
  }

  if (typeof filterAndRender === 'function') {
    filterAndRender();
  } else if (typeof renderGallery === 'function') {
    appState.filteredImages = appState.images;
    renderGallery();
  }
}

/* ------------------------------------------------------
   5. UI WIRING
   ------------------------------------------------------ */

document.addEventListener('DOMContentLoaded', () => {
  const authTriggerBtn = document.getElementById('authTriggerBtn');
  const authTriggerText = document.getElementById('authTriggerText');
  const authTriggerIcon = document.getElementById('authTriggerIcon');
  const userMenu = document.getElementById('userMenu');
  const userMenuName = document.getElementById('userMenuName');
  const myGalleryMenuBtn = document.getElementById('myGalleryMenuBtn');
  const addImageMenuBtn = document.getElementById('addImageMenuBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const addImageBtn = document.getElementById('addImageBtn');
  const myGalleryCategoryBtn = document.querySelector('.category-btn[data-category="My Gallery"]');

  const authModal = document.getElementById('authModal');
  const authModalClose = document.getElementById('authModalClose');
  const authModalOverlay = document.getElementById('authModalOverlay');
  const authTabLogin = document.getElementById('authTabLogin');
  const authTabSignup = document.getElementById('authTabSignup');
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const loginStatus = document.getElementById('loginStatus');
  const signupStatus = document.getElementById('signupStatus');

  const uploadModal = document.getElementById('uploadModal');
  const uploadModalClose = document.getElementById('uploadModalClose');
  const uploadModalOverlay = document.getElementById('uploadModalOverlay');
  const uploadForm = document.getElementById('uploadForm');
  const uploadFile = document.getElementById('uploadFile');
  const uploadPreview = document.getElementById('uploadPreview');
  const uploadStatus = document.getElementById('uploadStatus');

  /* ---- reflect login state in the navbar ---- */
  function refreshAuthUI() {
    const user = getCurrentUser();

    if (user) {
      authTriggerIcon.textContent = '🙂';
      authTriggerText.textContent = user.name.split(' ')[0];
      userMenuName.textContent = user.name;
      addImageBtn.classList.remove('hidden');
    } else {
      authTriggerIcon.textContent = '👤';
      authTriggerText.textContent = 'Login';
      userMenu.classList.add('hidden');
      addImageBtn.classList.add('hidden');
    }
  }

  /* ---- auth modal open/close/tabs ---- */
  function openAuthModal(mode) {
    userMenu.classList.add('hidden');
    authModal.classList.remove('hidden');
    setAuthMode(mode || 'login');
  }

  function closeAuthModal() {
    authModal.classList.add('hidden');
    loginStatus.textContent = '';
    signupStatus.textContent = '';
    loginForm.reset();
    signupForm.reset();
  }

  function setAuthMode(mode) {
    const isLogin = mode === 'login';
    authTabLogin.classList.toggle('is-active', isLogin);
    authTabSignup.classList.toggle('is-active', !isLogin);
    loginForm.classList.toggle('hidden', !isLogin);
    signupForm.classList.toggle('hidden', isLogin);
  }

  authTriggerBtn.addEventListener('click', () => {
    const user = getCurrentUser();
    if (user) {
      userMenu.classList.toggle('hidden');
      authTriggerBtn.setAttribute('aria-expanded', !userMenu.classList.contains('hidden'));
    } else {
      openAuthModal('login');
    }
  });

  document.addEventListener('click', (e) => {
    if (!userMenu.contains(e.target) && !authTriggerBtn.contains(e.target)) {
      userMenu.classList.add('hidden');
    }
  });

  authModalClose.addEventListener('click', closeAuthModal);
  authModalOverlay.addEventListener('click', closeAuthModal);
  authTabLogin.addEventListener('click', () => setAuthMode('login'));
  authTabSignup.addEventListener('click', () => setAuthMode('signup'));

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    const result = await logIn(email, password);
    loginStatus.textContent = result.message;
    loginStatus.className = 'auth-status ' + (result.ok ? 'success' : 'error');

    if (result.ok) {
      refreshAuthUI();
      rebuildImagePool();
      setTimeout(closeAuthModal, 600);
    }
  });

  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;

    const result = await signUp({ name, email, password });
    signupStatus.textContent = result.message;
    signupStatus.className = 'auth-status ' + (result.ok ? 'success' : 'error');

    if (result.ok) {
      refreshAuthUI();
      rebuildImagePool();
      setTimeout(closeAuthModal, 600);
    }
  });

  /* ---- "My Gallery" tab: gate behind login ---- */
  if (myGalleryCategoryBtn) {
    myGalleryCategoryBtn.addEventListener('click', (e) => {
      if (!getCurrentUser()) {
        e.stopImmediatePropagation();
        e.preventDefault();
        openAuthModal('login');
      }
    }, true); // capture phase - runs before script.js's own handler
  }

  myGalleryMenuBtn.addEventListener('click', () => {
    userMenu.classList.add('hidden');
    if (myGalleryCategoryBtn) {
      myGalleryCategoryBtn.click();
    }
    document.getElementById('gallery').scrollIntoView({ behavior: 'smooth' });
  });

  /* ---- upload modal ---- */
  function openUploadModal() {
    userMenu.classList.add('hidden');
    if (!getCurrentUser()) {
      openAuthModal('login');
      return;
    }
    uploadModal.classList.remove('hidden');
  }

  function closeUploadModal() {
    uploadModal.classList.add('hidden');
    uploadForm.reset();
    uploadPreview.classList.add('hidden');
    uploadStatus.textContent = '';
  }

  addImageBtn.addEventListener('click', openUploadModal);
  addImageMenuBtn.addEventListener('click', openUploadModal);
  uploadModalClose.addEventListener('click', closeUploadModal);
  uploadModalOverlay.addEventListener('click', closeUploadModal);

  uploadFile.addEventListener('change', () => {
    const file = uploadFile.files[0];
    if (!file) {
      uploadPreview.classList.add('hidden');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      uploadPreview.src = reader.result;
      uploadPreview.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
  });

  uploadForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('uploadTitle').value;
    const location = document.getElementById('uploadLocation').value;
    const description = document.getElementById('uploadDescription').value;
    const file = uploadFile.files[0];

    uploadStatus.textContent = 'Adding image...';
    uploadStatus.className = 'auth-status';

    addUserImage({ title, location, description }, file)
      .then(() => {
        uploadStatus.textContent = 'Added to your gallery!';
        uploadStatus.className = 'auth-status success';
        rebuildImagePool();
        setTimeout(closeUploadModal, 700);
      })
      .catch((err) => {
        uploadStatus.textContent = err.message;
        uploadStatus.className = 'auth-status error';
      });
  });

  /* ---- log out ---- */
  logoutBtn.addEventListener('click', () => {
    logOut();
    userMenu.classList.add('hidden');
    refreshAuthUI();
    rebuildImagePool();
  });

  /* ---- close modals with Escape ---- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!authModal.classList.contains('hidden')) closeAuthModal();
      if (!uploadModal.classList.contains('hidden')) closeUploadModal();
    }
  });

  /* ---- initial state ---- */
  refreshAuthUI();
  rebuildImagePool();
});
