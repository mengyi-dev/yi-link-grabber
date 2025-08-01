document.addEventListener('DOMContentLoaded', () => {
    // --- Helper to safely get DOM elements ---
    const getElement = (id) => {
        const el = document.getElementById(id);
        if (!el) {
            console.warn(`Yi Link Grabber: DOM element with id "${id}" was not found. Check that grabber.html is up to date.`);
        }
        return el;
    }

    // --- DOM Elements ---
    const linksContainer = getElement('links-container');
    const linkCountEl = getElement('link-count');
    const sourceUrlEl = getElement('source-url');
    const searchInput = getElement('search-input');
    const uniqueToggle = getElement('unique-toggle');
    const externalToggle = getElement('external-toggle');
    const groupToggle = getElement('group-toggle');
    const copyAllBtn = getElement('copy-all-btn');
    const downloadBtn = getElement('download-btn'); // New download button
    const messageOverlay = getElement('loading');
    const spinner = messageOverlay ? messageOverlay.querySelector('.spinner') : null;
    const messageText = messageOverlay ? messageOverlay.querySelector('.loading-text') : null;
    const messageSubtext = messageOverlay ? messageOverlay.querySelector('.loading-subtext') : null;

    // --- State ---
    let allLinks = [];
    let currentPageOrigin = '';

    // --- Helper to show messages ---
    const showMessage = (text, subtext = '', showSpinner = true) => {
        if (!messageOverlay) return; 

        if (messageText) messageText.textContent = text;
        if (messageSubtext) messageSubtext.textContent = subtext;
        if (spinner) {
            spinner.style.display = showSpinner ? 'block' : 'none';
        }
        messageOverlay.style.display = 'flex';
    };

    const hideMessage = () => {
        if (messageOverlay) {
            messageOverlay.style.display = 'none';
        }
    };
    
    // --- Main UI Update Function ---
    const updateUI = (data) => {
        if (!data) return;

        if (data.sourceTab && data.sourceTab.url) {
            try {
                currentPageOrigin = new URL(data.sourceTab.url).origin;
                if (sourceUrlEl) {
                    sourceUrlEl.textContent = data.sourceTab.title || new URL(data.sourceTab.url).hostname;
                    sourceUrlEl.href = data.sourceTab.url;
                }
            } catch(e) {
                console.error("Invalid source tab URL", e);
                if(sourceUrlEl) sourceUrlEl.textContent = "Invalid URL";
            }
        }

        switch (data.status) {
            case 'loading':
                showMessage('Grabbing links...', 'Please wait a moment.');
                break;
            case 'error':
                showMessage(data.errorMessage || 'An unknown error occurred.', '', false);
                break;
            case 'complete':
                hideMessage();
                allLinks = data.links || [];
                renderLinks();
                break;
        }
    };

    // --- Rendering Logic ---
    const renderLinks = () => {
        if (!linksContainer) return;

        let linksToRender = [...allLinks];
        if (uniqueToggle && uniqueToggle.checked) linksToRender = [...new Set(linksToRender)];
        if (externalToggle && externalToggle.checked) {
            linksToRender = linksToRender.filter(link => {
                try { return new URL(link).origin !== currentPageOrigin; } catch (e) { return false; }
            });
        }
        if (searchInput && searchInput.value) {
            const searchTerm = searchInput.value.toLowerCase();
            linksToRender = linksToRender.filter(link => link.toLowerCase().includes(searchTerm));
        }

        linksContainer.innerHTML = ''; 

        if (linksToRender.length === 0) {
            const row = linksContainer.insertRow();
            const cell = row.insertCell();
            cell.colSpan = 3;
            cell.style.textAlign = 'center';
            cell.style.padding = '2rem';
            cell.textContent = 'No links found matching your criteria.';
        } else {
            linksToRender.forEach((link, index) => {
                const row = linksContainer.insertRow();
                row.innerHTML = `
                    <td style="color: #6b7280;">${index + 1}</td>
                    <td><a href="${link}" target="_blank" title="${link}">${link}</a></td>
                    <td class="copy-icon-cell">
                        <button class="copy-icon" title="Copy link">
                            <svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                        </button>
                    </td>
                `;
                row.querySelector('.copy-icon').addEventListener('click', (e) => {
                    e.stopPropagation();
                    copyToClipboard(link, e.currentTarget);
                });
            });
        }
        
        if (linkCountEl) linkCountEl.textContent = `${linksToRender.length} links shown`;
        if (copyAllBtn) copyAllBtn.disabled = linksToRender.length === 0;
        if (downloadBtn) downloadBtn.disabled = linksToRender.length === 0; // Disable download button if no links
        savePreferences();
    };
    
    // --- Helper Functions ---
    const copyToClipboard = (text, element) => {
        navigator.clipboard.writeText(text).then(() => {
            if (!element) return;
            const originalIcon = element.innerHTML;
            element.innerHTML = `<svg class="icon icon-success" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
            setTimeout(() => { element.innerHTML = originalIcon; }, 1500);
        });
    };

    const savePreferences = () => {
        if (!uniqueToggle || !externalToggle) return;
        chrome.storage.local.set({ preferences: { unique: uniqueToggle.checked, external: externalToggle.checked } });
    };

    const loadPreferences = async () => {
        const { preferences } = await chrome.storage.local.get('preferences');
        if (preferences && uniqueToggle && externalToggle) {
            uniqueToggle.checked = preferences.unique ?? true;
            externalToggle.checked = preferences.external ?? false;
        }
    };

    // --- Event Listeners ---
    [uniqueToggle, externalToggle, searchInput].forEach(el => {
        if (el) el.addEventListener('input', renderLinks);
    });

    if (copyAllBtn) {
        copyAllBtn.addEventListener('click', () => {
            if (!linksContainer) return;
            const linksToCopy = Array.from(linksContainer.querySelectorAll('a')).map(a => a.href).join('\n');
            if (linksToCopy) {
                copyToClipboard(linksToCopy, null); // Simplified call
                const btnSpan = copyAllBtn.querySelector('span');
                if (btnSpan) {
                    const originalText = btnSpan.textContent;
                    btnSpan.textContent = 'Copied!';
                    setTimeout(() => { btnSpan.textContent = originalText; }, 2000);
                }
            }
        });
    }

    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            if (!linksContainer) return;

            // 1. Get visible links
            const linksToDownload = Array.from(linksContainer.querySelectorAll('a')).map(a => a.href).join('\n');
            if (!linksToDownload) return;

            // 2. Create a blob
            const blob = new Blob([linksToDownload], { type: 'text/plain' });

            // 3. Create a temporary link element to trigger the download
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'links.txt';
            document.body.appendChild(a);
            a.click();

            // 4. Clean up
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        });
    }

    // --- Initialization ---
    const initialize = async () => {
        await loadPreferences();
        const port = chrome.runtime.connect({ name: "ui" });
        port.onMessage.addListener((data) => {
            updateUI(data);
        });
    };

    initialize();
});