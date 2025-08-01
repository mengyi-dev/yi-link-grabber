// This script runs in the background and manages the link scraping process.

// This will hold a reference to the port connected to our UI tab, if it's open.
let uiPort = null;

// This listener fires when the UI script (grabber.js) tries to connect.
chrome.runtime.onConnect.addListener((port) => {
  // We only care about connections named "ui".
  if (port.name === 'ui') {
    uiPort = port;
    
    // When the UI tab is closed, the port disconnects. We clean up our reference.
    port.onDisconnect.addListener(() => {
      uiPort = null;
    });

    // Immediately after connecting, we check storage for any existing data
    // and send it to the UI. This handles cases where the UI opens after
    // the data is already fetched.
    chrome.storage.local.get(['status', 'links', 'sourceTab', 'errorMessage']).then(data => {
        if (uiPort && data) {
            uiPort.postMessage(data);
        }
    });
  }
});

// A helper function to send a message to the UI, if it's connected.
function sendUpdateToUI(data) {
  if (uiPort) {
    uiPort.postMessage(data);
  }
}

// This is the main function that runs when you click the extension icon.
async function scrapeLinksFromTab(tab) {
    // First, check if the tab has a valid URL we can scrape.
    if (!tab.url || !tab.url.startsWith('http')) {
        const errorState = { status: 'error', errorMessage: 'This is not a scrapable web page.' };
        await chrome.storage.local.set(errorState);
        await chrome.tabs.create({ url: 'grabber.html' });
        return;
    }

    // Set the status to 'loading' so the UI shows the loading screen.
    const loadingState = {
        links: [],
        sourceTab: { url: tab.url, title: tab.title },
        status: 'loading'
    };
    await chrome.storage.local.set(loadingState);

    // Open our UI in a new tab.
    await chrome.tabs.create({ url: 'grabber.html' });

    // Now, inject the content script to get the links.
    try {
        const injectionResults = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['content.js'],
        });

        // The result from the content script is in the 'result' property.
        const links = (injectionResults && injectionResults[0] && injectionResults[0].result) || [];
        const completeState = { links: links, status: 'complete' };
        
        // Store the final results and send them directly to the UI.
        await chrome.storage.local.set(completeState);
        sendUpdateToUI(completeState);

    } catch (e) {
        // If scraping fails (e.g., on a protected page), show an error.
        console.error(`Failed to inject script into tab ${tab.id}: ${e}`);
        const errorState = { status: 'error', errorMessage: 'This page is protected by browser security and cannot be scraped.' };
        await chrome.storage.local.set(errorState);
        sendUpdateToUI(errorState);
    }
}

// Attach our main function to the extension icon's click event.
chrome.action.onClicked.addListener(scrapeLinksFromTab);