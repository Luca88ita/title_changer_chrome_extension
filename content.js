// Content script to change page titles and favicons
(function () {
	const currentUrl = window.location.href;

	// Function to set the title
	function setCustomTitle(title) {
		document.title = title;
	}

	// Function to set the favicon using emoji
	function setCustomFavicon(emoji) {
		// Remove existing favicons
		const existingFavicons = document.querySelectorAll('link[rel*="icon"]');
		existingFavicons.forEach((icon) => icon.remove());

		// Create SVG with emoji
		const svg = `
			<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
				<text y="75" font-size="75">${emoji}</text>
			</svg>
		`;
		const blob = new Blob([svg], { type: 'image/svg+xml' });
		const url = URL.createObjectURL(blob);

		// Create and append new favicon
		const link = document.createElement('link');
		link.rel = 'icon';
		link.href = url;
		document.head.appendChild(link);
	}

	// Load saved data for this URL (check both exact and prefix matches)
	chrome.storage.sync.get(null, (result) => {
		let matchedData = null;

		// First check for exact match
		const exactKey = `data_${currentUrl}`;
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
					if (currentUrl.startsWith(pattern)) {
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
			if (matchedData.title) {
				setCustomTitle(matchedData.title);
			}
			if (matchedData.favicon) {
				setCustomFavicon(matchedData.favicon);
			}
		}
	});

	// Listen for messages from popup
	chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
		if (request.action === 'changeTitle') {
			setCustomTitle(request.title);
			if (request.favicon) {
				setCustomFavicon(request.favicon);
			}
			sendResponse({ success: true });
		} else if (request.action === 'getOriginalTitle') {
			sendResponse({ title: document.title });
		}
	});

	// Monitor for dynamic title changes and reapply custom title
	const observer = new MutationObserver(() => {
		chrome.storage.sync.get(null, (result) => {
			let matchedData = null;

			// First check for exact match
			const exactKey = `data_${currentUrl}`;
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
						if (currentUrl.startsWith(pattern)) {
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

			if (
				matchedData &&
				matchedData.title &&
				document.title !== matchedData.title
			) {
				setCustomTitle(matchedData.title);
			}
		});
	});

	// Observe title changes
	const titleElement = document.querySelector('title');
	if (titleElement) {
		observer.observe(titleElement, {
			childList: true,
			characterData: true,
			subtree: true,
		});
	}
})();
