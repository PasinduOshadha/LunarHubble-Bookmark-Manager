import { neon } from 'https://esm.sh/@neondatabase/serverless';
import { CONFIG, isConfigured } from '../config.js';

const sql = neon(CONFIG.DATABASE_URL);

async function query(queryFn) {
    try {
        return await queryFn(sql);
    } catch (error) {
        console.error('Neon query error:', error.message);
        throw error;
    }
}

async function getCategories() {
    return query((sql) => sql`SELECT id, name, color, created_at FROM categories ORDER BY created_at ASC`);
}

async function createCategory(name, color = '#6366f1') {
    return query((sql) => sql`INSERT INTO categories (name, color) VALUES (${name}, ${color}) RETURNING id, name, color, created_at`);
}

async function deleteCategory(id) {
    return query((sql) => sql`DELETE FROM categories WHERE id = ${id} RETURNING id`);
}

async function getBookmarks(categoryId = null) {
    if (categoryId) {
        return query((sql) => sql`SELECT id, category_id, url, title, description, screenshot, favicon_url, created_at FROM bookmarks WHERE category_id = ${categoryId} ORDER BY created_at DESC`);
    }
    return query((sql) => sql`SELECT id, category_id, url, title, description, screenshot, favicon_url, created_at FROM bookmarks ORDER BY created_at DESC`);
}

async function createBookmark(data) {
    return query((sql) => sql`INSERT INTO bookmarks (category_id, url, title, description, screenshot, favicon_url) VALUES (${data.category_id}, ${data.url}, ${data.title}, ${data.description}, ${data.screenshot}, ${data.favicon_url}) RETURNING id, category_id, url, title, description, screenshot, favicon_url, created_at`);
}

async function deleteBookmark(id) {
    return query((sql) => sql`DELETE FROM bookmarks WHERE id = ${id} RETURNING id`);
}

async function search(queryText) {
    return query((sql) => sql`
        SELECT 'category' as type, id, name, NULL as url, NULL as description, color, NULL::uuid as category_id, NULL::text as screenshot
        FROM categories
        WHERE name ILIKE '%' || ${queryText} || '%'
        UNION ALL
        SELECT 'bookmark' as type, id, title as name, url, description, NULL::text as color, category_id, screenshot
        FROM bookmarks
        WHERE title ILIKE '%' || ${queryText} || '%'
           OR description ILIKE '%' || ${queryText} || '%'
           OR url ILIKE '%' || ${queryText} || '%'
    `);
}

export { sql, getCategories, createCategory, deleteCategory, getBookmarks, createBookmark, deleteBookmark, search, isConfigured };
