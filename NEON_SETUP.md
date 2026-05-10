# Neon Setup Instructions

Follow these steps to set up your Neon backend for the Lunar Hubble bookmark extension.

## Step 1: Create a Neon Account & Project

1. Go to [https://neon.tech](https://neon.tech)
2. Sign up or log in
3. Click **New Project**
4. Fill in:
   - **Project Name**: `lunar-hubble` (or any name)
   - **Region**: Choose closest to your location
5. Click **Create Project** and wait for setup (~30 seconds)

## Step 2: Create Database Tables

1. In your Neon dashboard, go to the **SQL Editor** (sidebar)
2. Paste and run the following SQL:

```sql
-- Categories table
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  color TEXT DEFAULT '#6366f1',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bookmarks table
CREATE TABLE bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  title TEXT,
  description TEXT,
  screenshot TEXT,
  favicon_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for faster search
CREATE INDEX idx_bookmarks_title ON bookmarks USING gin(to_tsvector('english', coalesce(title, '')));
CREATE INDEX idx_bookmarks_description ON bookmarks USING gin(to_tsvector('english', coalesce(description, '')));
CREATE INDEX idx_categories_name ON categories USING gin(to_tsvector('english', name));
```

## Step 3: Get Your Connection String

1. In your Neon dashboard, click **Connect** on the sidebar
2. Copy the **Connection string** — it looks like:
   ```
   postgresql://user:password@host/dbname?sslmode=require
   ```

## Step 4: Configure the Extension

1. Open `config.js` in the extension folder
2. Paste your connection string:

```javascript
const CONFIG = {
    DATABASE_URL: 'postgresql://user:password@host/dbname?sslmode=require'
};
```

## Security Note

The connection string includes database credentials and is embedded in `config.js`. Since this is a personal Chrome extension for bookmark management, this is an acceptable trade-off. **Never commit `config.js` to version control** — it is already in `.gitignore`.

## Troubleshooting

### "Connection refused" or timeout errors
- Ensure Neon project is active (not paused)
- Check that `sslmode=require` is appended to the connection string

### "Permission denied" error
- Verify the connection string is correct
- Ensure the database name (`neondb` or your project name) matches

### Extension not saving data
- Open Chrome DevTools (right-click popup → Inspect)
- Check Console for errors
- Verify `config.js` has the correct `DATABASE_URL`

## Need Help?
- [Neon Docs](https://neon.tech/docs)
- [Neon Serverless Driver](https://neon.tech/docs/serverless/serverless-driver)
