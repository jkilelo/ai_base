/**
 * NATIVE AI HUB SERVICE WORKER
 * Advanced PWA capabilities with offline support and native app behaviors
 */

const CACHE_NAME = 'ai-hub-native-v1.0.0';
const RUNTIME_CACHE = 'ai-hub-runtime-v1.0.0';

// Core files to cache for offline functionality
const CORE_FILES = [
    '/',
    '/index.html',
    '/native-styles.css',
    '/native-app.js',
    '/manifest.json'
];

// Network-first resources
const NETWORK_FIRST = [
    '/api/',
    '/search',
    '/apps'
];

// Cache-first resources
const CACHE_FIRST = [
    '/assets/',
    '/icons/',
    '/images/',
    '.woff2',
    '.woff',
    '.ttf'
];

/**
 * Service Worker Installation
 * Pre-cache essential files for native app experience
 */
self.addEventListener('install', (event) => {
    console.log('🔧 Service Worker: Installing...');

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('📦 Service Worker: Caching core files');
                return cache.addAll(CORE_FILES);
            })
            .then(() => {
                console.log('✅ Service Worker: Installation complete');
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('❌ Service Worker: Installation failed', error);
            })
    );
});

/**
 * Service Worker Activation
 * Clean up old caches and claim clients
 */
self.addEventListener('activate', (event) => {
    console.log('🚀 Service Worker: Activating...');

    event.waitUntil(
        Promise.all([
            // Clean up old caches
            caches.keys().then((cacheNames) => {
                return Promise.all(
                    cacheNames
                        .filter((cacheName) => {
                            return cacheName.startsWith('ai-hub-') &&
                                cacheName !== CACHE_NAME &&
                                cacheName !== RUNTIME_CACHE;
                        })
                        .map((cacheName) => {
                            console.log('🗑️ Service Worker: Deleting old cache', cacheName);
                            return caches.delete(cacheName);
                        })
                );
            }),
            // Claim all clients
            self.clients.claim()
        ]).then(() => {
            console.log('✅ Service Worker: Activation complete');
        })
    );
});

/**
 * Fetch Event Handler
 * Implement smart caching strategies for native app performance
 */
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip non-HTTP requests
    if (!url.protocol.startsWith('http')) {
        return;
    }

    // Skip if not same origin (unless it's a font or image)
    if (url.origin !== location.origin && !isCacheableResource(url)) {
        return;
    }

    // Determine caching strategy
    if (isNetworkFirst(url)) {
        event.respondWith(networkFirstStrategy(request));
    } else if (isCacheFirst(url)) {
        event.respondWith(cacheFirstStrategy(request));
    } else {
        event.respondWith(staleWhileRevalidateStrategy(request));
    }
});

/**
 * Network-First Strategy
 * For dynamic content and API calls
 */
async function networkFirstStrategy(request) {
    try {
        // Try network first
        const networkResponse = await fetch(request);

        // Cache successful responses
        if (networkResponse.ok) {
            const cache = await caches.open(RUNTIME_CACHE);
            cache.put(request, networkResponse.clone());
        }

        return networkResponse;
    } catch (error) {
        console.log('🌐 Service Worker: Network failed, trying cache', request.url);

        // Fallback to cache
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }

        // Return offline page for navigation requests
        if (request.mode === 'navigate') {
            return caches.match('/');
        }

        throw error;
    }
}

/**
 * Cache-First Strategy
 * For static assets and resources
 */
async function cacheFirstStrategy(request) {
    // Try cache first
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
        return cachedResponse;
    }

    try {
        // Fallback to network
        const networkResponse = await fetch(request);

        // Cache the response
        if (networkResponse.ok) {
            const cache = await caches.open(RUNTIME_CACHE);
            cache.put(request, networkResponse.clone());
        }

        return networkResponse;
    } catch (error) {
        console.error('❌ Service Worker: Failed to fetch', request.url, error);
        throw error;
    }
}

/**
 * Stale-While-Revalidate Strategy
 * For main app content
 */
async function staleWhileRevalidateStrategy(request) {
    const cache = await caches.open(RUNTIME_CACHE);
    const cachedResponse = await caches.match(request);

    // Fetch from network in background
    const fetchPromise = fetch(request).then((networkResponse) => {
        if (networkResponse.ok) {
            cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    }).catch(() => {
        // Network failed, but we might have cache
        return cachedResponse;
    });

    // Return cached version immediately if available
    return cachedResponse || fetchPromise;
}

/**
 * Helper Functions
 */
function isNetworkFirst(url) {
    return NETWORK_FIRST.some(pattern => url.pathname.startsWith(pattern));
}

function isCacheFirst(url) {
    return CACHE_FIRST.some(pattern =>
        url.pathname.includes(pattern) || url.pathname.endsWith(pattern)
    );
}

function isCacheableResource(url) {
    const cacheableHosts = ['fonts.googleapis.com', 'fonts.gstatic.com'];
    return cacheableHosts.includes(url.hostname) ||
        url.pathname.match(/\.(woff2?|ttf|otf|eot|svg|png|jpg|jpeg|gif|ico)$/i);
}

/**
 * Background Sync
 * Handle offline actions and sync when online
 */
self.addEventListener('sync', (event) => {
    console.log('🔄 Service Worker: Background sync', event.tag);

    if (event.tag === 'background-sync-apps') {
        event.waitUntil(syncAppsData());
    }
});

async function syncAppsData() {
    try {
        // Sync any pending app data
        console.log('📊 Service Worker: Syncing apps data');

        // This would typically sync with your backend
        const response = await fetch('/api/sync');
        if (response.ok) {
            console.log('✅ Service Worker: Apps data synced');
        }
    } catch (error) {
        console.error('❌ Service Worker: Sync failed', error);
        throw error;
    }
}

/**
 * Push Notifications
 * Handle push messages for app updates
 */
self.addEventListener('push', (event) => {
    console.log('📱 Service Worker: Push received');

    let notificationData = {
        title: 'AI Hub',
        body: 'New AI apps available!',
        icon: '/icon-192.png',
        badge: '/badge-72.png',
        tag: 'ai-hub-notification',
        requireInteraction: false,
        actions: [
            {
                action: 'view',
                title: 'View Apps',
                icon: '/action-view.png'
            },
            {
                action: 'dismiss',
                title: 'Dismiss',
                icon: '/action-dismiss.png'
            }
        ],
        data: {
            url: '/?tab=explore',
            timestamp: Date.now()
        }
    };

    if (event.data) {
        try {
            const payload = event.data.json();
            notificationData = { ...notificationData, ...payload };
        } catch (error) {
            console.error('❌ Service Worker: Invalid push payload', error);
        }
    }

    event.waitUntil(
        self.registration.showNotification(notificationData.title, notificationData)
    );
});

/**
 * Notification Click Handler
 */
self.addEventListener('notificationclick', (event) => {
    console.log('🔔 Service Worker: Notification clicked', event.action);

    event.notification.close();

    const actionHandlers = {
        view: () => openApp(event.notification.data?.url || '/'),
        dismiss: () => {
            console.log('📱 Service Worker: Notification dismissed');
        },
        default: () => openApp('/')
    };

    const handler = actionHandlers[event.action] || actionHandlers.default;
    event.waitUntil(handler());
});

async function openApp(url = '/') {
    try {
        // Focus existing window if available
        const clients = await self.clients.matchAll({
            type: 'window',
            includeUncontrolled: true
        });

        // Find existing client with same URL
        for (const client of clients) {
            if (client.url === url || client.url.endsWith(url)) {
                await client.focus();
                return;
            }
        }

        // Open new window if no existing client
        await self.clients.openWindow(url);

    } catch (error) {
        console.error('❌ Service Worker: Failed to open app', error);
    }
}

/**
 * Periodic Background Sync
 * Update app data periodically (when supported)
 */
self.addEventListener('periodicsync', (event) => {
    console.log('⏰ Service Worker: Periodic sync', event.tag);

    if (event.tag === 'apps-update') {
        event.waitUntil(periodicUpdateApps());
    }
});

async function periodicUpdateApps() {
    try {
        console.log('🔄 Service Worker: Periodic apps update');

        // Fetch latest apps data
        const response = await fetch('/api/apps/latest');
        if (response.ok) {
            const data = await response.json();

            // Store in cache for offline use
            const cache = await caches.open(RUNTIME_CACHE);
            await cache.put('/api/apps/latest', new Response(JSON.stringify(data)));

            console.log('✅ Service Worker: Apps updated');
        }
    } catch (error) {
        console.error('❌ Service Worker: Periodic update failed', error);
    }
}

/**
 * Share Target Handler
 * Handle shared content from other apps
 */
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    if (url.pathname === '/share' && event.request.method === 'POST') {
        event.respondWith(handleShareTarget(event.request));
    }
});

async function handleShareTarget(request) {
    try {
        const formData = await request.formData();
        const title = formData.get('title') || '';
        const text = formData.get('text') || '';
        const url = formData.get('url') || '';

        console.log('📤 Service Worker: Share received', { title, text, url });

        // Store shared content for the app to handle
        const sharedData = { title, text, url, timestamp: Date.now() };

        // You could store this in IndexedDB or send to server
        // For now, we'll just pass it to the main app

        // Return response that will open the main app
        return Response.redirect('/?shared=' + encodeURIComponent(JSON.stringify(sharedData)));

    } catch (error) {
        console.error('❌ Service Worker: Share handling failed', error);
        return Response.redirect('/');
    }
}

/**
 * Debug and Monitoring
 */
self.addEventListener('message', (event) => {
    console.log('💬 Service Worker: Message received', event.data);

    if (event.data?.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }

    if (event.data?.type === 'GET_VERSION') {
        event.ports[0].postMessage({
            version: CACHE_NAME,
            timestamp: new Date().toISOString()
        });
    }
});

// Log service worker status
console.log('🔧 Service Worker: Script loaded', {
    cacheVersion: CACHE_NAME,
    timestamp: new Date().toISOString()
});
