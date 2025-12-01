# Custom Title & Favicon Changer - Chrome Extension

A Chrome extension that allows you to change both the title and favicon of any web page using custom text and emoji icons. All customizations are automatically saved and persist across browser sessions.

## Features

- 🎯 Change any page title to your custom text
- 😀 Set custom emoji favicons from hundreds of options
- 💾 Automatically saves titles and favicons per URL
- 🔗 **Custom URL patterns**: Manually specify which part of the URL to match
- 📊 **Smart priority matching**: More specific patterns automatically override broader ones
- 🔄 Persists customizations across browser sessions
- 📋 View and manage all saved customizations in one place
- ⚡ Works on all websites
- 🎨 Clean and intuitive popup interface
- 🔁 Reset to original title and favicon anytime

## Installation

### Loading the Extension in Chrome

1. Clone or download this repository to your local machine
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in the top right corner)
4. Click **Load unpacked**
5. Select the `title_changer_extension` folder
6. The extension should now appear in your extensions list

### Extension Icons

The extension requires icon files in the `icons` folder. Make sure you have:

- `favicon-16x16.png` (16x16 pixels)
- `favicon-32x32.png` (32x32 pixels)
- `android-chrome-192x192.png` (192x192 pixels)
- `android-chrome-512x512.png` (512x512 pixels)

## Usage

### Changing Title and Favicon

1. **Navigate to any webpage** you want to customize
2. **Click the extension icon** in your Chrome toolbar
3. **Enter your custom title** in the input field
4. **Choose an emoji favicon**:
   - Click the "Choose Emoji" button
   - Select any emoji from the picker (organized by categories)
   - Or click "Clear" to reset to the default 🌐 globe emoji
5. **(Optional) Enable pattern matching**:
   - Check the "Apply to URLs matching a pattern" checkbox
   - A URL pattern input field will appear, auto-filled with the current URL
   - **Edit the pattern** to specify exactly which part of the URL to match
   - Example: For a long Firebase URL like:
     ```
     https://console.firebase.google.com/u/0/project/myapp/firestore/databases/-default-/data/~2Fusers~2FuserID123
     ```
     You can trim it to:
     ```
     https://console.firebase.google.com/u/0/project/myapp/firestore/databases/-default-/data/~2Fusers
     ```
   - This will apply the title to all user documents, not just the specific one
6. **Click "Save Title"** to apply and save both customizations
7. The title and favicon will be automatically applied every time you visit matching URLs

### Priority Matching System

The extension uses a **smart priority system** where more specific patterns override broader ones:

- **Exact matches** always take highest priority
- Among prefix matches, **longer/more specific patterns** win
- This allows you to create hierarchical customizations:
  - Broad: `https://github.com` → "GitHub" 🐙
  - Specific: `https://github.com/myusername/myrepo` → "My Project" 🚀
  - More specific: `https://github.com/myusername/myrepo/issues` → "Project Issues" 🐛

You can manually override any broader pattern by creating a more specific one!

### Viewing Saved Customizations

1. Click the extension icon
2. Click the **"Show List"** button
3. See all your saved page customizations with:
   - Custom emoji favicon
   - Custom title
   - Match type badge (PREFIX or EXACT)
   - **Pattern** (for prefix matches) showing the URL pattern used for matching
   - Original URL where the customization was created
4. Use the **"Visit"** button to open any saved page in a new tab
5. Use the **"Delete"** button to remove individual customizations

### Resetting a Page

To restore the original title and favicon:
1. Click the extension icon
2. Click the **"Reset to Original"** button
3. The page will reload with its original title and favicon

## Files Structure

```
title_changer_extension/
├── .gitignore         # Git ignore file
├── manifest.json      # Extension configuration
├── popup.html         # Extension popup UI
├── popup.css          # Popup styling
├── popup.js           # Popup functionality
├── content.js         # Content script for title and favicon manipulation
├── background.js      # Background service worker
├── icons/             # Extension icons folder
│   ├── favicon-16x16.png
│   ├── favicon-32x32.png
│   ├── android-chrome-192x192.png
│   ├── android-chrome-512x512.png
│   ├── apple-touch-icon.png
│   └── favicon.ico
└── README.md          # This file
```

## How It Works

1. **Content Script** (`content.js`): Runs on every webpage and:
   - Loads saved custom titles and favicons from Chrome storage
   - Checks for both exact URL matches and prefix matches
   - Uses longest-match-first algorithm for priority (more specific patterns win)
   - Applies custom titles to the page
   - Converts emoji to SVG and sets as favicon
   - Monitors for dynamic title changes and reapplies customizations
   
2. **Popup Interface** (`popup.html`, `popup.js`, `popup.css`): Provides the UI to:
   - Display the current page title
   - Input and save new custom titles
   - Select emoji favicons from an organized picker
   - Toggle pattern matching mode
   - **Edit custom URL patterns** to specify exact matching behavior
   - View list of all saved customizations with match type indicators
   - Visit or delete saved customizations
   - Reset titles and favicons to original

3. **Background Service Worker** (`background.js`):
   - Listens for tab updates
   - Automatically applies saved titles and favicons when pages load
   - Supports both exact and prefix URL matching with priority system

4. **Storage**: Uses Chrome's `chrome.storage.sync` API to:
   - Store custom titles, favicons, match types, and URL patterns per entry
   - Sync across devices (if Chrome sync is enabled)
   - Converts emoji to SVG and sets as favicon
   - Monitors for dynamic title changes and reapplies customizations
   
2. **Popup Interface** (`popup.html`, `popup.js`, `popup.css`): Provides the UI to:
   - Display the current page title
   - Input and save new custom titles
   - Select emoji favicons from an organized picker
   - Toggle between exact and prefix URL matching
   - View list of all saved customizations with match type indicators
   - Visit or delete saved customizations
   - Reset titles and favicons to original

3. **Background Service Worker** (`background.js`):
   - Listens for tab updates
   - Automatically applies saved titles and favicons when pages load
   - Supports both exact and prefix URL matching

4. **Storage**: Uses Chrome's `chrome.storage.sync` API to:
   - Store custom titles, favicons, and match types per URL
   - Sync across devices (if Chrome sync is enabled)

## Permissions

The extension requires the following permissions:
- **storage**: To save custom titles and favicons
- **activeTab**: To interact with the current tab
- **tabs**: To read tab information
- **scripting**: To inject content scripts dynamically
- **host_permissions** (`<all_urls>`): To work on all websites

## Technical Details

- **Manifest Version**: 3 (latest Chrome extension standard)
- **Storage**: Chrome Sync Storage (syncs across devices)
- **Favicon Method**: Converts emoji to SVG data URLs for universal browser support
- **URL Matching**: Supports exact matching and custom prefix patterns with longest-match-first priority
- **Match Priority**: Exact > Longer prefix > Shorter prefix (most specific wins)
- **Compatibility**: Chrome, Edge, and other Chromium-based browsers
- **Emoji Support**: Hundreds of emojis organized by category (smileys, hearts, nature, food, sports, etc.)

## Troubleshooting

### Extension icon not showing
Make sure you've created the required icon files in the `icons` folder.

### Title or favicon not persisting
- Check that the extension has proper permissions
- Ensure you're using the exact same URL (including query parameters)
- Reload the extension in `chrome://extensions/`

### Title or favicon resets after page refresh
- Make sure the content script is loading properly
- Check the browser console for any errors
- Try reloading the extension

### Emoji picker showing empty spaces
Some emojis may not be supported by your system's font. Try selecting different emojis.

### "Could not establish connection" error
The content script may not have loaded yet. The extension will automatically reload the page to apply changes.

## Privacy

This extension:
- ✅ Stores data locally in your browser
- ✅ Does not send any data to external servers
- ✅ Does not track your browsing history
- ✅ Only accesses page titles and favicons, nothing else
- ✅ All customizations are stored in your Chrome sync storage

## License

This project is open source and available under the MIT License.

## Contributing

Feel free to submit issues, fork the repository, and create pull requests for any improvements.

## Version History

- **1.2.0** (Current)
  - ✨ **NEW**: Custom URL pattern input - manually specify which part of the URL to match
  - ✨ **NEW**: Smart priority matching system - longer/more specific patterns automatically override broader ones
  - Improved pattern display in saved customizations list
  - Enhanced URL validation and warning system
  
- **1.1.0**
  - ✨ **NEW**: Prefix matching support - apply customizations to all URLs starting with a specific URL
  - Added match type indicators (PREFIX/EXACT) in saved customizations list
  - Improved URL matching logic for better flexibility
  
- **1.0.0** (Initial Release)
  - Custom title changing with emoji favicon support
  - Persistent storage per URL
  - Emoji picker with hundreds of emojis organized by category
  - Saved customizations list with visit and delete options
  - Clean popup interface
  - Reset functionality for titles and favicons
  - Automatic favicon generation using SVG conversion
