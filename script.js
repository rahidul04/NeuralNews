// Configuration - GNews API
const API_KEY = 'ac141d05400b12b64c9bf2dec6c01487'; // Your GNews API key
let currentCategory = 'general';
let currentCountry = 'us';

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    fetchNews();
});

// Fetch News from GNews API
async function fetchNews(query = '') {
    showLoading();
    
    try {
        let url;
        if (query) {
            // Search for specific query
            url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(query)}&lang=en&max=10&apikey=${API_KEY}`;
        } else {
            // Get top headlines by category and country
            url = `https://gnews.io/api/v4/top-headlines?category=${currentCategory}&lang=en&country=${currentCountry}&max=10&apikey=${API_KEY}`;
        }

        const response = await fetch(url);
        const data = await response.json();
        
        if (data.articles && data.articles.length > 0) {
            displayArticles(data.articles);
        } else {
            throw new Error('No articles found');
        }
    } catch (error) {
        console.error('Error fetching news:', error);
        console.log('There was an error fetching news. Showing demo data.');
        // Show demo data when API fails
        displayArticles(getDemoArticles());
    }
}

// Display Articles on Page
function displayArticles(articles) {
    const contentDiv = document.getElementById('content');
    
    if (articles.length === 0) {
        contentDiv.innerHTML = `
            <div class="empty-state">
                <svg class="empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                <h3 class="empty-title">No articles found</h3>
                <p class="empty-text">Try searching for something else or select a different category</p>
            </div>
        `;
        return;
    }

    let html = '';

    // Featured Article (First Article)
    const featured = articles[0];
    html += `
        <div class="featured-article" onclick="openArticle('${featured.url}')">
            <div class="featured-content">
                <div class="featured-image">
                    <img src="${featured.image}" alt="${escapeHtml(featured.title)}" onerror="this.src='https://via.placeholder.com/800x600/1e293b/22d3ee?text=NewsHub'">
                </div>
                <div class="featured-text">
                    <span class="featured-badge">Featured</span>
                    <h2 class="featured-title">${escapeHtml(featured.title)}</h2>
                    <p class="featured-description">${escapeHtml(featured.description || 'No description available')}</p>
                    <div class="featured-meta">
                        <span>${escapeHtml(featured.source.name)}</span>
                        <span>${formatTimeAgo(featured.publishedAt)}</span>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Article Grid (Remaining Articles)
    html += '<div class="articles-grid">';
    for (let i = 1; i < articles.length; i++) {
        const article = articles[i];
        html += `
            <div class="article-card" onclick="openArticle('${article.url}')">
                <div class="article-image">
                    <img src="${article.image}" alt="${escapeHtml(article.title)}" onerror="this.src='https://via.placeholder.com/800x600/1e293b/22d3ee?text=NewsHub'">
                </div>
                <div class="article-content">
                    <div class="article-header">
                        <span class="article-source">${escapeHtml(article.source.name)}</span>
                        <span class="article-time">${formatTimeAgo(article.publishedAt)}</span>
                    </div>
                    <h3 class="article-title">${escapeHtml(article.title)}</h3>
                    <p class="article-description">${escapeHtml(article.description || 'No description available')}</p>
                    <div class="read-more">
                        Read more
                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
                        </svg>
                    </div>
                </div>
            </div>
        `;
    }
    html += '</div>';

    contentDiv.innerHTML = html;
}

// Show Loading Skeleton
function showLoading() {
    const contentDiv = document.getElementById('content');
    let html = '<div class="loading">';
    for (let i = 0; i < 6; i++) {
        html += `
            <div class="skeleton-card">
                <div class="skeleton-image"></div>
                <div class="skeleton-content">
                    <div class="skeleton-line"></div>
                    <div class="skeleton-line"></div>
                    <div class="skeleton-line"></div>
                </div>
            </div>
        `;
    }
    html += '</div>';
    contentDiv.innerHTML = html;
}

// Category Selection
function selectCategory(category) {
    currentCategory = category;
    
    // Update button states
    const buttons = document.querySelectorAll('.nav-btn');
    buttons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.toLowerCase().includes(category)) {
            btn.classList.add('active');
        }
    });
    
    // Close mobile menu if open
    document.getElementById('navButtons').classList.remove('open');
    
    fetchNews();
}

// Change Country
function changeCountry() {
    currentCountry = document.getElementById('countrySelect').value;
    fetchNews();
}

// Handle Search
function handleSearchKeyPress(event) {
    if (event.key === 'Enter') {
        const query = document.getElementById('searchInput').value;
        if (query.trim()) {
            fetchNews(query);
        }
    }
}

// Toggle Mobile Menu
function toggleMobileMenu() {
    const navButtons = document.getElementById('navButtons');
    navButtons.classList.toggle('open');
}

// Open Article in New Tab
function openArticle(url) {
    window.open(url, '_blank', 'noopener,noreferrer');
}

// Format Time Ago
function formatTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Demo Articles (Fallback when API is not configured or fails)
function getDemoArticles() {
    return [
        {
            title: "Breaking: Major Technological Breakthrough Announced",
            description: "Scientists have made a significant discovery that could revolutionize the tech industry and impact millions of lives worldwide.",
            image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=600&fit=crop",
            url: "https://example.com/tech-breakthrough",
            source: { name: "Tech News Daily" },
            publishedAt: new Date().toISOString(),
        },
        {
            title: "Global Markets Show Strong Recovery",
            description: "Financial markets across the globe are showing positive signs with major indices reaching new heights this quarter.",
            image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=600&fit=crop",
            url: "https://example.com/market-recovery",
            source: { name: "Financial Times" },
            publishedAt: new Date(Date.now() - 3600000).toISOString(),
        },
        {
            title: "Climate Summit Reaches Historic Agreement",
            description: "World leaders have signed a groundbreaking climate accord aimed at reducing global emissions by 50% over the next decade.",
            image: "https://images.unsplash.com/photo-1569163139394-de4798aa62b6?w=800&h=600&fit=crop",
            url: "https://example.com/climate-summit",
            source: { name: "Global News Network" },
            publishedAt: new Date(Date.now() - 7200000).toISOString(),
        },
        {
            title: "Space Exploration Reaches New Milestone",
            description: "NASA's latest mission successfully deploys advanced satellite technology, opening new possibilities for deep space research.",
            image: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=800&h=600&fit=crop",
            url: "https://example.com/space-milestone",
            source: { name: "Space Today" },
            publishedAt: new Date(Date.now() - 10800000).toISOString(),
        },
        {
            title: "Healthcare Innovation Promises Better Treatment",
            description: "New medical research reveals promising treatment methods that could improve patient outcomes across various conditions.",
            image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=600&fit=crop",
            url: "https://example.com/healthcare-innovation",
            source: { name: "Medical Journal" },
            publishedAt: new Date(Date.now() - 14400000).toISOString(),
        },
        {
            title: "Sports World Celebrates Record-Breaking Performance",
            description: "Athletes around the world are pushing boundaries with extraordinary achievements in international competitions.",
            image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=600&fit=crop",
            url: "https://example.com/sports-record",
            source: { name: "Sports Weekly" },
            publishedAt: new Date(Date.now() - 18000000).toISOString(),
        },
        {
            title: "Education Technology Transforms Learning Experience",
            description: "Innovative educational platforms are reshaping how students learn and interact with course materials globally.",
            image: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=800&h=600&fit=crop",
            url: "https://example.com/edtech-transformation",
            source: { name: "Education Today" },
            publishedAt: new Date(Date.now() - 21600000).toISOString(),
        }
    ];
}