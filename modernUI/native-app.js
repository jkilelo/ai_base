/**
 * NATIVE AI HUB APP
 * Advanced native app-like interactions for AI repository platform
 * Features: Touch gestures, haptic feedback, smooth animations, native patterns
 */

class NativeAIHub {
    constructor() {
        this.apps = [];
        this.categories = ['nlp', 'vision', 'audio', 'tools'];
        this.currentTab = 'home';
        this.searchQuery = '';
        this.isSearching = false;

        // Touch and gesture properties
        this.touchStartY = 0;
        this.touchEndY = 0;
        this.isScrolling = false;
        this.lastScrollTop = 0;

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.generateSampleData();
        this.renderApps();
        this.setupTouchGestures();
        this.setupNativeInteractions();
        this.setupKeyboardHandling();
        this.setupAccessibility();

        console.log('🚀 Native AI Hub initialized');
    }

    setupEventListeners() {
        // Search functionality
        const searchInput = document.querySelector('.search-input');
        if (searchInput) {
            searchInput.addEventListener('input', this.handleSearch.bind(this));
            searchInput.addEventListener('focus', this.handleSearchFocus.bind(this));
            searchInput.addEventListener('blur', this.handleSearchBlur.bind(this));
        }

        // Tab navigation
        const tabItems = document.querySelectorAll('.tab-item');
        tabItems.forEach((tab, index) => {
            tab.addEventListener('click', () => this.handleTabSwitch(index));
        });

        // Category filters
        const categoryCards = document.querySelectorAll('.category-card');
        categoryCards.forEach(card => {
            card.addEventListener('click', this.handleCategorySelect.bind(this));
        });

        // See all buttons
        const seeAllBtns = document.querySelectorAll('.see-all-btn');
        seeAllBtns.forEach(btn => {
            btn.addEventListener('click', this.handleSeeAll.bind(this));
        });

        // Scroll handling for nav bar
        const mainContent = document.querySelector('.main-content');
        if (mainContent) {
            mainContent.addEventListener('scroll', this.handleScroll.bind(this), { passive: true });
        }

        // Prevent default behaviors for native feel
        document.addEventListener('touchstart', this.preventDefaultTouch.bind(this), { passive: false });
        document.addEventListener('touchmove', this.preventDefaultTouch.bind(this), { passive: false });
    }

    setupTouchGestures() {
        const mainContent = document.querySelector('.main-content');
        if (!mainContent) return;

        // Pull to refresh simulation
        mainContent.addEventListener('touchstart', (e) => {
            this.touchStartY = e.touches[0].clientY;
        }, { passive: true });

        mainContent.addEventListener('touchmove', (e) => {
            if (mainContent.scrollTop === 0 && e.touches[0].clientY > this.touchStartY + 50) {
                this.showPullToRefresh();
            }
        }, { passive: true });

        mainContent.addEventListener('touchend', (e) => {
            this.touchEndY = e.changedTouches[0].clientY;
            this.hidePullToRefresh();

            // Detect swipe gestures
            const swipeDistance = this.touchEndY - this.touchStartY;
            if (Math.abs(swipeDistance) > 100) {
                if (swipeDistance > 0) {
                    this.handleSwipeDown();
                } else {
                    this.handleSwipeUp();
                }
            }
        }, { passive: true });
    }

    setupNativeInteractions() {
        // Add haptic feedback for touch interactions
        const interactiveElements = document.querySelectorAll('.tab-item, .category-card, .app-card, .nav-btn');

        interactiveElements.forEach(element => {
            element.addEventListener('touchstart', () => {
                this.triggerHapticFeedback('light');
                element.style.transform = 'scale(0.95)';
                element.style.transition = 'transform 0.1s ease';
            }, { passive: true });

            element.addEventListener('touchend', () => {
                setTimeout(() => {
                    element.style.transform = '';
                    element.style.transition = 'transform 0.2s ease';
                }, 100);
            }, { passive: true });
        });

        // Long press gestures
        let longPressTimer;
        document.addEventListener('touchstart', (e) => {
            if (e.target.closest('.app-card')) {
                longPressTimer = setTimeout(() => {
                    this.handleLongPress(e.target.closest('.app-card'));
                }, 500);
            }
        });

        document.addEventListener('touchend', () => {
            clearTimeout(longPressTimer);
        });

        document.addEventListener('touchmove', () => {
            clearTimeout(longPressTimer);
        });
    }

    setupKeyboardHandling() {
        document.addEventListener('keydown', (e) => {
            switch (e.key) {
                case 'Escape':
                    this.handleEscape();
                    break;
                case 'Enter':
                    if (e.target.matches('.search-input')) {
                        this.handleSearchSubmit();
                    }
                    break;
                case 'Tab':
                    // Ensure proper tab navigation
                    this.ensureFocusVisible(e);
                    break;
            }
        });
    }

    setupAccessibility() {
        // Add proper ARIA labels and roles
        const tabItems = document.querySelectorAll('.tab-item');
        tabItems.forEach((tab, index) => {
            tab.setAttribute('role', 'button');
            tab.setAttribute('tabindex', '0');
            tab.setAttribute('aria-label', `Tab ${index + 1}: ${tab.querySelector('.tab-label').textContent}`);
        });

        // Add keyboard support for interactive elements
        const interactiveElements = document.querySelectorAll('.category-card, .app-card');
        interactiveElements.forEach(element => {
            element.setAttribute('tabindex', '0');
            element.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    element.click();
                }
            });
        });
    }

    generateSampleData() {
        const sampleApps = [
            {
                id: 1,
                title: 'Neural Network Visualizer',
                description: 'Interactive visualization of neural network architectures and training processes',
                category: 'tools',
                rating: 4.8,
                downloads: '12.5K',
                icon: '🧠',
                featured: true
            },
            {
                id: 2,
                title: 'Text Sentiment Analyzer',
                description: 'Advanced NLP model for real-time sentiment analysis and emotion detection',
                category: 'nlp',
                rating: 4.6,
                downloads: '8.2K',
                icon: '📊',
                featured: true
            },
            {
                id: 3,
                title: 'Image Style Transfer',
                description: 'Transform images using artistic styles with state-of-the-art deep learning',
                category: 'vision',
                rating: 4.9,
                downloads: '15.3K',
                icon: '🎨',
                featured: false
            },
            {
                id: 4,
                title: 'Speech Recognition API',
                description: 'High-accuracy speech-to-text conversion with multiple language support',
                category: 'audio',
                rating: 4.7,
                downloads: '6.8K',
                icon: '🎤',
                featured: false
            },
            {
                id: 5,
                title: 'Object Detection Studio',
                description: 'Real-time object detection and classification using YOLO and R-CNN models',
                category: 'vision',
                rating: 4.8,
                downloads: '11.2K',
                icon: '👁️',
                featured: true
            },
            {
                id: 6,
                title: 'Language Translator Pro',
                description: 'Multi-language translation with context awareness and cultural adaptation',
                category: 'nlp',
                rating: 4.5,
                downloads: '9.7K',
                icon: '🌍',
                featured: false
            }
        ];

        this.apps = sampleApps;
    }

    renderApps() {
        this.renderFeaturedApps();
        this.renderRecentApps();
        this.updateCategoryCounts();
    }

    renderFeaturedApps() {
        const featuredApps = this.apps.filter(app => app.featured);
        const container = document.querySelector('.apps-list');

        if (!container) return;

        container.innerHTML = featuredApps.map(app => `
            <div class="app-card app-card-horizontal" data-app-id="${app.id}">
                <div class="app-icon-container">
                    ${app.icon}
                </div>
                <div class="app-info">
                    <h3 class="app-title">${app.title}</h3>
                    <p class="app-description">${app.description}</p>
                    <div class="app-meta">
                        <div class="app-rating">
                            <span>⭐</span>
                            <span>${app.rating}</span>
                        </div>
                        <div class="app-downloads">
                            <span>⬇️</span>
                            <span>${app.downloads}</span>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        // Add click handlers
        container.querySelectorAll('.app-card').forEach(card => {
            card.addEventListener('click', () => this.handleAppSelect(card.dataset.appId));
        });
    }

    renderRecentApps() {
        const recentApps = this.apps.slice().reverse().slice(0, 4);
        const container = document.querySelector('.apps-grid');

        if (!container) return;

        container.innerHTML = recentApps.map(app => `
            <div class="app-card" data-app-id="${app.id}">
                <div class="app-icon-container">
                    ${app.icon}
                </div>
                <div class="app-info">
                    <h3 class="app-title">${app.title}</h3>
                    <p class="app-description">${app.description}</p>
                    <div class="app-meta">
                        <div class="app-rating">
                            <span>⭐</span>
                            <span>${app.rating}</span>
                        </div>
                        <div class="app-downloads">
                            <span>⬇️</span>
                            <span>${app.downloads}</span>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        // Add click handlers
        container.querySelectorAll('.app-card').forEach(card => {
            card.addEventListener('click', () => this.handleAppSelect(card.dataset.appId));
        });
    }

    updateCategoryCounts() {
        const categoryCards = document.querySelectorAll('.category-card');
        categoryCards.forEach(card => {
            const category = card.dataset.category;
            const count = this.apps.filter(app => app.category === category).length;
            const countElement = card.querySelector('.category-count');
            if (countElement) {
                countElement.textContent = count;
            }
        });
    }

    handleSearch(e) {
        const query = e.target.value.toLowerCase().trim();
        this.searchQuery = query;

        if (query.length > 0) {
            this.isSearching = true;
            this.showSearchResults(query);
        } else {
            this.isSearching = false;
            this.renderApps();
        }
    }

    showSearchResults(query) {
        const filteredApps = this.apps.filter(app =>
            app.title.toLowerCase().includes(query) ||
            app.description.toLowerCase().includes(query) ||
            app.category.toLowerCase().includes(query)
        );

        // Update featured apps list with search results
        const container = document.querySelector('.apps-list');
        if (!container) return;

        if (filteredApps.length === 0) {
            container.innerHTML = `
                <div class="search-empty">
                    <div style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                        <div style="font-size: 3rem; margin-bottom: 1rem;">🔍</div>
                        <h3>No apps found</h3>
                        <p>Try searching with different keywords</p>
                    </div>
                </div>
            `;
            return;
        }

        container.innerHTML = filteredApps.map(app => `
            <div class="app-card app-card-horizontal" data-app-id="${app.id}">
                <div class="app-icon-container">
                    ${app.icon}
                </div>
                <div class="app-info">
                    <h3 class="app-title">${this.highlightSearchTerm(app.title, query)}</h3>
                    <p class="app-description">${this.highlightSearchTerm(app.description, query)}</p>
                    <div class="app-meta">
                        <div class="app-rating">
                            <span>⭐</span>
                            <span>${app.rating}</span>
                        </div>
                        <div class="app-downloads">
                            <span>⬇️</span>
                            <span>${app.downloads}</span>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        // Add click handlers
        container.querySelectorAll('.app-card').forEach(card => {
            card.addEventListener('click', () => this.handleAppSelect(card.dataset.appId));
        });
    }

    highlightSearchTerm(text, query) {
        if (!query) return text;
        const regex = new RegExp(`(${query})`, 'gi');
        return text.replace(regex, '<mark style="background: var(--primary-100); color: var(--primary-800); padding: 0 2px; border-radius: 2px;">$1</mark>');
    }

    handleSearchFocus() {
        const searchBar = document.querySelector('.search-bar');
        if (searchBar) {
            searchBar.style.transform = 'scale(1.02)';
        }
    }

    handleSearchBlur() {
        const searchBar = document.querySelector('.search-bar');
        if (searchBar) {
            searchBar.style.transform = '';
        }
    }

    handleSearchSubmit() {
        this.triggerHapticFeedback('medium');
        // Could trigger a more detailed search or navigate to search results page
    }

    handleTabSwitch(tabIndex) {
        const tabs = ['home', 'explore', 'library', 'profile'];
        const newTab = tabs[tabIndex];

        if (newTab === this.currentTab) return;

        this.triggerHapticFeedback('light');
        this.currentTab = newTab;

        // Update active tab
        const tabItems = document.querySelectorAll('.tab-item');
        tabItems.forEach((tab, index) => {
            tab.classList.toggle('active', index === tabIndex);
        });

        // Simulate page transition
        this.animatePageTransition(newTab);
    }

    animatePageTransition(newTab) {
        const mainContent = document.querySelector('.main-content');
        if (!mainContent) return;

        mainContent.style.opacity = '0.7';
        mainContent.style.transform = 'translateY(10px)';

        setTimeout(() => {
            mainContent.style.opacity = '';
            mainContent.style.transform = '';

            // Update content based on tab
            this.updateContentForTab(newTab);
        }, 150);
    }

    updateContentForTab(tab) {
        // This would typically load different content for each tab
        console.log(`Navigated to ${tab} tab`);

        // For demo purposes, just show a toast
        this.showToast(`Switched to ${tab.charAt(0).toUpperCase() + tab.slice(1)} tab`);
    }

    handleCategorySelect(e) {
        const category = e.currentTarget.dataset.category;
        this.triggerHapticFeedback('medium');

        // Filter apps by category
        const filteredApps = this.apps.filter(app => app.category === category);

        // Show category apps
        this.showCategoryApps(category, filteredApps);
    }

    showCategoryApps(category, apps) {
        const categoryName = {
            'nlp': 'Natural Language Processing',
            'vision': 'Computer Vision',
            'audio': 'Audio Processing',
            'tools': 'Development Tools'
        }[category] || category;

        this.showToast(`Showing ${categoryName} apps (${apps.length} found)`);

        // Could navigate to a dedicated category page
        console.log(`Category: ${category}`, apps);
    }

    handleAppSelect(appId) {
        const app = this.apps.find(a => a.id == appId);
        if (!app) return;

        this.triggerHapticFeedback('medium');

        // Simulate app selection with animation
        const appCard = document.querySelector(`[data-app-id="${appId}"]`);
        if (appCard) {
            appCard.style.transform = 'scale(0.98)';
            appCard.style.opacity = '0.8';

            setTimeout(() => {
                appCard.style.transform = '';
                appCard.style.opacity = '';
                this.openAppDetails(app);
            }, 200);
        }
    }

    openAppDetails(app) {
        // This would typically navigate to an app detail page
        this.showToast(`Opening ${app.title}...`);
        console.log('Opening app:', app);
    }

    handleSeeAll(e) {
        const section = e.target.closest('.apps-section, .categories-section');
        const sectionTitle = section?.querySelector('.section-title')?.textContent || 'All Items';

        this.triggerHapticFeedback('light');
        this.showToast(`Viewing all ${sectionTitle.toLowerCase()}`);
    }

    handleLongPress(appCard) {
        this.triggerHapticFeedback('heavy');

        // Show context menu or quick actions
        this.showQuickActions(appCard);
    }

    showQuickActions(appCard) {
        const appId = appCard.dataset.appId;
        const app = this.apps.find(a => a.id == appId);

        if (!app) return;

        // Create temporary overlay for quick actions
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
            backdrop-filter: blur(10px);
        `;

        const actionsMenu = document.createElement('div');
        actionsMenu.style.cssText = `
            background: var(--surface-primary);
            border-radius: var(--radius-2xl);
            padding: var(--space-lg);
            margin: var(--space-lg);
            min-width: 250px;
            box-shadow: var(--shadow-xl);
            transform: scale(0.9);
            opacity: 0;
            transition: all 0.3s ease;
        `;

        actionsMenu.innerHTML = `
            <h3 style="margin-bottom: var(--space-lg); font-size: var(--text-lg); font-weight: 600;">${app.title}</h3>
            <div style="display: flex; flex-direction: column; gap: var(--space-sm);">
                <button style="padding: var(--space-md); border: none; background: var(--background-secondary); border-radius: var(--radius-md); text-align: left; cursor: pointer;">📥 Download</button>
                <button style="padding: var(--space-md); border: none; background: var(--background-secondary); border-radius: var(--radius-md); text-align: left; cursor: pointer;">⭐ Add to Favorites</button>
                <button style="padding: var(--space-md); border: none; background: var(--background-secondary); border-radius: var(--radius-md); text-align: left; cursor: pointer;">📤 Share</button>
                <button style="padding: var(--space-md); border: none; background: var(--background-secondary); border-radius: var(--radius-md); text-align: left; cursor: pointer;">ℹ️ More Info</button>
            </div>
        `;

        overlay.appendChild(actionsMenu);
        document.body.appendChild(overlay);

        // Animate in
        requestAnimationFrame(() => {
            actionsMenu.style.transform = 'scale(1)';
            actionsMenu.style.opacity = '1';
        });

        // Close on click outside
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                this.closeQuickActions(overlay);
            }
        });

        // Add button click handlers
        actionsMenu.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('click', () => {
                this.triggerHapticFeedback('light');
                this.showToast(btn.textContent.trim());
                this.closeQuickActions(overlay);
            });
        });
    }

    closeQuickActions(overlay) {
        const actionsMenu = overlay.querySelector('div');
        actionsMenu.style.transform = 'scale(0.9)';
        actionsMenu.style.opacity = '0';

        setTimeout(() => {
            overlay.remove();
        }, 300);
    }

    handleScroll() {
        const mainContent = document.querySelector('.main-content');
        const navBar = document.querySelector('.nav-bar');

        if (!mainContent || !navBar) return;

        const scrollTop = mainContent.scrollTop;
        const scrollDirection = scrollTop > this.lastScrollTop ? 'down' : 'up';

        // Auto-hide navigation on scroll down
        if (scrollDirection === 'down' && scrollTop > 100) {
            navBar.style.transform = 'translateY(-100%)';
        } else if (scrollDirection === 'up' || scrollTop < 50) {
            navBar.style.transform = '';
        }

        this.lastScrollTop = scrollTop;
    }

    showPullToRefresh() {
        // Add visual feedback for pull to refresh
        const heroCard = document.querySelector('.hero-card');
        if (heroCard) {
            heroCard.style.transform = 'scale(0.98)';
            heroCard.style.opacity = '0.8';
        }
    }

    hidePullToRefresh() {
        const heroCard = document.querySelector('.hero-card');
        if (heroCard) {
            heroCard.style.transform = '';
            heroCard.style.opacity = '';
        }

        // Simulate refresh
        this.triggerHapticFeedback('medium');
        this.showToast('Refreshed');
    }

    handleSwipeDown() {
        // Could show notifications or additional content
        console.log('Swipe down detected');
    }

    handleSwipeUp() {
        // Could navigate to search or hide current content
        console.log('Swipe up detected');
    }

    preventDefaultTouch(e) {
        // Allow scrolling but prevent other default behaviors for native feel
        if (e.target.closest('.main-content')) {
            return; // Allow scrolling in main content
        }

        // Prevent default for other areas to avoid web-like behaviors
        if (e.type === 'touchstart' && e.touches.length > 1) {
            e.preventDefault(); // Prevent pinch zoom
        }
    }

    handleEscape() {
        // Close any open overlays or return to previous state
        const overlay = document.querySelector('[style*="z-index: 10000"]');
        if (overlay) {
            overlay.remove();
        }
    }

    ensureFocusVisible(e) {
        // Add focus-visible class for keyboard navigation
        if (e.key === 'Tab') {
            e.target.classList.add('focus-visible');
        }
    }

    triggerHapticFeedback(intensity = 'light') {
        // Trigger haptic feedback on supported devices
        if ('vibrate' in navigator) {
            const patterns = {
                light: [10],
                medium: [20],
                heavy: [30, 10, 30]
            };
            navigator.vibrate(patterns[intensity] || patterns.light);
        }
    }

    showToast(message, duration = 2000) {
        // Remove existing toasts
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.style.cssText = `
            position: fixed;
            bottom: calc(var(--safe-area-bottom) + var(--tab-height) + var(--space-lg));
            left: 50%;
            transform: translateX(-50%) translateY(100px);
            background: var(--surface-elevated);
            color: var(--text-primary);
            padding: var(--space-md) var(--space-lg);
            border-radius: var(--radius-full);
            font-size: var(--text-sm);
            font-weight: 500;
            box-shadow: var(--shadow-lg);
            z-index: 9999;
            opacity: 0;
            transition: all 0.3s ease;
            max-width: calc(100% - 2rem);
            text-align: center;
            backdrop-filter: blur(10px);
            border: 1px solid var(--border-light);
        `;

        toast.textContent = message;
        document.body.appendChild(toast);

        // Animate in
        requestAnimationFrame(() => {
            toast.style.transform = 'translateX(-50%) translateY(0)';
            toast.style.opacity = '1';
        });

        // Auto remove
        setTimeout(() => {
            toast.style.transform = 'translateX(-50%) translateY(100px)';
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }
}

// Initialize the native app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.nativeAIHub = new NativeAIHub();
});

// Make class globally available
window.NativeAIHub = NativeAIHub;
