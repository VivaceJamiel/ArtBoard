// Art Board Application - Optimized for Cloudflare Pages
class ArtBoard {
    constructor() {
        this.images = this.loadImages();
        this.currentImageId = null;
        this.init();
        this.setupPerformanceOptimizations();
    }

    init() {
        this.setupEventListeners();
        this.renderGallery();
        this.updateImageCount();
    }

    setupEventListeners() {
        // File input and upload area
        const fileInput = document.getElementById('fileInput');
        const uploadArea = document.getElementById('uploadArea');
        const addImageBtn = document.getElementById('addImageBtn');

        // Use passive listeners for better performance
        fileInput.addEventListener('change', (e) => this.handleFileSelect(e), { passive: false });
        uploadArea.addEventListener('click', () => fileInput.click(), { passive: true });
        uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e), { passive: false });
        uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e), { passive: true });
        uploadArea.addEventListener('drop', (e) => this.handleDrop(e), { passive: false });
        addImageBtn.addEventListener('click', () => fileInput.click(), { passive: true });

        // Controls
        const exportBtn = document.getElementById('exportBtn');
        const importBtn = document.getElementById('importBtn');
        const importInput = document.getElementById('importInput');
        const sortSelect = document.getElementById('sortSelect');
        const searchInput = document.getElementById('searchInput');

        exportBtn.addEventListener('click', () => this.exportData(), { passive: true });
        importBtn.addEventListener('click', () => importInput.click(), { passive: true });
        importInput.addEventListener('change', (e) => this.importData(e), { passive: false });
        sortSelect.addEventListener('change', () => this.renderGallery(), { passive: true });
        
        // Debounce search input for better performance
        let searchTimeout;
        searchInput.addEventListener('input', () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => this.renderGallery(), 300);
        }, { passive: true });

        // Modal controls
        this.setupModalListeners();
    }

    setupPerformanceOptimizations() {
        // Enable service worker for caching (if supported)
        if ('serviceWorker' in navigator) {
            this.registerServiceWorker();
        }
        
        // Optimize image loading with intersection observer
        this.setupLazyLoading();
        
        // Preload critical resources
        this.preloadCriticalResources();
    }

    registerServiceWorker() {
        // Basic service worker for caching static assets
        const swCode = `
            self.addEventListener('install', (event) => {
                self.skipWaiting();
            });
            
            self.addEventListener('fetch', (event) => {
                // Cache static assets
                if (event.request.url.includes('.css') || 
                    event.request.url.includes('.js') || 
                    event.request.url.includes('.html')) {
                    event.respondWith(
                        caches.match(event.request).then(response => {
                            return response || fetch(event.request);
                        })
                    );
                }
            });
        `;
        
        const blob = new Blob([swCode], { type: 'application/javascript' });
        const swUrl = URL.createObjectURL(blob);
        
        navigator.serviceWorker.register(swUrl)
            .then(() => console.log('Service Worker registered'))
            .catch(() => console.log('Service Worker registration failed'));
    }

    setupLazyLoading() {
        // Use Intersection Observer for lazy loading images
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.classList.add('loaded');
                        observer.unobserve(img);
                    }
                });
            });

            // Observe all gallery images
            document.addEventListener('DOMContentLoaded', () => {
                document.querySelectorAll('.gallery-item img').forEach(img => {
                    imageObserver.observe(img);
                });
            });
        }
    }

    preloadCriticalResources() {
        // Preload critical CSS and JS
        const preloadCSS = document.createElement('link');
        preloadCSS.rel = 'preload';
        preloadCSS.href = 'styles.css';
        preloadCSS.as = 'style';
        document.head.appendChild(preloadCSS);
    }

    setupModalListeners() {
        const imageModal = document.getElementById('imageModal');
        const editModal = document.getElementById('editModal');
        const closeModal = document.getElementById('closeModal');
        const closeEditModal = document.getElementById('closeEditModal');
        const deleteImageBtn = document.getElementById('deleteImageBtn');
        const editImageBtn = document.getElementById('editImageBtn');
        const editForm = document.getElementById('editForm');
        const cancelEditBtn = document.getElementById('cancelEditBtn');

        closeModal.addEventListener('click', () => this.closeModal('imageModal'));
        closeEditModal.addEventListener('click', () => this.closeModal('editModal'));
        deleteImageBtn.addEventListener('click', () => this.deleteImage());
        editImageBtn.addEventListener('click', () => this.openEditModal());
        editForm.addEventListener('submit', (e) => this.saveEdit(e));
        cancelEditBtn.addEventListener('click', () => this.closeModal('editModal'));

        // Close modals when clicking outside
        imageModal.addEventListener('click', (e) => {
            if (e.target === imageModal) this.closeModal('imageModal');
        });
        editModal.addEventListener('click', (e) => {
            if (e.target === editModal) this.closeModal('editModal');
        });
    }

    handleDragOver(e) {
        e.preventDefault();
        e.currentTarget.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
        this.processFiles(files);
    }

    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.processFiles(files);
        e.target.value = ''; // Reset input
    }

    processFiles(files) {
        if (files.length === 0) return;

        const imageFiles = files.filter(file => file.type.startsWith('image/'));
        if (imageFiles.length === 0) {
            alert('Please select valid image files.');
            return;
        }

        // Show loading state
        const uploadArea = document.getElementById('uploadArea');
        const originalContent = uploadArea.innerHTML;
        uploadArea.innerHTML = '<div class="loading"></div><p>Processing images...</p>';

        let processedCount = 0;
        const totalFiles = imageFiles.length;

        // Process files with compression for better performance
        imageFiles.forEach((file, index) => {
            this.processImageFile(file, index, () => {
                processedCount++;
                if (processedCount === totalFiles) {
                    this.saveImages();
                    this.renderGallery();
                    this.updateImageCount();
                    uploadArea.innerHTML = originalContent;
                }
            });
        });
    }

    processImageFile(file, index, callback) {
        // Compress image for better performance and storage
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        img.onload = () => {
            // Calculate optimal dimensions (max 1200px width/height)
            const maxSize = 1200;
            let { width, height } = img;
            
            if (width > maxSize || height > maxSize) {
                if (width > height) {
                    height = (height * maxSize) / width;
                    width = maxSize;
                } else {
                    width = (width * maxSize) / height;
                    height = maxSize;
                }
            }
            
            canvas.width = width;
            canvas.height = height;
            
            // Draw and compress
            ctx.drawImage(img, 0, 0, width, height);
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
            
            const imageData = {
                id: Date.now() + index,
                title: file.name.replace(/\.[^/.]+$/, ""),
                description: '',
                date: new Date().toISOString(),
                imageData: compressedDataUrl,
                fileName: file.name,
                fileSize: file.size,
                originalSize: file.size,
                compressedSize: compressedDataUrl.length
            };

            this.images.push(imageData);
            callback();
        };
        
        img.src = URL.createObjectURL(file);
    }

    renderGallery() {
        const gallery = document.getElementById('gallery');
        const emptyState = document.getElementById('emptyState');
        const searchInput = document.getElementById('searchInput');
        const sortSelect = document.getElementById('sortSelect');

        let filteredImages = this.images;

        // Filter by search term
        const searchTerm = searchInput.value.toLowerCase();
        if (searchTerm) {
            filteredImages = filteredImages.filter(img => 
                img.title.toLowerCase().includes(searchTerm) ||
                img.description.toLowerCase().includes(searchTerm)
            );
        }

        // Sort images
        const sortBy = sortSelect.value;
        filteredImages.sort((a, b) => {
            switch (sortBy) {
                case 'newest':
                    return new Date(b.date) - new Date(a.date);
                case 'oldest':
                    return new Date(a.date) - new Date(b.date);
                case 'title':
                    return a.title.localeCompare(b.title);
                default:
                    return 0;
            }
        });

        if (filteredImages.length === 0) {
            gallery.innerHTML = '<div class="empty-state" id="emptyState"><div class="empty-icon">🔍</div><h3>No images found</h3><p>Try adjusting your search or add some images!</p></div>';
            return;
        }

        const galleryHTML = filteredImages.map(img => `
            <div class="gallery-item fade-in" data-id="${img.id}">
                <img src="${img.imageData}" alt="${img.title}" loading="lazy">
                <div class="gallery-item-info">
                    <div class="gallery-item-title">${this.escapeHtml(img.title)}</div>
                    <div class="gallery-item-date">${this.formatDate(img.date)}</div>
                    ${img.description ? `<div class="gallery-item-description">${this.escapeHtml(img.description)}</div>` : ''}
                </div>
            </div>
        `).join('');

        gallery.innerHTML = galleryHTML;

        // Add click listeners to gallery items
        gallery.querySelectorAll('.gallery-item').forEach(item => {
            item.addEventListener('click', () => {
                const imageId = parseInt(item.dataset.id);
                this.openImageModal(imageId);
            });
        });
    }

    openImageModal(imageId) {
        const image = this.images.find(img => img.id === imageId);
        if (!image) return;

        this.currentImageId = imageId;
        const modal = document.getElementById('imageModal');
        const modalImage = document.getElementById('modalImage');
        const modalTitle = document.getElementById('modalTitle');
        const modalDate = document.getElementById('modalDate');
        const modalDescription = document.getElementById('modalDescription');

        modalImage.src = image.imageData;
        modalImage.alt = image.title;
        modalTitle.textContent = image.title;
        modalDate.textContent = this.formatDate(image.date);
        modalDescription.textContent = image.description || 'No description provided.';

        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    openEditModal() {
        const image = this.images.find(img => img.id === this.currentImageId);
        if (!image) return;

        this.closeModal('imageModal');
        
        const editModal = document.getElementById('editModal');
        const editTitle = document.getElementById('editTitle');
        const editDescription = document.getElementById('editDescription');

        editTitle.value = image.title;
        editDescription.value = image.description;

        editModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    saveEdit(e) {
        e.preventDefault();
        const image = this.images.find(img => img.id === this.currentImageId);
        if (!image) return;

        const editTitle = document.getElementById('editTitle');
        const editDescription = document.getElementById('editDescription');

        image.title = editTitle.value.trim() || 'Untitled';
        image.description = editDescription.value.trim();

        this.saveImages();
        this.renderGallery();
        this.closeModal('editModal');
    }

    deleteImage() {
        if (!this.currentImageId) return;

        if (confirm('Are you sure you want to delete this image? This action cannot be undone.')) {
            this.images = this.images.filter(img => img.id !== this.currentImageId);
            this.saveImages();
            this.renderGallery();
            this.updateImageCount();
            this.closeModal('imageModal');
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    updateImageCount() {
        const imageCount = document.getElementById('imageCount');
        const count = this.images.length;
        imageCount.textContent = `${count} image${count !== 1 ? 's' : ''}`;
    }

    exportData() {
        const dataStr = JSON.stringify(this.images, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `art-board-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    importData(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedData = JSON.parse(e.target.result);
                if (Array.isArray(importedData)) {
                    if (confirm(`This will import ${importedData.length} images. Continue?`)) {
                        this.images = [...this.images, ...importedData];
                        this.saveImages();
                        this.renderGallery();
                        this.updateImageCount();
                        alert('Images imported successfully!');
                    }
                } else {
                    alert('Invalid backup file format.');
                }
            } catch (error) {
                alert('Error reading backup file. Please make sure it\'s a valid JSON file.');
            }
        };
        reader.readAsText(file);
        e.target.value = ''; // Reset input
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    loadImages() {
        try {
            const stored = localStorage.getItem('artBoardImages');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading images from localStorage:', error);
            return [];
        }
    }

    saveImages() {
        try {
            localStorage.setItem('artBoardImages', JSON.stringify(this.images));
        } catch (error) {
            console.error('Error saving images to localStorage:', error);
            alert('Error saving images. Your browser may be out of storage space.');
        }
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ArtBoard();
});

// Handle page visibility change to save data
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Save data when page becomes hidden
        const artBoard = window.artBoard;
        if (artBoard) {
            artBoard.saveImages();
        }
    }
});

// Handle beforeunload to save data
window.addEventListener('beforeunload', () => {
    const artBoard = window.artBoard;
    if (artBoard) {
        artBoard.saveImages();
    }
});
