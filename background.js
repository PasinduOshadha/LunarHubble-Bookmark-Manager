// Background Service Worker
import { supabase, isConfigured } from './lib/supabase.js';

// Handle messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    handleMessage(request, sender)
        .then(sendResponse)
        .catch(error => sendResponse({ error: error.message }));
    return true; // Keep message channel open for async response
});

async function handleMessage(request, sender) {
    switch (request.action) {
        case 'captureTab':
            return captureCurrentTab();

        case 'getPageInfo':
            return getPageInfo(request.tabId);

        case 'getCategories':
            return supabase.getCategories();

        case 'createCategory':
            return supabase.createCategory(request.name, request.color);

        case 'deleteCategory':
            return supabase.deleteCategory(request.id);

        case 'getBookmarks':
            return supabase.getBookmarks(request.categoryId);

        case 'createBookmark':
            return supabase.createBookmark(request.data);

        case 'deleteBookmark':
            return supabase.deleteBookmark(request.id);

        case 'search':
            return supabase.search(request.query);

        case 'isConfigured':
            return { configured: isConfigured() };

        default:
            throw new Error(`Unknown action: ${request.action}`);
    }
}

// Capture current tab screenshot
async function captureCurrentTab() {
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

        if (!tab) {
            throw new Error('No active tab found');
        }

        // Capture visible tab as data URL
        const dataUrl = await chrome.tabs.captureVisibleTab(null, {
            format: 'jpeg',
            quality: 80
        });

        return { screenshot: dataUrl };
    } catch (error) {
        console.error('Screenshot capture failed:', error);
        return { screenshot: null, error: error.message };
    }
}

// Get page info via content script
async function getPageInfo(tabId) {
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

        if (!tab) {
            throw new Error('No active tab found');
        }

        // Try to get info from content script
        try {
            const response = await chrome.tabs.sendMessage(tab.id, { action: 'getMetaTags' });
            return {
                url: tab.url,
                title: response.title || tab.title,
                description: response.description || '',
                favicon: response.favicon || tab.favIconUrl || ''
            };
        } catch (e) {
            // Content script not available, use basic tab info
            return {
                url: tab.url,
                title: tab.title,
                description: '',
                favicon: tab.favIconUrl || ''
            };
        }
    } catch (error) {
        console.error('Failed to get page info:', error);
        throw error;
    }
}

// Extension installed event
chrome.runtime.onInstalled.addListener(() => {
    console.log('Lunar Hubble extension installed');
});
