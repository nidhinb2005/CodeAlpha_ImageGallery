/* ======================================================
   VISION GALLERY - PROFESSIONAL JAVASCRIPT
   Modern, Responsive, Feature-Rich Gallery
   ====================================================== */

'use strict';

/* ======================================================
   1. APP STATE & CONFIGURATION
   ====================================================== */

/**
 * Global application state object
 * Manages all gallery data, user preferences, and UI state
 */
const appState = {
  // Gallery data
  images: [],
  filteredImages: [],
  
  // User preferences
  currentCategory: 'All',
  searchTerm: '',
  darkMode: localStorage.getItem('vg-darkmode') === 'true',
  favorites: new Set(JSON.parse(localStorage.getItem('vg-favorites') || '[]')),
  
  // Lightbox
  lightboxIndex: 0,
  
  // UI state
  isSearchOpen: false,
  isMobileMenuOpen: false,
  isLoading: true,
};

/**
 * Sample gallery images data
 * In production, this would come from an API
 */
const imageDatabase = [
  {
    id: 1,
    title: 'Mountain Landscape',
    category: 'Nature',
    location: 'Swiss Alps',
    photographer: 'John Doe',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=400&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=300&fit=crop',
    description: 'Majestic mountain peaks covered in snow and surrounded by clouds.'
  },
  {
    id: 2,
    title: 'Wildlife Photography',
    category: 'Wildlife',
    location: 'Serengeti, Tanzania',
    photographer: 'Jane Smith',
    image: 'https://www.vayaadventures.com/wp-content/uploads/elephants-at-dawn-tanzania.jpg',
    thumbnail: 'https://www.vayaadventures.com/wp-content/uploads/elephants-at-dawn-tanzania.jpg',
    description: 'Stunning wildlife in their natural habitat.'
  },
  {
    id: 3,
    title: 'Urban Architecture',
    category: 'Architecture',
    location: 'New York City',
    photographer: 'Mike Johnson',
    image: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=500&h=400&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=300&h=300&fit=crop',
    description: 'Modern architectural designs in urban settings.'
  },
  {
    id: 4,
    title: 'Beach Sunset',
    category: 'Travel',
    location: 'Bali, Indonesia',
    photographer: 'Sarah Williams',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&h=400&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300&h=300&fit=crop',
    description: 'Beautiful sunset over tropical waters.'
  },
  {
    id: 5,
    title: 'Food Photography',
    category: 'Food',
    location: 'Paris, France',
    photographer: 'Emma Davis',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=400&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&h=300&fit=crop',
    description: 'Delicious culinary creations in fine dining.'
  },
  {
    id: 6,
    title: 'Tech Innovation',
    category: 'Technology',
    location: 'Silicon Valley',
    photographer: 'Alex Chen',
    image: 'https://images.unsplash.com/photo-1531492746076-161ca9bcad58?w=500&h=400&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1531492746076-161ca9bcad58?w=300&h=300&fit=crop',
    description: 'Latest technology and innovation in the digital age.'
  },
  {
    id: 7,
    title: 'Forest Nature',
    category: 'Nature',
    location: 'Black Forest, Germany',
    photographer: 'Lisa Mueller',
    image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=500&h=400&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300&h=300&fit=crop',
    description: 'Dense forest with sunlight filtering through trees.'
  },
  {
    id: 8,
    title: 'Safari Adventure',
    category: 'Wildlife',
    location: 'Kruger National Park',
    photographer: 'David Brown',
    image: 'https://i.pinimg.com/736x/52/39/bb/5239bbb5aaf58fa8a7f5b6dba8aef29f.jpg',
    thumbnail: 'https://i.pinimg.com/736x/52/39/bb/5239bbb5aaf58fa8a7f5b6dba8aef29f.jpg',
    description: 'Thrilling wildlife encounters during safari.'
  },
  {
    id: 9,
    title: 'Modern Bridge',
    category: 'Architecture',
    location: 'San Francisco',
    photographer: 'Maria Garcia',
    image: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=500&h=400&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=300&h=300&fit=crop',
    description: 'Iconic bridge spanning the bay with modern design.'
  },
  {
    id: 10,
    title: 'Mountain Village',
    category: 'Travel',
    location: 'Himalayas',
    photographer: 'Raj Patel',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=400&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=300&fit=crop',
    description: 'Traditional village nestled in mountain valleys.'
  },
  {
    id: 11,
    title: 'Gourmet Meal',
    category: 'Food',
    location: 'Tokyo, Japan',
    photographer: 'Yuki Tanaka',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&h=400&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&h=300&fit=crop',
    description: 'Artistic presentation of gourmet food.'
  },
  {
    id: 12,
    title: 'Smart Devices',
    category: 'Technology',
    location: 'Tech Lab',
    photographer: 'Tom Wilson',
    image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=500&h=400&fit=crop',
    thumbnail: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=300&h=300&fit=crop',
    description: 'Cutting-edge smart devices and gadgets.'
  }
];

/* ======================================================
   2. INITIALIZATION
   ====================================================== */

/**
 * Initialize the gallery on page load
 * Sets up all event listeners and renders the gallery
 */
document.addEventListener('DOMContentLoaded', () => {
  initializeGallery();
  setupEventListeners();
  syncThemeState();
  hideLoadingSpinner();
});

/**
 * Setup gallery data and render initial state
 */
function initializeGallery() {
  appState.images = imageDatabase;
  appState.filteredImages = imageDatabase;
  renderGallery();
}

/**
 * Hide loading spinner after a delay
 */
function hideLoadingSpinner() {
  setTimeout(() => {
    const spinner = document.getElementById('loadingSpinner');
    if (spinner) {
      spinner.classList.add('hidden');
    }
  }, 1000);
}

/* ======================================================
   3. EVENT LISTENERS SETUP
   ====================================================== */

/**
 * Setup all event listeners for the application
 * Organized by feature: navigation, search, categories, etc.
 */
function setupEventListeners() {
  // Navigation & Menu
  setupNavigationEvents();
  
  // Search
  setupSearchEvents();
  
  // Categories
  setupCategoryFilters();
  
  // Gallery Cards
  setupGalleryEvents();
  
  // Lightbox
  setupLightboxEvents();
  
  // Dark Mode
  setupDarkModeToggle();
  
  // Utilities
  setupBackToTopButton();
  setupScrollEffects();
}

/**
 * Setup navigation and menu toggle events
 */
function setupNavigationEvents() {
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
      menuToggle.setAttribute('aria-expanded', !mobileMenu.classList.contains('hidden'));
    });
  }
  
  // Close menu when clicking a link
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
      if (menuToggle) {
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  });
}

/**
 * Setup search functionality
 */
function setupSearchEvents() {
  const searchToggle = document.querySelector('.search-toggle');
  const searchModal = document.getElementById('searchModal');
  const searchClose = document.querySelector('.search-close');
  const searchInput = document.getElementById('searchInput');
  const quickSearchInput = document.getElementById('quickSearchInput');
  const searchBtn = document.querySelector('.search-btn');
  
  // Toggle search modal
  if (searchToggle) {
    searchToggle.addEventListener('click', () => {
      searchModal.classList.toggle('hidden');
      if (!searchModal.classList.contains('hidden')) {
        searchInput.focus();
      }
    });
  }
  
  // Close search modal
  if (searchClose) {
    searchClose.addEventListener('click', () => {
      searchModal.classList.add('hidden');
    });
  }
  
  // Close modal when clicking outside
  if (searchModal) {
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) {
        searchModal.classList.add('hidden');
      }
    });
  }
  
  // Search input events
  if (searchInput) {
    searchInput.addEventListener('input', performSearch);
  }
  
  if (quickSearchInput) {
    quickSearchInput.addEventListener('input', () => {
      appState.searchTerm = quickSearchInput.value.toLowerCase();
      filterAndRender();
    });
    
    quickSearchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        filterAndRender();
      }
    });
  }
  
  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      appState.searchTerm = quickSearchInput.value.toLowerCase();
      filterAndRender();
    });
  }
}

/**
 * Perform search and display results
 */
function performSearch(e) {
  const term = e.target.value.toLowerCase();
  const results = appState.images.filter(img => 
    img.title.toLowerCase().includes(term) ||
    img.category.toLowerCase().includes(term) ||
    img.location.toLowerCase().includes(term)
  );
  
  const resultsContainer = document.getElementById('searchResults');
  resultsContainer.innerHTML = '';
  
  if (results.length === 0) {
    resultsContainer.innerHTML = '<p style="padding: 1rem; color: var(--color-text-secondary);">No results found</p>';
    return;
  }
  
  results.forEach(img => {
    const resultItem = document.createElement('div');
    resultItem.className = 'search-result-item';
    resultItem.innerHTML = `
      <strong>${img.title}</strong>
      <div style="font-size: 0.875rem; color: var(--color-text-secondary);">
        ${img.category} • ${img.location}
      </div>
    `;
    resultItem.addEventListener('click', () => {
      openLightbox(img.id - 1);
      document.getElementById('searchModal').classList.add('hidden');
    });
    resultsContainer.appendChild(resultItem);
  });
}

/**
 * Setup category filter buttons
 */
function setupCategoryFilters() {
  const categoryBtns = document.querySelectorAll('.category-btn');
  
  categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active state
      categoryBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Update state and render
      appState.currentCategory = btn.dataset.category;
      appState.searchTerm = '';
      const quickSearchInput = document.getElementById('quickSearchInput');
      if (quickSearchInput) {
        quickSearchInput.value = '';
      }
      filterAndRender();
    });
  });
}

/**
 * Setup gallery card click events
 */
function setupGalleryEvents() {
  document.addEventListener('click', (e) => {
    const card = e.target.closest('.gallery-card');
    if (card) {
      const imageId = parseInt(card.dataset.imageId);
      openLightbox(imageId - 1);
    }
    
    const likeBtn = e.target.closest('.gallery-like-btn');
    if (likeBtn) {
      e.stopPropagation();
      toggleLike(likeBtn);
    }
  });
}

/**
 * Setup lightbox events
 */
function setupLightboxEvents() {
  const lightbox = document.getElementById('lightbox');
  const closeBtn = document.querySelector('.lightbox-close');
  const overlay = document.getElementById('lightboxOverlay');
  const prevBtn = document.querySelector('.lightbox-prev');
  const nextBtn = document.querySelector('.lightbox-next');
  const downloadBtn = document.getElementById('lightboxDownload');
  const faveBtn = document.getElementById('lightboxFave');
  
  // Close lightbox
  if (closeBtn) {
    closeBtn.addEventListener('click', closeLightbox);
  }
  
  if (overlay) {
    overlay.addEventListener('click', closeLightbox);
  }
  
  // Navigation
  if (prevBtn) {
    prevBtn.addEventListener('click', previousImage);
  }
  
  if (nextBtn) {
    nextBtn.addEventListener('click', nextImage);
  }
  
  // Actions
  if (downloadBtn) {
    downloadBtn.addEventListener('click', downloadImage);
  }
  
  if (faveBtn) {
    faveBtn.addEventListener('click', toggleFavorite);
  }
  
  // Keyboard navigation
  document.addEventListener('keydown', handleLightboxKeyboard);
}

/**
 * Handle keyboard navigation in lightbox
 */
function handleLightboxKeyboard(e) {
  const lightbox = document.getElementById('lightbox');
  if (lightbox.classList.contains('hidden')) return;
  
  switch(e.key) {
    case 'ArrowLeft':
      previousImage();
      break;
    case 'ArrowRight':
      nextImage();
      break;
    case 'Escape':
      closeLightbox();
      break;
  }
}

/**
 * Setup dark mode toggle
 */
function setupDarkModeToggle() {
  const themeToggle = document.querySelector('.dark-mode-toggle');
  
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      appState.darkMode = !appState.darkMode;
      syncThemeState();
      localStorage.setItem('vg-darkmode', appState.darkMode);
    });
  }
}

/**
 * Sync dark mode state with DOM
 */
function syncThemeState() {
  if (appState.darkMode) {
    document.body.classList.add('dark-mode');
  } else {
    document.body.classList.remove('dark-mode');
  }
}

/**
 * Setup back to top button
 */
function setupBackToTopButton() {
  const backToTop = document.getElementById('backToTop');
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      backToTop.classList.remove('hidden');
    } else {
      backToTop.classList.add('hidden');
    }
  });
  
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/**
 * Setup scroll effects and animations
 */
function setupScrollEffects() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, observerOptions);
  
  document.querySelectorAll('.gallery-card').forEach(card => {
    observer.observe(card);
  });
}

/* ======================================================
   4. FILTERING & RENDERING
   ====================================================== */

/**
 * Filter images based on category and search term
 */
function filterAndRender() {
  appState.filteredImages = appState.images.filter(img => {
    const categoryMatch = appState.currentCategory === 'All' || img.category === appState.currentCategory;
    const searchMatch = appState.searchTerm === '' || 
      img.title.toLowerCase().includes(appState.searchTerm) ||
      img.category.toLowerCase().includes(appState.searchTerm) ||
      img.location.toLowerCase().includes(appState.searchTerm);
    
    return categoryMatch && searchMatch;
  });
  
  renderGallery();
}

/**
 * Render gallery cards
 */
function renderGallery() {
  const galleryGrid = document.getElementById('galleryGrid');
  const noResults = document.getElementById('noResults');
  
  if (!galleryGrid) return;
  
  if (appState.filteredImages.length === 0) {
    galleryGrid.innerHTML = '';
    noResults.classList.remove('hidden');
    return;
  }
  
  noResults.classList.add('hidden');
  galleryGrid.innerHTML = appState.filteredImages.map(img => `
    <div class="gallery-card" data-image-id="${img.id}">
      <div class="gallery-image-wrapper">
        <img 
          class="gallery-image" 
          src="${img.thumbnail}" 
          alt="${img.title}"
          loading="lazy"
        />
        <div class="gallery-overlay">
          <div class="gallery-play-icon">🔍</div>
        </div>
      </div>
      
      <div class="gallery-info">
        <span class="gallery-category">${img.category}</span>
        <h3 class="gallery-title">${img.title}</h3>
        
        <div class="gallery-meta">
          <span>📍 ${img.location}</span>
          <span>📷 ${img.photographer}</span>
        </div>
        
        <div class="gallery-actions">
          <button class="btn-card gallery-like-btn" title="Add to favorites">
            ${appState.favorites.has(img.id) ? '❤️' : '🤍'} Like
          </button>
          <button class="btn-card gallery-download-btn" title="Download image">
            📥 Download
          </button>
        </div>
      </div>
    </div>
  `).join('');
  
  // Setup download buttons
  document.querySelectorAll('.gallery-download-btn').forEach((btn, idx) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      downloadImageFromCard(appState.filteredImages[idx]);
    });
  });
}

/* ======================================================
   5. LIGHTBOX FUNCTIONALITY
   ====================================================== */

/**
 * Open lightbox for a specific image
 */
function openLightbox(index) {
  appState.lightboxIndex = index;
  const lightbox = document.getElementById('lightbox');
  const image = appState.images[index];
  
  if (!lightbox || !image) return;
  
  // Update lightbox content
  document.getElementById('lightboxImage').src = image.image;
  document.getElementById('lightboxImage').alt = image.title;
  document.getElementById('lightboxTitle').textContent = image.title;
  document.querySelector('.lightbox-category').textContent = image.category;
  document.querySelector('.lightbox-location').textContent = `📍 ${image.location}`;
  document.querySelector('.lightbox-photographer').textContent = `📷 ${image.photographer}`;
  document.getElementById('imageCounter').textContent = index + 1;
  document.getElementById('totalImages').textContent = appState.images.length;
  
  // Update favorite button
  const faveBtn = document.getElementById('lightboxFave');
  if (faveBtn) {
    faveBtn.textContent = appState.favorites.has(image.id) ? '❤️' : '🤍';
  }
  
  // Show lightbox
  lightbox.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

/**
 * Close lightbox
 */
function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  lightbox.classList.add('hidden');
  document.body.style.overflow = 'auto';
}

/**
 * Go to previous image in lightbox
 */
function previousImage() {
  let index = appState.lightboxIndex - 1;
  if (index < 0) {
    index = appState.images.length - 1;
  }
  openLightbox(index);
}

/**
 * Go to next image in lightbox
 */
function nextImage() {
  let index = appState.lightboxIndex + 1;
  if (index >= appState.images.length) {
    index = 0;
  }
  openLightbox(index);
}

/**
 * Toggle favorite for current image
 */
function toggleFavorite() {
  const image = appState.images[appState.lightboxIndex];
  toggleImageFavorite(image.id);
}

/**
 * Toggle favorite for an image by ID
 */
function toggleImageFavorite(imageId) {
  if (appState.favorites.has(imageId)) {
    appState.favorites.delete(imageId);
  } else {
    appState.favorites.add(imageId);
  }
  
  // Save to localStorage
  localStorage.setItem('vg-favorites', JSON.stringify([...appState.favorites]));
  
  // Update UI
  renderGallery();
  updateLightboxFavoriteButton();
}

/**
 * Update favorite button in lightbox
 */
function updateLightboxFavoriteButton() {
  const faveBtn = document.getElementById('lightboxFave');
  const image = appState.images[appState.lightboxIndex];
  
  if (faveBtn) {
    faveBtn.textContent = appState.favorites.has(image.id) ? '❤️' : '🤍';
  }
}

/**
 * Toggle like button in gallery
 */
function toggleLike(btn) {
  btn.classList.toggle('liked');
}

/**
 * Download image from lightbox
 */
function downloadImage() {
  const image = appState.images[appState.lightboxIndex];
  downloadImageFromCard(image);
}

/**
 * Download an image file
 */
function downloadImageFromCard(image) {
  const link = document.createElement('a');
  link.href = image.image;
  link.download = `${image.title.replace(/\s+/g, '-')}.jpg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Show notification
  showNotification(`Downloading: ${image.title}`);
}

/**
 * Show temporary notification
 */
function showNotification(message) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    bottom: 2rem;
    left: 50%;
    transform: translateX(-50%);
    background: var(--color-accent);
    color: white;
    padding: 1rem 2rem;
    border-radius: 0.5rem;
    z-index: 10000;
    animation: slideUp 0.3s ease-out;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.remove();
  }, 3000);
}

/* ======================================================
   6. FILTER BY CATEGORY FUNCTION
   ====================================================== */

/**
 * Filter gallery by category (called from footer links)
 */
function filterByCategory(category) {
  appState.currentCategory = category;
  appState.searchTerm = '';
  
  // Update category buttons
  document.querySelectorAll('.category-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.category === category);
  });
  
  filterAndRender();
}

/* ======================================================
   7. UTILITY & HELPER FUNCTIONS
   ====================================================== */

/**
 * Format date string
 */
function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Debounce function for performance optimization
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function for performance optimization
 */
function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/* ======================================================
   8. LAZY LOADING IMAGES
   ====================================================== */

/**
 * Setup lazy loading for images
 */
function setupLazyLoading() {
  const imageElements = document.querySelectorAll('img[loading="lazy"]');
  
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src || img.src;
          img.classList.remove('lazy');
          observer.unobserve(img);
        }
      });
    });
    
    imageElements.forEach(img => imageObserver.observe(img));
  } else {
    // Fallback for older browsers
    imageElements.forEach(img => {
      img.src = img.dataset.src || img.src;
    });
  }
}

/* ======================================================
   9. ACCESSIBILITY ENHANCEMENTS
   ====================================================== */

/**
 * Setup keyboard accessibility
 */
function setupKeyboardAccessibility() {
  document.addEventListener('keydown', (e) => {
    // Skip nav links with Tab
    if (e.key === 'Tab') {
      return;
    }
    
    // Press '/' to focus search
    if (e.key === '/') {
      e.preventDefault();
      document.getElementById('quickSearchInput').focus();
    }
  });
}

/* ======================================================
   10. PERFORMANCE MONITORING
   ====================================================== */

/**
 * Log performance metrics
 */
function logPerformanceMetrics() {
  if (window.performance && window.performance.timing) {
    const timing = window.performance.timing;
    const navigationStart = timing.navigationStart;
    const paintEnd = timing.loadEventEnd;
    const totalTime = paintEnd - navigationStart;
    
    console.log(`Gallery loaded in ${totalTime}ms`);
    console.log(`DOM ready: ${timing.domContentLoadedEventEnd - navigationStart}ms`);
    console.log(`Resources loaded: ${timing.loadEventEnd - navigationStart}ms`);
  }
}

/* ======================================================
   11. EXPORT & UTILITY FUNCTIONS
   ====================================================== */

/**
 * Get all images for export
 */
function getGalleryData() {
  return {
    totalImages: appState.images.length,
    filteredImages: appState.filteredImages.length,
    categories: [...new Set(appState.images.map(img => img.category))],
    favorites: [...appState.favorites]
  };
}

/**
 * Clear all user data
 */
function clearUserData() {
  if (confirm('Are you sure you want to clear all preferences and favorites?')) {
    localStorage.removeItem('vg-darkmode');
    localStorage.removeItem('vg-favorites');
    appState.favorites.clear();
    appState.darkMode = false;
    syncThemeState();
    renderGallery();
  }
}

/* ======================================================
   12. ANIMATION STYLES (Injected)
   ====================================================== */

/**
 * Inject animation styles if not already present
 */
function injectAnimationStyles() {
  if (!document.getElementById('animation-styles')) {
    const style = document.createElement('style');
    style.id = 'animation-styles';
    style.textContent = `
      @keyframes slideUp {
        from {
          transform: translateY(10px);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }
      
      .gallery-card {
        animation: slideUp 0.5s ease-out backwards;
      }
      
      .gallery-card:nth-child(1) { animation-delay: 0.1s; }
      .gallery-card:nth-child(2) { animation-delay: 0.2s; }
      .gallery-card:nth-child(3) { animation-delay: 0.3s; }
      .gallery-card:nth-child(4) { animation-delay: 0.4s; }
      .gallery-card:nth-child(n+5) { animation-delay: 0.5s; }
    `;
    document.head.appendChild(style);
  }
}

/* ======================================================
   13. FINAL INITIALIZATION
   ====================================================== */

// Initialize all systems when DOM is ready
window.addEventListener('load', () => {
  setupLazyLoading();
  setupKeyboardAccessibility();
  injectAnimationStyles();
  logPerformanceMetrics();
});

// Responsive behavior
window.addEventListener('resize', debounce(() => {
  // Handle responsive adjustments
}, 250));
