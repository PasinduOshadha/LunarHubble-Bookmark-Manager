# 🌙 Lunar Hubble - Smart Bookmark Manager

A modern Chrome extension for saving and organizing website bookmarks with categories, screenshots, and powerful search.

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-4285F4?style=flat&logo=googlechrome&logoColor=white)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-green)
![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?style=flat&logo=supabase&logoColor=white)

## ✨ Features

- **📁 Categories** - Organize bookmarks with custom color-coded categories
- **📸 Screenshots** - Automatically capture page screenshots when saving
- **🔍 Search** - Real-time search across all bookmarks and categories
- **📝 Meta Extraction** - Auto-fetches page title and description from meta tags
- **🌙 Dark Theme** - Modern UI with glassmorphism and smooth animations
- **☁️ Cloud Sync** - All data stored securely in Supabase

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/PasinduOshadha/LunarHubble-Bookmark-Manager.git
cd LunarHubble-Bookmark-Manager
```

### 2. Set Up Supabase

1. Create a free account at [supabase.com](https://supabase.com)
2. Create a new project
3. Run the SQL schema from `SUPABASE_SETUP.md`
4. Copy your project URL and anon key

### 3. Configure the Extension

Edit `config.js` with your Supabase credentials:

```javascript
const CONFIG = {
  SUPABASE_URL: 'your-project-url',
  SUPABASE_ANON_KEY: 'your-anon-key'
};
```

### 4. Load in Chrome

1. Open `chrome://extensions/`
2. Enable **Developer mode** (top right)
3. Click **Load unpacked**
4. Select the project folder

## 📖 Usage

1. **Click the extension icon** to open the popup
2. **Create categories** using the "Add" button
3. **Save bookmarks** by clicking the ➕ floating button
4. **Search** using the search bar at the top
5. **Click any bookmark** to open it in a new tab

## 🛠️ Tech Stack

- **Frontend**: Vanilla JavaScript, CSS3
- **Backend**: Supabase (PostgreSQL)
- **Platform**: Chrome Extension Manifest V3

## 📁 Project Structure

```
├── manifest.json      # Extension configuration
├── config.js          # Supabase credentials
├── background.js      # Service worker
├── content.js         # Page meta extraction
├── popup.html/css/js  # Extension UI
├── lib/supabase.js    # Database client
└── icons/             # Extension icons
```

## 📄 License

MIT License - feel free to use and modify!

---

Made with 💜 by [Pasindu Oshadha](https://github.com/PasinduOshadha)
