// Background service worker for the extension
chrome.runtime.onInstalled.addListener(() => {
	console.log('Custom Title Changer extension installed');
});

// Listen for tab updates to apply saved titles and favicons
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
	if (changeInfo.status === 'complete' && tab.url) {
		// Check if there's saved data for this URL (exact or prefix match)
		chrome.storage.sync.get(null, (result) => {
			let matchedData = null;

			// First check for exact match
			const exactKey = `data_${tab.url}`;
			if (result[exactKey] && result[exactKey].matchType === 'exact') {
				matchedData = result[exactKey];
			}

			// If no exact match, check for prefix matches
			// Sort by pattern length (longest first) to prioritize more specific patterns
			if (!matchedData) {
				const prefixMatches = [];
				for (const key in result) {
					if (key.startsWith('data_') && result[key].matchType === 'prefix') {
						const pattern = result[key].pattern || result[key].url;
						if (tab.url.startsWith(pattern)) {
							prefixMatches.push({
								data: result[key],
								patternLength: pattern.length,
							});
						}
					}
				}
				// Sort by pattern length descending (longest/most specific first)
				if (prefixMatches.length > 0) {
					prefixMatches.sort((a, b) => b.patternLength - a.patternLength);
					matchedData = prefixMatches[0].data;
				}
			}

			if (matchedData) {
				// Send message to content script to apply the saved title and favicon
				chrome.tabs
					.sendMessage(tabId, {
						action: 'changeTitle',
						title: matchedData.title,
						favicon: matchedData.favicon,
					})
					.catch(() => {
						// Ignore errors if content script isn't ready yet
					});
			}
		});
	}
});
