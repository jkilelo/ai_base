// Register the service worker to enable offline caching
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('service-worker.js')
      .catch((err) => console.error('ServiceWorker registration failed', err));
  });
}

// Theme toggle logic
const themeToggle = document.querySelector('.theme-toggle');
if (themeToggle) {
  const updateIcon = () => {
    const dark = document.documentElement.classList.contains('dark');
    const icon = themeToggle.querySelector('i');
    icon.className = dark ? 'fas fa-sun' : 'fas fa-moon';
  };
  // Load saved preference
  const storedTheme = localStorage.getItem('color-scheme');
  if (storedTheme) {
    document.documentElement.classList.toggle('dark', storedTheme === 'dark');
  }
  updateIcon();
  themeToggle.addEventListener('click', () => {
    const dark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('color-scheme', dark ? 'dark' : 'light');
    updateIcon();
  });
}

// Filter sheet toggle
const filterToggleBtn = document.querySelector('.filter-toggle');
const filterSheet = document.querySelector('.filter-sheet');
const closeSheetBtn = document.querySelector('.close-sheet');

function openSheet() {
  filterSheet.classList.add('active');
  filterSheet.setAttribute('aria-hidden', 'false');
}
function closeSheet() {
  filterSheet.classList.remove('active');
  filterSheet.setAttribute('aria-hidden', 'true');
}
if (filterToggleBtn && filterSheet) {
  filterToggleBtn.addEventListener('click', () => {
    openSheet();
  });
}
if (closeSheetBtn) {
  closeSheetBtn.addEventListener('click', () => {
    closeSheet();
  });
}

// Close sheet on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeSheet();
  }
});