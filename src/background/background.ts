// Service Worker - Handle Chrome Storage and Messaging
// Self-contained with no external imports to avoid module errors

// Get data from Chrome Storage
function getStorageData(keys: string[]): Promise<any> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get(keys, (result) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve(result);
      }
    });
  });
}

// Save data to Chrome Storage
function saveStorageData(data: any): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set(data, () => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve();
      }
    });
  });
}

// Handle messages from popup and content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_WEBSITE_DATA') {
    getStorageData(['websiteData']).then((data: any) => {
      sendResponse(data.websiteData || null);
    }).catch((error: any) => {
      sendResponse({ error: error.message });
    });
    return true;
  }

  if (message.type === 'SAVE_WEBSITE_DATA') {
    saveStorageData({ websiteData: message.data }).then(() => {
      sendResponse({ success: true });
    }).catch((error: any) => {
      sendResponse({ error: error.message });
    });
    return true;
  }
});

// Handle installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('RouteFlow AI installed');
  }
});
