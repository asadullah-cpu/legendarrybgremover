class BackgroundRemover {
    constructor() {
        // Updated API key
        this.apiKey = '5dVnzFh2L3eCAJ4vaGm93czi';
        this.initializeElements();
        this.addEventListeners();
        this.initializeTheme();
    }

    initializeElements() {
        this.dropZone = document.getElementById('dropZone');
        this.fileInput = document.getElementById('fileInput');
        this.uploadBtn = document.getElementById('uploadBtn');
        this.removeBtn = document.getElementById('removeBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.previewContainer = document.getElementById('previewContainer');
        this.originalImage = document.getElementById('originalImage');
        this.processedImage = document.getElementById('processedImage');
        this.loadingSpinner = document.getElementById('loadingSpinner');
        this.bgOption = document.getElementById('bgOption');
        this.colorPicker = document.getElementById('colorPicker');
        this.themeIcon = document.getElementById('themeIcon');
        this.originalSize = document.getElementById('originalSize');
        this.processedSize = document.getElementById('processedSize');
    }

    initializeTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateThemeIcon(savedTheme);
    }

    updateThemeIcon(theme) {
        this.themeIcon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        this.updateThemeIcon(newTheme);
    }

    addEventListeners() {
        this.dropZone.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.dropZone.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.dropZone.addEventListener('drop', (e) => this.handleDrop(e));
        this.uploadBtn.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        this.removeBtn.addEventListener('click', () => this.removeBackground());
        this.downloadBtn.addEventListener('click', () => this.downloadImage());
        this.resetBtn.addEventListener('click', () => this.resetApp());
        this.bgOption.addEventListener('change', () => this.handleBgOptionChange());
        this.themeIcon.parentElement.addEventListener('click', () => this.toggleTheme());
    }

    handleDragOver(e) {
        e.preventDefault();
        this.dropZone.classList.add('drag-over');
    }

    handleDragLeave(e) {
        e.preventDefault();
        this.dropZone.classList.remove('drag-over');
    }

    handleDrop(e) {
        e.preventDefault();
        this.dropZone.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            this.handleImage(file);
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            this.handleImage(file);
        }
    }

    handleBgOptionChange() {
        this.colorPicker.style.display = 
            this.bgOption.value === 'color' ? 'block' : 'none';
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    handleImage(file) {
        if (file.size > 25 * 1024 * 1024) {
            alert('File size must be less than 25MB');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.originalImage.src = e.target.result;
            this.previewContainer.style.display = 'block';
            this.dropZone.style.display = 'none';
            this.downloadBtn.style.display = 'none';
            this.processedImage.src = '';
            this.originalSize.textContent = this.formatFileSize(file.size);
        };
        reader.readAsDataURL(file);
        this.imageFile = file;
    }

    async removeBackground() {
        if (!this.imageFile) {
            alert('Please upload an image first');
            return;
        }

        this.loadingSpinner.style.display = 'block';
        this.removeBtn.disabled = true;

        try {
            const formData = new FormData();
            formData.append('image_file', this.imageFile);
            
            // Add background options
            if (this.bgOption.value === 'color') {
                formData.append('bg_color', this.colorPicker.value.substring(1));
            }

            const response = await fetch('https://api.remove.bg/v1.0/removebg', {
                method: 'POST',
                headers: {
                    'X-Api-Key': this.apiKey,
                },
                body: formData
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const errorMessage = errorData.errors?.[0]?.message || `HTTP error! status: ${response.status}`;
                throw new Error(errorMessage);
            }

            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            this.processedImage.src = url;
            this.downloadBtn.style.display = 'inline-block';
            this.processedSize.textContent = this.formatFileSize(blob.size);

        } catch (error) {
            console.error('Error:', error);
            alert(`Error processing image: ${error.message}\n\nPlease check:\n1. Your internet connection\n2. Image size (max 25MB)\n3. Image format (JPG/PNG)`);
        } finally {
            this.loadingSpinner.style.display = 'none';
            this.removeBtn.disabled = false;
        }
    }

    downloadImage() {
        if (this.processedImage.src) {
            const link = document.createElement('a');
            link.href = this.processedImage.src;
            link.download = `removed-bg-${Date.now()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }

    resetApp() {
        this.previewContainer.style.display = 'none';
        this.dropZone.style.display = 'block';
        this.downloadBtn.style.display = 'none';
        this.originalImage.src = '';
        this.processedImage.src = '';
        this.imageFile = null;
        this.fileInput.value = '';
        this.originalSize.textContent = '';
        this.processedSize.textContent = '';
    }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    new BackgroundRemover();
});
