// Popup script for the extension
document.addEventListener('DOMContentLoaded', async () => {
	const currentTitleEl = document.getElementById('currentTitle');
	const newTitleInput = document.getElementById('newTitle');
	const saveBtn = document.getElementById('saveBtn');
	const resetBtn = document.getElementById('resetBtn');
	const messageEl = document.getElementById('message');
	const currentUrlEl = document.getElementById('currentUrl');
	const toggleListBtn = document.getElementById('toggleListBtn');
	const savedTitlesList = document.getElementById('savedTitlesList');
	const currentFaviconEl = document.getElementById('currentFavicon');
	const faviconPickerBtn = document.getElementById('faviconPickerBtn');
	const clearFaviconBtn = document.getElementById('clearFaviconBtn');
	const emojiPickerEl = document.getElementById('emojiPicker');

	let currentTab;
	let currentUrl;
	let listVisible = false;
	let selectedEmoji = '🌐';

	// Get current tab
	try {
		const [tab] = await chrome.tabs.query({
			active: true,
			currentWindow: true,
		});
		currentTab = tab;
		currentUrl = tab.url;

		// Display current URL
		currentUrlEl.textContent = currentUrl;

		// Get current title from the tab
		currentTitleEl.textContent = tab.title;

		// Load saved data if exists
		const storageKey = `data_${currentUrl}`;
		chrome.storage.sync.get([storageKey], (result) => {
			if (result[storageKey]) {
				const data = result[storageKey];
				if (data.title) {
					newTitleInput.value = data.title;
				}
				if (data.favicon) {
					selectedEmoji = data.favicon;
					currentFaviconEl.textContent = data.favicon;
				}
			}
		});
	} catch (error) {
		showMessage('Error loading tab information', 'error');
	}

	// Initialize emoji picker
	initEmojiPicker();

	// Save button click handler
	saveBtn.addEventListener('click', async () => {
		const newTitle = newTitleInput.value.trim();

		if (!newTitle) {
			showMessage('Please enter a title', 'error');
			return;
		}

		try {
			// Save to storage first
			const storageKey = `data_${currentUrl}`;
			const dataToSave = {
				title: newTitle,
				favicon: selectedEmoji,
				url: currentUrl,
			};
			await chrome.storage.sync.set({ [storageKey]: dataToSave });

			// Try to inject content script if not already present
			try {
				await chrome.scripting.executeScript({
					target: { tabId: currentTab.id },
					files: ['content.js'],
				});
			} catch (e) {
				// Content script might already be injected, continue
			}

			// Wait a bit for content script to be ready
			await new Promise((resolve) => setTimeout(resolve, 100));

			// Send message to content script to change title and favicon
			try {
				await chrome.tabs.sendMessage(currentTab.id, {
					action: 'changeTitle',
					title: newTitle,
					favicon: selectedEmoji,
				});
			} catch (e) {
				// If still fails, just reload the page to apply the changes
				await chrome.tabs.reload(currentTab.id);
			}

			currentTitleEl.textContent = newTitle;
			showMessage('Title and favicon saved successfully!', 'success');

			// Refresh the saved titles list if it's visible
			if (listVisible) {
				loadSavedTitles();
			}
		} catch (error) {
			showMessage('Error saving title: ' + error.message, 'error');
		}
	});

	// Reset button click handler
	resetBtn.addEventListener('click', async () => {
		try {
			// Remove from storage
			const storageKey = `data_${currentUrl}`;
			await chrome.storage.sync.remove([storageKey]);

			// Reload the tab to restore original title and favicon
			await chrome.tabs.reload(currentTab.id);

			newTitleInput.value = '';
			selectedEmoji = '🌐';
			currentFaviconEl.textContent = '🌐';
			showMessage('Title and favicon reset to original', 'success');

			// Refresh the saved titles list if it's visible
			if (listVisible) {
				loadSavedTitles();
			}

			// Close popup after a short delay
			setTimeout(() => window.close(), 1000);
		} catch (error) {
			showMessage('Error resetting title: ' + error.message, 'error');
		}
	});

	// Enter key to save
	newTitleInput.addEventListener('keypress', (e) => {
		if (e.key === 'Enter') {
			saveBtn.click();
		}
	});

	// Toggle saved titles list
	toggleListBtn.addEventListener('click', () => {
		listVisible = !listVisible;
		if (listVisible) {
			savedTitlesList.classList.remove('hidden');
			toggleListBtn.textContent = 'Hide List';
			loadSavedTitles();
		} else {
			savedTitlesList.classList.add('hidden');
			toggleListBtn.textContent = 'Show List';
		}
	});

	// Load and display all saved titles
	async function loadSavedTitles() {
		try {
			const allData = await chrome.storage.sync.get(null);
			savedTitlesList.innerHTML = '';

			const entries = Object.entries(allData)
				.filter(([key]) => key.startsWith('data_'))
				.map(([key, value]) => value);

			if (entries.length === 0) {
				savedTitlesList.innerHTML =
					'<p class="no-titles">No saved titles yet.</p>';
				return;
			}

			entries.forEach((data) => {
				const item = document.createElement('div');
				item.className = 'saved-title-item';

				const titleEl = document.createElement('div');
				titleEl.className = 'saved-title';
				const favicon = data.favicon || '🌐';
				titleEl.innerHTML = `<span class="item-favicon">${favicon}</span> ${data.title}`;

				const urlEl = document.createElement('div');
				urlEl.className = 'saved-url';
				urlEl.textContent = data.url;

				const actions = document.createElement('div');
				actions.className = 'saved-actions';

				const visitBtn = document.createElement('button');
				visitBtn.className = 'btn-small btn-visit';
				visitBtn.textContent = 'Visit';
				visitBtn.addEventListener('click', () => {
					chrome.tabs.create({ url: data.url });
				});

				const deleteBtn = document.createElement('button');
				deleteBtn.className = 'btn-small btn-delete';
				deleteBtn.textContent = 'Delete';
				deleteBtn.addEventListener('click', async () => {
					const storageKey = `data_${data.url}`;
					await chrome.storage.sync.remove([storageKey]);
					loadSavedTitles();
					showMessage('Title deleted', 'success');
				});

				actions.appendChild(visitBtn);
				actions.appendChild(deleteBtn);

				item.appendChild(titleEl);
				item.appendChild(urlEl);
				item.appendChild(actions);

				savedTitlesList.appendChild(item);
			});
		} catch (error) {
			savedTitlesList.innerHTML =
				'<p class="error-text">Error loading saved titles</p>';
		}
	}

	// Show message function
	function showMessage(text, type) {
		messageEl.textContent = text;
		messageEl.className = `message ${type}`;
		messageEl.style.display = 'block';

		setTimeout(() => {
			messageEl.style.display = 'none';
		}, 3000);
	}

	// Initialize emoji picker
	function initEmojiPicker() {
		// Organized emoji categories
		const emojiCategories = {
			smileys:
				'😀😃😄😁😆😅🤣😂🙂🙃😉😊😇🥰😍🤩😘😗😚😙🥲😋😛😜🤪😝🤑🤗🤭🤫🤔🤐🤨😐😑😶😏😒🙄😬🤥😌😔😪🤤😴😷🤒🤕🤢🤮🤧🥵🥶🥴😵🤯🤠🥳🥸😎🤓🧐😕😟🙁☹️😮😯😲😳🥺😦😧😨😰😥😢😭😱😖😣😞😓😩😫🥱😤😡😠🤬😈👿💀☠️💩🤡👹👺👻👽👾🤖🎃😺😸😹😻😼😽🙀😿😾',
			hearts: '❤️🧡💛💚💙💜🖤🤍🤎💔❣️💕💞💓💗💖💘💝💟',
			nature: '⭐🌟✨💫⚡🔥💥☀️🌙⭐🌈☁️⛅🌤️⛈️🌩️🌨️❄️☃️⛄',
			food: '🍎🍊🍋🍌🍉🍇🍓🍒🍑🥭🍍🥥🥝🍅🥑🍆🥔🥕🌽🌶️🥒🥬🥦🧄🧅🍄🥜🌰🍞🥐🥖🥨🥯🧀🥚🍳🧈🥞🧇🥓🍗🍖🦴🍔🍟🍕🌭🥪🌮🌯🥙🧆🥘🍝🥫🫕🥗🍿🧂🥡🍱🍘🍙🍚🍛🍜🍲🍥🥮🍢🍡🍧🍨🍦🥧🧁🍰🎂🍮🍭🍬🍫🍩🍪🍯',
			drinks: '🥛☕🍵🧃🥤🧋🍶🍺🍻🥂🍷🥃🍸🍹🧉🍾🧊',
			sports:
				'⚽🏀🏈⚾🥎🎾🏐🏉🥏🎱🏓🏸🏒🏑🥍🏏🥅⛳🪁🏹🎣🤿🥊🥋🎽🛹🛼🛷⛸️🥌🎿⛷️🏂🪂🏋️🤼🤸⛹️🤺🤾🏌️🏇🧘🏊🤽🚣🧗🚵🚴🏆🥇🥈🥉🏅🎖️🏵️🎗️🎫🎟️',
			arts: '🎭🎨🎬🎤🎧🎼🎹🥁🎷🎺🎸🪕🎻🎲♟️🎯🎳🎮🎰🧩',
			vehicles:
				'🚗🚕🚙🚌🚎🏎️🚓🚑🚒🚐🚚🚛🚜🦯🦽🦼🛴🚲🛵🏍️🛺🚨🚔🚍🚘🚖🚡🚠🚟🚃🚋🚞🚝🚄🚅🚈🚂🚆🚇🚊🚉✈️🛫🛬🛩️💺🚁🛰️🚀🛸⚓⛵🚤🛥️🛳️⛴️🚢',
			buildings:
				'🏠🏡🏘️🏚️🏗️🏭🏢🏬🏣🏤🏥🏦🏨🏪🏫🏩💒🏛️⛪🕌🕍🛕🕋⛩️🛤️🛣️🗾🎑🏞️🌅🌄🌠🎇🎆🌇🌆🏙️🌃🌌🌉🌁',
			tech: '⌚📱📲💻⌨️🖥️🖨️🖱️🖲️🕹️🗜️💾💿📀📼📷📸📹🎥📽️🎞️📞☎️📟📠📺📻🎙️🎚️🎛️🧭⏱️⏲️⏰🕰️⌛⏳📡🔋🔌💡🔦🕯️🪔🧯🛢️💸💵💴💶💷💰💳🧾💎⚖️🧰🔧🔨⚒️🛠️⛏️🔩⚙️🧱⛓️🧲🔫💣🧨🪓🔪🗡️⚔️🛡️🚬⚰️⚱️🏺🔮📿🧿💈⚗️🔭🔬🕳️🩹🩺💊💉🩸🧬🦠🧫🧪🌡️🧹🧺🧻🚽🚰🚿🛁🛀🧼🪒🧽🧴🛎️🔑🗝️🚪🪑🛋️🛏️🛌🧸🖼️🛍️🛒🎁🎈🎏🎀🎊🎉🎎🏮🎐🧧',
			office:
				'✉️📩📨📧💌📥📤📦🏷️📪📫📬📭📮📯📜📃📄📑🧾📊📈📉🗒️🗓️📆📅🗑️📇🗃️🗳️🗄️📋📁📂🗂️🗞️📰📓📔📒📕📗📘📙📚📖🔖🧷🔗📎🖇️📐📏🧮📌📍✂️🖊️🖋️✒️🖌️🖍️📝✏️🔍🔎🔏🔐🔒🔓',
			world: '🌍🌎🌏🌐🗺️🗾🧭⛰️🏔️🌋🗻🏕️🏖️🏜️🏝️🏞️',
		};

		// Combine all emojis
		const allEmojis = Object.values(emojiCategories).join('');

		// Use a regex to properly split emojis including those with variation selectors and ZWJ sequences
		const emojiRegex = /\p{Emoji_Presentation}|\p{Emoji}\uFE0F/gu;
		const emojiArray = allEmojis.match(emojiRegex) || [];

		const fragment = document.createDocumentFragment();

		emojiArray.forEach((emoji) => {
			const btn = document.createElement('button');
			btn.className = 'emoji-btn';
			btn.textContent = emoji;
			btn.addEventListener('click', () => {
				selectedEmoji = emoji;
				currentFaviconEl.textContent = emoji;
				emojiPickerEl.classList.add('hidden');
			});
			fragment.appendChild(btn);
		});

		emojiPickerEl.appendChild(fragment);
	}

	// Favicon picker button click handler
	faviconPickerBtn.addEventListener('click', () => {
		emojiPickerEl.classList.toggle('hidden');
	});

	// Clear favicon button
	clearFaviconBtn.addEventListener('click', () => {
		selectedEmoji = '🌐';
		currentFaviconEl.textContent = '🌐';
	});

	// Close emoji picker when clicking outside
	document.addEventListener('click', (e) => {
		if (
			!faviconPickerBtn.contains(e.target) &&
			!emojiPickerEl.contains(e.target) &&
			!emojiPickerEl.classList.contains('hidden')
		) {
			emojiPickerEl.classList.add('hidden');
		}
	});
});
