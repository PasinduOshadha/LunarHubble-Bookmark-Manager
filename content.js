// Content Script - Extracts meta information from pages

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getMetaTags') {
        sendResponse(extractMetaTags());
    }
    return true;
});

function extractMetaTags() {
    const getMeta = (name) => {
        const element = document.querySelector(
            `meta[name="${name}"], meta[property="${name}"], meta[property="og:${name}"]`
        );
        return element ? element.getAttribute('content') : '';
    };

    // Get title (prefer OG title)
    let title = getMeta('og:title') ||
        getMeta('twitter:title') ||
        document.title || '';

    // Get description (prefer OG description)
    let description = getMeta('og:description') ||
        getMeta('twitter:description') ||
        getMeta('description') || '';

    // Truncate long descriptions
    if (description.length > 200) {
        description = description.substring(0, 197) + '...';
    }

    // Get favicon
    let favicon = '';
    const iconLink = document.querySelector(
        'link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]'
    );
    if (iconLink) {
        favicon = iconLink.href;
    } else {
        // Fallback to /favicon.ico
        favicon = new URL('/favicon.ico', window.location.origin).href;
    }

    return {
        title,
        description,
        favicon
    };
}
