// Background service worker for the extension
chrome.runtime.onInstalled.addListener(() => {
	console.log('Custom Title Changer extension installed');
});

// Listen for tab updates to apply saved titles and favicons
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
	if (changeInfo.status === 'complete' && tab.url) {
		// Check if there's saved data for this URL
		const storageKey = `data_${tab.url}`;
		chrome.storage.sync.get([storageKey], (result) => {
			if (result[storageKey]) {
				const data = result[storageKey];
				// Send message to content script to apply the saved title and favicon
				chrome.tabs
					.sendMessage(tabId, {
						action: 'changeTitle',
						title: data.title,
						favicon: data.favicon,
					})
					.catch(() => {
						// Ignore errors if content script isn't ready yet
					});
			}
		});
	}
});
