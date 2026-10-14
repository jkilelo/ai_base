/**
 * AI Hub - Modern Repository Platform JavaScript
 * Advanced interactions and cutting-edge features
 */

class AIHubPlatform {
    constructor() {
        this.currentTheme = this.getPreferredTheme();
        this.searchDebounceTimer = null;
        this.observedElements = new Set();
        this.init();
    }

    init() {
        this.setupThemeToggle();
        this.setupMobileMenu();
        this.setupSearch();
        this.setupInfiniteScroll();
        this.setupIntersectionObserver();
        this.setupKeyboardNavigation();
        this.setupSmoothScrolling();
        this.loadSampleApps();
        this.setupPerformanceMonitoring();
    }

    // Theme management
    getPreferredTheme() {
        const stored = localStorage.getItem('ai-hub-theme');
        if (stored) return stored;

        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    setTheme(theme) {
        this.currentTheme = theme;
        document.documentElement.classList.toggle('dark-theme', theme === 'dark');
        localStorage.setItem('ai-hub-theme', theme);

        // Update theme-color meta tag
        const themeColorMeta = document.querySelector('meta[name="theme-color"]');
        if (themeColorMeta) {
            themeColorMeta.content = theme === 'dark' ? '#1a1a2e' : '#667eea';
        }
    }

    setupThemeToggle() {
        this.setTheme(this.currentTheme);

        const themeToggle = document.querySelector('[aria-label="Toggle theme"]');
        if (!themeToggle) return;

        themeToggle.addEventListener('click', () => {
            const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
            this.setTheme(newTheme);

            // Add visual feedback
            themeToggle.style.transform = 'scale(0.9)';
            setTimeout(() => {
                themeToggle.style.transform = 'scale(1)';
            }, 150);
        });

        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem('ai-hub-theme')) {
                this.setTheme(e.matches ? 'dark' : 'light');
            }
        });
    }

    // Mobile menu
    setupMobileMenu() {
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        const navLinks = document.querySelector('.nav-links');

        if (!mobileMenuBtn || !navLinks) return;

        let isOpen = false;

        mobileMenuBtn.addEventListener('click', () => {
            isOpen = !isOpen;
            mobileMenuBtn.classList.toggle('active', isOpen);
            navLinks.classList.toggle('mobile-open', isOpen);

            // Prevent body scroll when menu is open
            document.body.style.overflow = isOpen ? 'hidden' : '';
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (isOpen && !mobileMenuBtn.contains(e.target) && !navLinks.contains(e.target)) {
                isOpen = false;
                mobileMenuBtn.classList.remove('active');
                navLinks.classList.remove('mobile-open');
                document.body.style.overflow = '';
            }
        });
    }

    // Advanced search functionality
    setupSearch() {
        const searchInput = document.querySelector('.search-input');
        const filterTags = document.querySelectorAll('.filter-tag');

        if (!searchInput) return;

        // Real-time search with debouncing
        searchInput.addEventListener('input', (e) => {
            clearTimeout(this.searchDebounceTimer);
            this.searchDebounceTimer = setTimeout(() => {
                this.performSearch(e.target.value);
            }, 300);
        });

        // Filter tag functionality
        filterTags.forEach(tag => {
            tag.addEventListener('click', (e) => {
                e.preventDefault();
                tag.classList.toggle('active');
                this.updateFilters();
            });
        });

        // Search shortcuts
        document.addEventListener('keydown', (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                searchInput.focus();
            }

            if (e.key === 'Escape' && document.activeElement === searchInput) {
                searchInput.blur();
            }
        });
    }

    performSearch(query) {
        const appCards = document.querySelectorAll('.app-card');
        const normalizedQuery = query.toLowerCase().trim();

        appCards.forEach(card => {
            const title = card.querySelector('.app-title')?.textContent.toLowerCase() || '';
            const description = card.querySelector('.app-description')?.textContent.toLowerCase() || '';
            const tags = Array.from(card.querySelectorAll('.app-tag'))
                .map(tag => tag.textContent.toLowerCase())
                .join(' ');

            const matches = title.includes(normalizedQuery) ||
                description.includes(normalizedQuery) ||
                tags.includes(normalizedQuery);

            card.style.display = matches || !normalizedQuery ? 'block' : 'none';

            // Add search highlight animation
            if (matches && normalizedQuery) {
                card.style.animation = 'none';
                card.offsetHeight; // Trigger reflow
                card.style.animation = 'searchHighlight 0.6s ease-out';
            }
        });

        // Update results count
        this.updateSearchResults(query);
    }

    updateFilters() {
        const activeFilters = Array.from(document.querySelectorAll('.filter-tag.active'))
            .map(tag => tag.textContent.toLowerCase());

        const appCards = document.querySelectorAll('.app-card');

        appCards.forEach(card => {
            if (activeFilters.length === 0) {
                card.style.display = 'block';
                return;
            }

            const cardTags = Array.from(card.querySelectorAll('.app-tag'))
                .map(tag => tag.textContent.toLowerCase());

            const matches = activeFilters.every(filter =>
                cardTags.some(tag => tag.includes(filter))
            );

            card.style.display = matches ? 'block' : 'none';
        });
    }

    updateSearchResults(query) {
        const visibleCards = document.querySelectorAll('.app-card[style*="block"], .app-card:not([style])');
        const resultsCount = visibleCards.length;

        // Create or update results indicator
        let resultsIndicator = document.querySelector('.search-results');
        if (!resultsIndicator) {
            resultsIndicator = document.createElement('div');
            resultsIndicator.className = 'search-results';
            resultsIndicator.style.cssText = `
                text-align: center;
                margin-top: var(--space-m);
                color: var(--text-secondary);
                font-size: var(--text-sm);
            `;
            document.querySelector('.search-container').appendChild(resultsIndicator);
        }

        if (query) {
            resultsIndicator.textContent = `${resultsCount} apps found for "${query}"`;
        } else {
            resultsIndicator.textContent = '';
        }
    }

    // Infinite scroll implementation
    setupInfiniteScroll() {
        const sentinel = document.createElement('div');
        sentinel.className = 'scroll-sentinel';
        sentinel.style.height = '1px';
        document.querySelector('.main-content').appendChild(sentinel);

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.loadMoreApps();
                }
            });
        }, {
            rootMargin: '100px'
        });

        observer.observe(sentinel);
    }

    loadMoreApps() {
        // Simulate loading more apps
        const appsGrid = document.querySelector('.apps-grid');
        if (!appsGrid) return;

        // Add loading indicator
        const loader = this.createLoader();
        appsGrid.appendChild(loader);

        // Simulate API call
        setTimeout(() => {
            loader.remove();
            const newApps = this.generateSampleApps(6);
            newApps.forEach(app => appsGrid.appendChild(app));
        }, 1000);
    }

    createLoader() {
        const loader = document.createElement('div');
        loader.className = 'loading-indicator';
        loader.style.cssText = `
            grid-column: 1 / -1;
            display: flex;
            justify-content: center;
            padding: var(--space-xl);
        `;

        loader.innerHTML = `
            <div class="spinner" style="
                width: 2rem;
                height: 2rem;
                border: 2px solid var(--border-primary);
                border-top: 2px solid var(--primary-500);
                border-radius: 50%;
                animation: spin 1s linear infinite;
            "></div>
        `;

        return loader;
    }

    // Intersection Observer for animations
    setupIntersectionObserver() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                    this.observedElements.delete(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '50px'
        });

        // Observe all app cards
        document.querySelectorAll('.app-card').forEach(card => {
            observer.observe(card);
            this.observedElements.add(card);
        });
    }

    // Keyboard navigation
    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            if (e.target.matches('input, textarea, select')) return;

            switch (e.key) {
                case 'ArrowDown':
                case 'j':
                    e.preventDefault();
                    this.navigateToNextCard();
                    break;
                case 'ArrowUp':
                case 'k':
                    e.preventDefault();
                    this.navigateToPreviousCard();
                    break;
                case 'Enter':
                    if (document.activeElement.classList.contains('app-card')) {
                        e.preventDefault();
                        this.openAppDetails(document.activeElement);
                    }
                    break;
            }
        });
    }

    navigateToNextCard() {
        const cards = Array.from(document.querySelectorAll('.app-card:not([style*="none"])'));
        const currentIndex = cards.indexOf(document.activeElement);
        const nextIndex = currentIndex < cards.length - 1 ? currentIndex + 1 : 0;

        cards[nextIndex]?.focus();
        cards[nextIndex]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    navigateToPreviousCard() {
        const cards = Array.from(document.querySelectorAll('.app-card:not([style*="none"])'));
        const currentIndex = cards.indexOf(document.activeElement);
        const prevIndex = currentIndex > 0 ? currentIndex - 1 : cards.length - 1;

        cards[prevIndex]?.focus();
        cards[prevIndex]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // Smooth scrolling for anchor links
    setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    // Load sample apps
    loadSampleApps() {
        const appsGrid = document.querySelector('.apps-grid');
        if (!appsGrid) return;

        const sampleApps = this.generateSampleApps(12);
        sampleApps.forEach(app => appsGrid.appendChild(app));
    }

    generateSampleApps(count) {
        const appTypes = [
            { name: 'GPT Assistant', icon: '🤖', category: 'NLP', rating: 4.8, deployments: 1234 },
            { name: 'Image Generator', icon: '🎨', category: 'Computer Vision', rating: 4.6, deployments: 856 },
            { name: 'Code Analyzer', icon: '⚡', category: 'Developer Tools', rating: 4.9, deployments: 2341 },
            { name: 'Data Processor', icon: '📊', category: 'Analytics', rating: 4.5, deployments: 567 },
            { name: 'Voice Synthesizer', icon: '🎤', category: 'Audio', rating: 4.7, deployments: 789 },
            { name: 'Sentiment Analyzer', icon: '😊', category: 'NLP', rating: 4.4, deployments: 432 },
            { name: 'Object Detector', icon: '👁️', category: 'Computer Vision', rating: 4.8, deployments: 1567 },
            { name: 'Text Summarizer', icon: '📝', category: 'NLP', rating: 4.6, deployments: 890 },
            { name: 'Recommendation Engine', icon: '🎯', category: 'ML', rating: 4.5, deployments: 1234 },
            { name: 'Fraud Detector', icon: '🛡️', category: 'Security', rating: 4.9, deployments: 345 }
        ];

        const apps = [];
        for (let i = 0; i < count; i++) {
            const app = appTypes[i % appTypes.length];
            const appCard = this.createAppCard(app, i);
            apps.push(appCard);
        }
        return apps;
    }

    createAppCard(app, index) {
        const card = document.createElement('article');
        card.className = 'app-card';
        card.tabIndex = 0;
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `${app.name} - ${app.category} app`);

        card.innerHTML = `
            <div class="app-icon">${app.icon}</div>
            <h3 class="app-title">${app.name}</h3>
            <p class="app-description">
                Advanced AI application for ${app.category.toLowerCase()} tasks. 
                Powered by cutting-edge machine learning algorithms.
            </p>
            <div class="app-tags">
                <span class="app-tag">${app.category}</span>
                <span class="app-tag">AI/ML</span>
                <span class="app-tag">Cloud Ready</span>
            </div>
            <div class="app-stats">
                <div class="app-deployments">
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"/>
                    </svg>
                    ${app.deployments.toLocaleString()}
                </div>
                <div class="app-rating">
                    <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                    </svg>
                    ${app.rating}
                </div>
            </div>
        `;

        // Add click handler
        card.addEventListener('click', () => this.openAppDetails(card));
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.openAppDetails(card);
            }
        });

        return card;
    }

    openAppDetails(card) {
        const appName = card.querySelector('.app-title').textContent;
        console.log(`Opening details for: ${appName}`);

        // Add visual feedback
        card.style.transform = 'scale(0.98)';
        setTimeout(() => {
            card.style.transform = '';
        }, 150);

        // Here you would typically open a modal or navigate to a detail page
        this.showNotification(`Loading ${appName}...`);
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            bottom: 2rem;
            right: 2rem;
            background: var(--glass-bg);
            backdrop-filter: var(--backdrop-blur);
            -webkit-backdrop-filter: var(--backdrop-blur);
            border: 1px solid var(--glass-border);
            border-radius: 0.5rem;
            padding: var(--space-s) var(--space-m);
            color: var(--text-primary);
            box-shadow: var(--glass-shadow);
            z-index: 10000;
            transform: translateY(100px);
            opacity: 0;
            transition: all 0.3s var(--ease-out-quart);
        `;

        document.body.appendChild(notification);

        // Animate in
        requestAnimationFrame(() => {
            notification.style.transform = 'translateY(0)';
            notification.style.opacity = '1';
        });

        // Remove after delay
        setTimeout(() => {
            notification.style.transform = 'translateY(100px)';
            notification.style.opacity = '0';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Performance monitoring
    setupPerformanceMonitoring() {
        // Monitor Core Web Vitals
        if ('web-vital' in window) {
            import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
                getCLS(console.log);
                getFID(console.log);
                getFCP(console.log);
                getLCP(console.log);
                getTTFB(console.log);
            });
        }

        // Monitor long tasks
        if ('PerformanceObserver' in window) {
            const observer = new PerformanceObserver((list) => {
                list.getEntries().forEach((entry) => {
                    if (entry.duration > 50) {
                        console.warn('Long task detected:', entry);
                    }
                });
            });
            observer.observe({ entryTypes: ['longtask'] });
        }
    }
}

// Additional CSS animations
const additionalStyles = `
    @keyframes spin {
        to { transform: rotate(360deg); }
    }
    
    @keyframes searchHighlight {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.02); }
    }
    
    .animate-in {
        animation: slideInUp 0.6s var(--ease-out-quart) forwards;
    }
    
    .mobile-open {
        display: flex !important;
        position: fixed;
        top: 100%;
        left: 0;
        right: 0;
        background: var(--bg-secondary);
        border-top: 1px solid var(--border-primary);
        flex-direction: column;
        padding: var(--space-l);
        z-index: 999;
        animation: slideDown 0.3s var(--ease-out-quart) forwards;
    }
    
    @keyframes slideDown {
        from { transform: translateY(-100%); }
        to { transform: translateY(0); }
    }
    
    .app-card:focus {
        outline: 2px solid var(--primary-500);
        outline-offset: 4px;
    }
`;

// Add additional styles to document
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Initialize the platform
document.addEventListener('DOMContentLoaded', () => {
    new AIHubPlatform();
});

// Service Worker registration for PWA capabilities
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Initialize the platform when DOM is loaded
window.AIHubPlatform = AIHubPlatform;
