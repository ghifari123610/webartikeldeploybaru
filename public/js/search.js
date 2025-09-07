// Search functionality for Pondok Informatika News
document.addEventListener('DOMContentLoaded', function() {
    initializeSearch();
});

function initializeSearch() {
    const searchInput = document.getElementById('search-input');
    const searchForm = document.getElementById('search-form');
    const searchDropdown = document.getElementById('search-dropdown');
    const categoriesList = document.getElementById('categories-list');

    if (!searchInput || !searchForm || !searchDropdown || !categoriesList) {
        console.warn('Search elements not found on this page');
        return;
    }

    let categories = [];
    let isDropdownVisible = false;

    // Load categories on page load
    loadCategories();

    // Show dropdown when input is focused
    searchInput.addEventListener('focus', function() {
        if (categories.length > 0) {
            showDropdown();
        }
    });

    // Hide dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!searchForm.contains(e.target)) {
            hideDropdown();
        }
    });

    // Handle form submission
    searchForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const query = searchInput.value.trim();
        if (query) {
            performSearch(query);
        }
    });

    // Handle Enter key in input
    searchInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            const query = searchInput.value.trim();
            if (query) {
                performSearch(query);
            }
        } else if (e.key === 'Escape') {
            hideDropdown();
            searchInput.blur();
        }
    });

    // Load categories from API
    async function loadCategories() {
        try {
            const response = await fetch('/api/categories');
            if (!response.ok) throw new Error('Failed to load categories');

            categories = await response.json();
            renderCategories();
        } catch (error) {
            console.error('Error loading categories:', error);
            categoriesList.innerHTML = `
                <div class="text-center py-3">
                    <small class="text-muted">Gagal memuat kategori</small>
                </div>
            `;
        }
    }

    // Render categories in dropdown
    function renderCategories() {
        if (categories.length === 0) {
            categoriesList.innerHTML = `
                <div class="text-center py-3">
                    <small class="text-muted">Tidak ada kategori tersedia</small>
                </div>
            `;
            return;
        }

        let html = '';
        categories.forEach(category => {
            html += `
                <div class="category-item d-flex justify-content-between align-items-center px-3 py-2" data-category="${category}">
                    <div class="d-flex align-items-center">
                        <i class="fas fa-tag text-primary me-2"></i>
                        <span class="fw-medium">${category}</span>
                    </div>
                    <i class="fas fa-external-link-alt text-muted"></i>
                </div>
            `;
        });

        categoriesList.innerHTML = html;

        // Add click handlers to category items
        document.querySelectorAll('.category-item').forEach(item => {
            item.addEventListener('click', function() {
                const category = this.getAttribute('data-category');
                navigateToCategory(category);
            });
        });
    }

    // Show dropdown
    function showDropdown() {
        searchDropdown.style.display = 'block';
        isDropdownVisible = true;

        // Add animation class
        setTimeout(() => {
            searchDropdown.classList.add('show');
        }, 10);
    }

    // Hide dropdown
    function hideDropdown() {
        searchDropdown.classList.remove('show');
        isDropdownVisible = false;

        setTimeout(() => {
            if (!isDropdownVisible) {
                searchDropdown.style.display = 'none';
            }
        }, 150);
    }

    // Perform search
    function performSearch(query) {
        hideDropdown();
        searchInput.blur();

        // Redirect to search page
        window.location.href = `/search?q=${encodeURIComponent(query)}`;
    }

    // Navigate to category page
    function navigateToCategory(category) {
        hideDropdown();
        searchInput.blur();

        // Redirect to tag page
        window.location.href = `/tag/${encodeURIComponent(category)}`;
    }

    // Add some visual feedback
    searchInput.addEventListener('input', function() {
        const query = this.value.trim();
        if (query && categories.length > 0) {
            // Highlight matching categories
            document.querySelectorAll('.category-item').forEach(item => {
                const category = item.getAttribute('data-category').toLowerCase();
                const queryLower = query.toLowerCase();

                if (category.includes(queryLower)) {
                    item.classList.add('bg-light');
                } else {
                    item.classList.remove('bg-light');
                }
            });
        } else {
            // Remove all highlights
            document.querySelectorAll('.category-item').forEach(item => {
                item.classList.remove('bg-light');
            });
        }
    });
}

// Utility function to debounce function calls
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
