// API Base URL
const API_BASE = '/api';

// State
let currentPage = 'search';
let lastQueryUploaded = false; // Track if we have a cached query

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initSearchPage();
    initUploadPage();
    initIndexPage();
    initStatsPage();
    loadStats();
});

// Navigation
function initNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const page = btn.dataset.page;
            switchPage(page);
        });
    });
}

function switchPage(pageName) {
    // Update nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.page === pageName);
    });

    // Update pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(`${pageName}-page`).classList.add('active');

    currentPage = pageName;

    // Load data for specific pages
    if (pageName === 'stats') {
        loadStats();
    }
}

// Search Page
function initSearchPage() {
    const uploadZone = document.getElementById('search-upload-zone');
    const fileInput = document.getElementById('search-file-input');
    const thresholdSlider = document.getElementById('threshold-slider');
    const thresholdValue = document.getElementById('threshold-value');

    // Update threshold display and auto-search if we have a cached query
    thresholdSlider.addEventListener('input', (e) => {
        thresholdValue.textContent = e.target.value;
    });

    // Auto re-search when threshold changes (after user stops dragging)
    let thresholdTimeout;
    thresholdSlider.addEventListener('change', (e) => {
        if (lastQueryUploaded) {
            clearTimeout(thresholdTimeout);
            thresholdTimeout = setTimeout(() => {
                rescanWithNewThreshold();
            }, 300);
        }
    });

    // Manual rescan button
    const rescanBtn = document.getElementById('rescan-btn');
    rescanBtn.addEventListener('click', () => {
        if (lastQueryUploaded) {
            rescanWithNewThreshold();
        }
    });

    // Also re-search when max results changes
    const maxResultsSelect = document.getElementById('max-results');
    maxResultsSelect.addEventListener('change', () => {
        if (lastQueryUploaded) {
            rescanWithNewThreshold();
        }
    });

    // Click to upload
    uploadZone.addEventListener('click', () => {
        fileInput.click();
    });

    // File selected
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleSearchQuery(e.target.files[0]);
        }
    });

    // Drag and drop
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('drag-over');
    });

    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('drag-over');
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('drag-over');

        if (e.dataTransfer.files.length > 0) {
            handleSearchQuery(e.dataTransfer.files[0]);
        }
    });
}

async function handleSearchQuery(file) {
    const threshold = parseFloat(document.getElementById('threshold-slider').value);
    const maxResults = parseInt(document.getElementById('max-results').value);

    showLoading('Searching for similar faces...');

    try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch(`${API_BASE}/search?threshold=${threshold}&max_results=${maxResults}`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'Search failed');
        }

        // Mark that we have a cached query for re-searching
        lastQueryUploaded = true;

        // Show the rescan button
        document.getElementById('rescan-btn').style.display = 'inline-flex';

        displaySearchResults(data);
        showToast('Search completed successfully! Adjust threshold to refine results.', 'success');

    } catch (error) {
        console.error('Search error:', error);
        showToast(error.message, 'error');
        lastQueryUploaded = false;
    } finally {
        hideLoading();
    }
}

async function rescanWithNewThreshold() {
    const threshold = parseFloat(document.getElementById('threshold-slider').value);
    const maxResults = parseInt(document.getElementById('max-results').value);

    showLoading(`Re-searching with threshold ${threshold}...`);

    try {
        const response = await fetch(`${API_BASE}/search/rescan?threshold=${threshold}&max_results=${maxResults}`, {
            method: 'POST'
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'Re-scan failed');
        }

        displaySearchResults(data);
        showToast(`Updated results with threshold ${threshold}`, 'info');

    } catch (error) {
        console.error('Re-scan error:', error);
        showToast(error.message, 'error');
    } finally {
        hideLoading();
    }
}

function displaySearchResults(data) {
    const resultsContainer = document.getElementById('search-results');
    const resultsGrid = document.getElementById('results-grid');
    const resultsCount = document.getElementById('results-count');

    resultsContainer.style.display = 'block';
    resultsCount.textContent = `${data.matches_found} ${data.matches_found === 1 ? 'match' : 'matches'}`;

    if (data.matches_found === 0) {
        resultsGrid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="11" cy="11" r="8"></circle>
                    <path d="m21 21-4.35-4.35"></path>
                </svg>
                <h3>No matches found</h3>
                <p>Try adjusting the similarity threshold or indexing more images</p>
            </div>
        `;
        return;
    }

    resultsGrid.innerHTML = data.results.map(result => {
        const similarity = result.similarity;
        let scoreClass = 'similarity-low';
        if (similarity >= 0.8) scoreClass = 'similarity-high';
        else if (similarity >= 0.6) scoreClass = 'similarity-medium';

        return `
            <div class="result-card" onclick="openImage('${result.image_path}')">
                <img src="${API_BASE}/image/${result.filename}" alt="${result.filename}" class="result-image" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22250%22 height=%22200%22><rect fill=%22%23f3f4f6%22 width=%22250%22 height=%22200%22/><text x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%239ca3af%22>Image</text></svg>'">
                <div class="result-info">
                    <div class="result-filename" title="${result.filename}">${result.filename}</div>
                    <span class="similarity-score ${scoreClass}">${(similarity * 100).toFixed(1)}%</span>
                </div>
            </div>
        `;
    }).join('');
}

function openImage(imagePath) {
    // Open image in new tab or modal
    const filename = imagePath.split('/').pop();
    window.open(`${API_BASE}/image/${filename}`, '_blank');
}

// Upload Page
function initUploadPage() {
    const uploadZone = document.getElementById('upload-zone');
    const fileInput = document.getElementById('file-input');

    // Click to upload
    uploadZone.addEventListener('click', () => {
        fileInput.click();
    });

    // File selected
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileUpload(Array.from(e.target.files));
        }
    });

    // Drag and drop
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('drag-over');
    });

    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('drag-over');
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('drag-over');

        if (e.dataTransfer.files.length > 0) {
            handleFileUpload(Array.from(e.dataTransfer.files));
        }
    });
}

async function handleFileUpload(files) {
    const progressContainer = document.getElementById('upload-progress');
    const progressFill = document.getElementById('progress-fill');
    const uploadStatus = document.getElementById('upload-status');
    const resultsContainer = document.getElementById('upload-results');

    progressContainer.style.display = 'block';
    resultsContainer.style.display = 'none';

    const formData = new FormData();
    files.forEach(file => {
        formData.append('files', file);
    });

    uploadStatus.textContent = `Uploading ${files.length} file(s)...`;
    progressFill.style.width = '50%';

    try {
        const response = await fetch(`${API_BASE}/upload-batch`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        progressFill.style.width = '100%';

        setTimeout(() => {
            progressContainer.style.display = 'none';
            displayUploadResults(data);
        }, 500);

        showToast(`Uploaded ${data.successful} file(s) successfully`, 'success');

    } catch (error) {
        console.error('Upload error:', error);
        showToast('Upload failed: ' + error.message, 'error');
        progressContainer.style.display = 'none';
    }
}

function displayUploadResults(data) {
    const resultsContainer = document.getElementById('upload-results');

    resultsContainer.style.display = 'block';
    resultsContainer.innerHTML = `
        <h4>Upload Results</h4>
        <p>Successful: ${data.successful} / ${data.total}</p>
        ${data.failed > 0 ? `<p style="color: var(--danger-color);">Failed: ${data.failed}</p>` : ''}
        <p style="margin-top: 1rem; color: var(--text-secondary);">
            <strong>Next step:</strong> Go to the Index page to process these images and extract face embeddings.
        </p>
    `;
}

// Index Page
function initIndexPage() {
    const indexAllBtn = document.getElementById('index-all-btn');

    indexAllBtn.addEventListener('click', async () => {
        if (confirm('This will index all images in the collection. Continue?')) {
            await handleIndexAll();
        }
    });
}

async function handleIndexAll() {
    const progressContainer = document.getElementById('indexing-progress');
    const resultsContainer = document.getElementById('indexing-results');
    const statusText = document.getElementById('indexing-status');

    progressContainer.style.display = 'block';
    resultsContainer.style.display = 'none';

    showLoading('Indexing images... This may take a while.');

    try {
        const response = await fetch(`${API_BASE}/index/all`, {
            method: 'POST'
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'Indexing failed');
        }

        progressContainer.style.display = 'none';
        displayIndexingResults(data);
        showToast('Indexing completed successfully', 'success');

    } catch (error) {
        console.error('Indexing error:', error);
        showToast('Indexing failed: ' + error.message, 'error');
        progressContainer.style.display = 'none';
    } finally {
        hideLoading();
    }
}

function displayIndexingResults(data) {
    const resultsContainer = document.getElementById('indexing-results');

    resultsContainer.style.display = 'block';
    resultsContainer.innerHTML = `
        <div class="action-card">
            <h3>Indexing Complete</h3>
            <div style="text-align: left; margin-top: 1.5rem;">
                <p><strong>Total Images:</strong> ${data.total_images}</p>
                <p><strong>Processed:</strong> ${data.processed_images}</p>
                <p><strong>Failed:</strong> ${data.failed_images}</p>
                <p><strong>Total Faces Found:</strong> ${data.total_faces}</p>
                <p style="margin-top: 1rem; color: var(--text-secondary);">
                    You can now search for faces using the Search page!
                </p>
            </div>
        </div>
    `;
}

// Stats Page
function initStatsPage() {
    const refreshBtn = document.getElementById('refresh-stats-btn');
    const clearBtn = document.getElementById('clear-db-btn');

    refreshBtn.addEventListener('click', loadStats);

    clearBtn.addEventListener('click', async () => {
        if (confirm('This will delete all face embeddings from the database. Are you sure?')) {
            await handleClearDatabase();
        }
    });
}

async function loadStats() {
    try {
        const response = await fetch(`${API_BASE}/stats`);
        const data = await response.json();

        document.getElementById('stat-faces').textContent = data.total_faces || 0;
        document.getElementById('stat-images').textContent = data.unique_images || 0;
        document.getElementById('stat-status').textContent = data.total_faces > 0 ? 'Active' : 'Empty';

    } catch (error) {
        console.error('Error loading stats:', error);
        document.getElementById('stat-faces').textContent = 'Error';
        document.getElementById('stat-images').textContent = 'Error';
        document.getElementById('stat-status').textContent = 'Error';
    }
}

async function handleClearDatabase() {
    showLoading('Clearing database...');

    try {
        const response = await fetch(`${API_BASE}/clear`, {
            method: 'POST'
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'Failed to clear database');
        }

        showToast('Database cleared successfully', 'success');
        loadStats();

    } catch (error) {
        console.error('Clear database error:', error);
        showToast('Failed to clear database: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

// Utility Functions
function showLoading(message = 'Processing...') {
    const overlay = document.getElementById('loading-overlay');
    const text = document.getElementById('loading-text');
    text.textContent = message;
    overlay.style.display = 'flex';
}

function hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    overlay.style.display = 'none';
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-message">${message}</div>
    `;

    container.appendChild(toast);

    // Auto remove after 5 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}

// Service Worker for offline support (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment to enable service worker
        // navigator.serviceWorker.register('/sw.js');
    });
}

