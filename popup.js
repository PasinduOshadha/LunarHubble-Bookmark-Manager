// Popup JavaScript - Main UI Logic

// State
let categories = [];
let bookmarks = [];
let activeCategory = 'all';
let currentScreenshot = null;
let currentPageInfo = null;

// DOM Elements
const elements = {
    searchInput: null,
    searchClear: null,
    categoriesList: null,
    mainContent: null,
    loadingState: null,
    emptyState: null,
    configWarning: null,
    searchResults: null,
    resultsGrid: null,
    bookmarksGrid: null,
    addCategoryBtn: null,
    savePageBtn: null,
    categoryModal: null,
    bookmarkModal: null,
    categoryName: null,
    colorPicker: null,
    bookmarkPreview: null,
    bookmarkTitle: null,
    bookmarkDescription: null,
    bookmarkCategory: null
};

// Initialize
document.addEventListener('DOMContentLoaded', init);

async function init() {
    // Cache DOM elements
    elements.searchInput = document.getElementById('searchInput');
    elements.searchClear = document.getElementById('searchClear');
    elements.categoriesList = document.getElementById('categoriesList');
    elements.mainContent = document.getElementById('mainContent');
    elements.loadingState = document.getElementById('loadingState');
    elements.emptyState = document.getElementById('emptyState');
    elements.configWarning = document.getElementById('configWarning');
    elements.searchResults = document.getElementById('searchResults');
    elements.resultsGrid = document.getElementById('resultsGrid');
    elements.bookmarksGrid = document.getElementById('bookmarksGrid');
    elements.addCategoryBtn = document.getElementById('addCategoryBtn');
    elements.savePageBtn = document.getElementById('savePageBtn');
    elements.categoryModal = document.getElementById('categoryModal');
    elements.bookmarkModal = document.getElementById('bookmarkModal');
    elements.categoryName = document.getElementById('categoryName');
    elements.colorPicker = document.getElementById('colorPicker');
    elements.bookmarkPreview = document.getElementById('bookmarkPreview');
    elements.bookmarkTitle = document.getElementById('bookmarkTitle');
    elements.bookmarkDescription = document.getElementById('bookmarkDescription');
    elements.bookmarkCategory = document.getElementById('bookmarkCategory');

    // Setup event listeners
    setupEventListeners();

    // Check configuration
    const configResult = await sendMessage({ action: 'isConfigured' });
    if (!configResult.configured) {
        showConfigWarning();
        return;
    }

    // Load initial data
    await loadData();
}

function setupEventListeners() {
    // Search
    elements.searchInput.addEventListener('input', debounce(handleSearch, 300));
    elements.searchClear.addEventListener('click', clearSearch);

    // Category Modal
    elements.addCategoryBtn.addEventListener('click', () => openModal(elements.categoryModal));
    document.getElementById('closeCategoryModal').addEventListener('click', () => closeModal(elements.categoryModal));
    document.getElementById('cancelCategory').addEventListener('click', () => closeModal(elements.categoryModal));
    document.getElementById('saveCategory').addEventListener('click', saveCategory);

    // Color picker
    elements.colorPicker.addEventListener('click', (e) => {
        if (e.target.classList.contains('color-option')) {
            elements.colorPicker.querySelectorAll('.color-option').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
        }
    });

    // Bookmark Modal
    elements.savePageBtn.addEventListener('click', openBookmarkModal);
    document.getElementById('closeBookmarkModal').addEventListener('click', () => closeModal(elements.bookmarkModal));
    document.getElementById('cancelBookmark').addEventListener('click', () => closeModal(elements.bookmarkModal));
    document.getElementById('saveBookmark').addEventListener('click', saveBookmark);

    // Close modals on overlay click
    [elements.categoryModal, elements.bookmarkModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal(modal);
        });
    });

    // Enter key to submit
    elements.categoryName.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') saveCategory();
    });
}

// Data Loading
async function loadData() {
    showLoading();

    try {
        const [categoriesData, bookmarksData] = await Promise.all([
            sendMessage({ action: 'getCategories' }),
            sendMessage({ action: 'getBookmarks' })
        ]);

        categories = categoriesData || [];
        bookmarks = bookmarksData || [];

        renderCategories();
        renderBookmarks();
    } catch (error) {
        console.error('Failed to load data:', error);
        showError('Failed to load data. Please check your connection.');
    }
}

// Rendering
function renderCategories() {
    // Keep the "All" chip
    const allChip = elements.categoriesList.querySelector('[data-id="all"]');
    elements.categoriesList.innerHTML = '';
    elements.categoriesList.appendChild(allChip);

    categories.forEach(category => {
        const chip = createCategoryChip(category);
        elements.categoriesList.appendChild(chip);
    });

    // Update bookmark modal dropdown
    updateCategoryDropdown();
}

function createCategoryChip(category) {
    const chip = document.createElement('button');
    chip.className = 'category-chip';
    chip.dataset.id = category.id;

    if (activeCategory === category.id) {
        chip.classList.add('active');
    }

    chip.innerHTML = `
    <span class="category-dot" style="background: ${category.color}"></span>
    ${escapeHtml(category.name)}
    <button class="category-delete" title="Delete category">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M18 6L6 18M6 6l12 12"></path>
      </svg>
    </button>
  `;

    chip.addEventListener('click', (e) => {
        if (e.target.closest('.category-delete')) {
            e.stopPropagation();
            deleteCategory(category.id);
        } else {
            selectCategory(category.id);
        }
    });

    return chip;
}

function updateCategoryDropdown() {
    elements.bookmarkCategory.innerHTML = '<option value="">Select a category...</option>';
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.name;
        elements.bookmarkCategory.appendChild(option);
    });
}

function selectCategory(categoryId) {
    activeCategory = categoryId;

    // Update UI
    elements.categoriesList.querySelectorAll('.category-chip').forEach(chip => {
        chip.classList.toggle('active', chip.dataset.id === categoryId);
    });

    renderBookmarks();
}

function renderBookmarks() {
    const filtered = activeCategory === 'all'
        ? bookmarks
        : bookmarks.filter(b => b.category_id === activeCategory);

    if (filtered.length === 0) {
        showEmpty();
        return;
    }

    hideAllStates();
    elements.bookmarksGrid.style.display = 'grid';
    elements.bookmarksGrid.innerHTML = '';

    filtered.forEach(bookmark => {
        const card = createBookmarkCard(bookmark);
        elements.bookmarksGrid.appendChild(card);
    });
}

function createBookmarkCard(bookmark) {
    const category = categories.find(c => c.id === bookmark.category_id);
    const card = document.createElement('div');
    card.className = 'bookmark-card';
    card.dataset.id = bookmark.id;

    const thumbnailContent = bookmark.screenshot
        ? `<img src="${bookmark.screenshot}" alt="${escapeHtml(bookmark.title)}">`
        : `<div class="bookmark-thumbnail-placeholder">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
          <circle cx="8.5" cy="8.5" r="1.5"></circle>
          <polyline points="21 15 16 10 5 21"></polyline>
        </svg>
      </div>`;

    const categoryBadge = category
        ? `<div class="bookmark-category-badge">
        <span class="dot" style="background: ${category.color}"></span>
        ${escapeHtml(category.name)}
      </div>`
        : '';

    card.innerHTML = `
    <div class="bookmark-thumbnail">
      ${thumbnailContent}
      ${categoryBadge}
      <div class="bookmark-actions">
        <button class="bookmark-delete" title="Delete bookmark">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    </div>
    <div class="bookmark-content">
      ${bookmark.favicon_url ? `<img class="bookmark-favicon" src="${bookmark.favicon_url}" alt="">` : ''}
      <h4 class="bookmark-title">${escapeHtml(bookmark.title || 'Untitled')}</h4>
      ${bookmark.description ? `<p class="bookmark-description">${escapeHtml(bookmark.description)}</p>` : ''}
    </div>
  `;

    // Open URL on card click
    card.addEventListener('click', (e) => {
        if (!e.target.closest('.bookmark-delete')) {
            chrome.tabs.create({ url: bookmark.url });
        }
    });

    // Delete button
    card.querySelector('.bookmark-delete').addEventListener('click', (e) => {
        e.stopPropagation();
        deleteBookmark(bookmark.id);
    });

    return card;
}

// Search
async function handleSearch() {
    const query = elements.searchInput.value.trim();

    if (!query) {
        clearSearch();
        return;
    }

    elements.searchClear.style.display = 'flex';

    try {
        const results = await sendMessage({ action: 'search', query });
        renderSearchResults(results);
    } catch (error) {
        console.error('Search failed:', error);
    }
}

function renderSearchResults(results) {
    if (!results || results.length === 0) {
        elements.searchResults.style.display = 'block';
        elements.resultsGrid.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 20px;">No results found</p>';
        elements.bookmarksGrid.style.display = 'none';
        return;
    }

    hideAllStates();
    elements.searchResults.style.display = 'block';
    elements.bookmarksGrid.style.display = 'none';
    elements.resultsGrid.innerHTML = '';

    results.forEach(result => {
        const item = document.createElement('div');
        item.className = 'result-item';

        const icon = result.type === 'category'
            ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
        </svg>`
            : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
        </svg>`;

        item.innerHTML = `
      <div class="result-icon" ${result.type === 'category' ? `style="background: ${result.color}"` : ''}>
        ${icon}
      </div>
      <div class="result-info">
        <div class="result-name">${escapeHtml(result.name || result.url)}</div>
        <div class="result-type">${result.type === 'category' ? 'Category' : 'Bookmark'}</div>
      </div>
    `;

        item.addEventListener('click', () => {
            if (result.type === 'category') {
                clearSearch();
                selectCategory(result.id);
            } else {
                chrome.tabs.create({ url: result.url });
            }
        });

        elements.resultsGrid.appendChild(item);
    });
}

function clearSearch() {
    elements.searchInput.value = '';
    elements.searchClear.style.display = 'none';
    elements.searchResults.style.display = 'none';
    renderBookmarks();
}

// Category CRUD
async function saveCategory() {
    const name = elements.categoryName.value.trim();
    const activeColor = elements.colorPicker.querySelector('.active');
    const color = activeColor ? activeColor.dataset.color : '#6366f1';

    if (!name) {
        elements.categoryName.focus();
        return;
    }

    try {
        const result = await sendMessage({ action: 'createCategory', name, color });
        if (result && result[0]) {
            categories.push(result[0]);
            renderCategories();
        }
        closeModal(elements.categoryModal);
        elements.categoryName.value = '';
    } catch (error) {
        console.error('Failed to create category:', error);
        showToast('Failed to create category', 'error');
    }
}

async function deleteCategory(id) {
    if (!confirm('Delete this category? Bookmarks in this category will also be deleted.')) {
        return;
    }

    try {
        await sendMessage({ action: 'deleteCategory', id });
        categories = categories.filter(c => c.id !== id);
        bookmarks = bookmarks.filter(b => b.category_id !== id);

        if (activeCategory === id) {
            activeCategory = 'all';
        }

        renderCategories();
        renderBookmarks();
    } catch (error) {
        console.error('Failed to delete category:', error);
        showToast('Failed to delete category', 'error');
    }
}

// Bookmark CRUD
async function openBookmarkModal() {
    openModal(elements.bookmarkModal);
    elements.bookmarkPreview.innerHTML = '<div class="preview-skeleton"></div>';
    elements.bookmarkTitle.value = '';
    elements.bookmarkDescription.value = '';
    elements.bookmarkCategory.value = '';
    currentScreenshot = null;
    currentPageInfo = null;

    try {
        // Get page info and screenshot in parallel
        const [pageInfo, screenshotResult] = await Promise.all([
            sendMessage({ action: 'getPageInfo' }),
            sendMessage({ action: 'captureTab' })
        ]);

        currentPageInfo = pageInfo;
        currentScreenshot = screenshotResult.screenshot;

        // Update modal
        elements.bookmarkTitle.value = pageInfo.title || '';
        elements.bookmarkDescription.value = pageInfo.description || '';

        if (currentScreenshot) {
            elements.bookmarkPreview.innerHTML = `<img src="${currentScreenshot}" alt="Page preview">`;
        } else {
            elements.bookmarkPreview.innerHTML = `
        <div class="preview-skeleton" style="background: var(--bg-tertiary); display: flex; align-items: center; justify-content: center;">
          <span style="color: var(--text-muted);">Screenshot not available</span>
        </div>
      `;
        }
    } catch (error) {
        console.error('Failed to get page info:', error);
    }
}

async function saveBookmark() {
    const title = elements.bookmarkTitle.value.trim();
    const description = elements.bookmarkDescription.value.trim();
    const categoryId = elements.bookmarkCategory.value;

    if (!categoryId) {
        alert('Please select a category');
        return;
    }

    const saveBtn = document.getElementById('saveBookmark');
    const btnText = saveBtn.querySelector('.btn-text');
    const btnLoading = saveBtn.querySelector('.btn-loading');

    saveBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoading.style.display = 'inline-flex';

    try {
        const bookmarkData = {
            url: currentPageInfo.url,
            title: title || currentPageInfo.title,
            description: description,
            screenshot: currentScreenshot,
            favicon_url: currentPageInfo.favicon,
            category_id: categoryId
        };

        const result = await sendMessage({ action: 'createBookmark', data: bookmarkData });

        if (result && result[0]) {
            bookmarks.unshift(result[0]);
            renderBookmarks();
            showToast('Bookmark saved!', 'success');
        }

        closeModal(elements.bookmarkModal);
    } catch (error) {
        console.error('Failed to save bookmark:', error);
        showToast('Failed to save bookmark', 'error');
    } finally {
        saveBtn.disabled = false;
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
    }
}

async function deleteBookmark(id) {
    try {
        await sendMessage({ action: 'deleteBookmark', id });
        bookmarks = bookmarks.filter(b => b.id !== id);
        renderBookmarks();
        showToast('Bookmark deleted', 'success');
    } catch (error) {
        console.error('Failed to delete bookmark:', error);
        showToast('Failed to delete bookmark', 'error');
    }
}

// UI State Management
function showLoading() {
    hideAllStates();
    elements.loadingState.style.display = 'flex';
}

function showEmpty() {
    hideAllStates();
    elements.emptyState.style.display = 'flex';
}

function showConfigWarning() {
    hideAllStates();
    elements.configWarning.style.display = 'flex';
}

function hideAllStates() {
    elements.loadingState.style.display = 'none';
    elements.emptyState.style.display = 'none';
    elements.configWarning.style.display = 'none';
    elements.searchResults.style.display = 'none';
    elements.bookmarksGrid.style.display = 'none';
}

function showError(message) {
    hideAllStates();
    elements.emptyState.querySelector('h3').textContent = 'Error';
    elements.emptyState.querySelector('p').textContent = message;
    elements.emptyState.style.display = 'flex';
}

// Modal Management
function openModal(modal) {
    modal.classList.add('active');
}

function closeModal(modal) {
    modal.classList.remove('active');
}

// Toast Notifications
function showToast(message, type = 'success') {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);

    // Remove after delay
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

// Utilities
function sendMessage(message) {
    return new Promise((resolve, reject) => {
        chrome.runtime.sendMessage(message, (response) => {
            if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message));
            } else if (response && response.error) {
                reject(new Error(response.error));
            } else {
                resolve(response);
            }
        });
    });
}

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

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
