# Supabase Setup Instructions

Follow these steps to set up your Supabase backend for the Lunar Hubble bookmark extension.

## Step 1: Create a Supabase Account & Project

1. Go to [https://supabase.com](https://supabase.com)
2. Click **Start your project** and sign up (or log in)
3. Click **New Project**
4. Fill in:
   - **Name**: `lunar-hubble` (or any name you prefer)
   - **Database Password**: Generate a strong password and save it
   - **Region**: Choose the closest to your location
5. Click **Create new project** and wait for setup (~2 minutes)

## Step 2: Create Database Tables

1. In your Supabase dashboard, go to **SQL Editor** (left sidebar)
2. Click **New Query**
3. Paste the following SQL and click **Run**:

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

-- Create a search function
CREATE OR REPLACE FUNCTION search_bookmarks_and_categories(search_query TEXT)
RETURNS TABLE (
  type TEXT,
  id UUID,
  name TEXT,
  url TEXT,
  description TEXT,
  color TEXT,
  category_id UUID,
  screenshot TEXT
) AS $$
BEGIN
  RETURN QUERY
  -- Search categories
  SELECT 
    'category'::TEXT as type,
    c.id,
    c.name,
    NULL::TEXT as url,
    NULL::TEXT as description,
    c.color,
    NULL::UUID as category_id,
    NULL::TEXT as screenshot
  FROM categories c
  WHERE c.name ILIKE '%' || search_query || '%'
  
  UNION ALL
  
  -- Search bookmarks
  SELECT 
    'bookmark'::TEXT as type,
    b.id,
    b.title as name,
    b.url,
    b.description,
    NULL::TEXT as color,
    b.category_id,
    b.screenshot
  FROM bookmarks b
  WHERE b.title ILIKE '%' || search_query || '%' 
     OR b.description ILIKE '%' || search_query || '%'
     OR b.url ILIKE '%' || search_query || '%';
END;
$$ LANGUAGE plpgsql;
```

## Step 3: Get Your API Credentials

1. Go to **Settings** (gear icon, left sidebar)
2. Click **API** in the submenu
3. Copy these values:
   - **Project URL**: Under "Project URL" section
   - **anon public key**: Under "Project API keys" section

## Step 4: Configure the Extension

1. Open `config.js` in the extension folder
2. Replace the placeholder values:

```javascript
const CONFIG = {
  SUPABASE_URL: 'https://your-project-id.supabase.co',
  SUPABASE_ANON_KEY: 'your-anon-key-here'
};
```

## Step 5: Enable Row Level Security (Optional)

If you want to add user authentication later, enable RLS:

```sql
-- Enable RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

-- Allow all operations for now (public access)
CREATE POLICY "Allow all for categories" ON categories FOR ALL USING (true);
CREATE POLICY "Allow all for bookmarks" ON bookmarks FOR ALL USING (true);
```

## Troubleshooting

### "Permission denied" error
- Make sure RLS policies are created (Step 5)
- Check that you're using the correct anon key

### "Table not found" error
- Re-run the SQL from Step 2
- Check for typos in table names

### Extension not saving data
- Open Chrome DevTools (right-click popup → Inspect)
- Check Console for errors
- Verify config.js has correct values

## Need Help?

- [Supabase Docs](https://supabase.com/docs)
- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
