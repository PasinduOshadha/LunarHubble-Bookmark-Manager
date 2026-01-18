import { CONFIG, isConfigured } from '../config.js';

// Supabase API Client
class SupabaseClient {
    constructor() {
        this.url = CONFIG.SUPABASE_URL;
        this.key = CONFIG.SUPABASE_ANON_KEY;
        this.headers = {
            'apikey': this.key,
            'Authorization': `Bearer ${this.key}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=representation'
        };
    }

    async fetch(endpoint, options = {}) {
        const response = await fetch(`${this.url}/rest/v1/${endpoint}`, {
            ...options,
            headers: { ...this.headers, ...options.headers }
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Supabase request failed');
        }

        return response.json();
    }

    // Categories
    async getCategories() {
        return this.fetch('categories?order=created_at.asc');
    }

    async createCategory(name, color = '#6366f1') {
        return this.fetch('categories', {
            method: 'POST',
            body: JSON.stringify({ name, color })
        });
    }

    async updateCategory(id, updates) {
        return this.fetch(`categories?id=eq.${id}`, {
            method: 'PATCH',
            body: JSON.stringify(updates)
        });
    }

    async deleteCategory(id) {
        return this.fetch(`categories?id=eq.${id}`, {
            method: 'DELETE'
        });
    }

    // Bookmarks
    async getBookmarks(categoryId = null) {
        let endpoint = 'bookmarks?order=created_at.desc';
        if (categoryId) {
            endpoint += `&category_id=eq.${categoryId}`;
        }
        return this.fetch(endpoint);
    }

    async createBookmark(data) {
        return this.fetch('bookmarks', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async updateBookmark(id, updates) {
        return this.fetch(`bookmarks?id=eq.${id}`, {
            method: 'PATCH',
            body: JSON.stringify(updates)
        });
    }

    async deleteBookmark(id) {
        return this.fetch(`bookmarks?id=eq.${id}`, {
            method: 'DELETE'
        });
    }

    // Search
    async search(query) {
        const response = await fetch(`${this.url}/rest/v1/rpc/search_bookmarks_and_categories`, {
            method: 'POST',
            headers: this.headers,
            body: JSON.stringify({ search_query: query })
        });

        if (!response.ok) {
            // Fallback to manual search if RPC not available
            return this.manualSearch(query);
        }

        return response.json();
    }

    async manualSearch(query) {
        const lowerQuery = query.toLowerCase();

        // Get all categories and bookmarks
        const [categories, bookmarks] = await Promise.all([
            this.getCategories(),
            this.getBookmarks()
        ]);

        const results = [];

        // Search categories
        categories.forEach(category => {
            if (category.name.toLowerCase().includes(lowerQuery)) {
                results.push({
                    type: 'category',
                    id: category.id,
                    name: category.name,
                    color: category.color
                });
            }
        });

        // Search bookmarks
        bookmarks.forEach(bookmark => {
            const titleMatch = bookmark.title?.toLowerCase().includes(lowerQuery);
            const descMatch = bookmark.description?.toLowerCase().includes(lowerQuery);
            const urlMatch = bookmark.url?.toLowerCase().includes(lowerQuery);

            if (titleMatch || descMatch || urlMatch) {
                results.push({
                    type: 'bookmark',
                    id: bookmark.id,
                    name: bookmark.title,
                    url: bookmark.url,
                    description: bookmark.description,
                    category_id: bookmark.category_id,
                    screenshot: bookmark.screenshot
                });
            }
        });

        return results;
    }
}

// Export singleton instance
const supabase = new SupabaseClient();
export { supabase, isConfigured };
