// Toolbar click → tell the content script to toggle the transcript panel.
chrome.action.onClicked.addListener((tab) => {
  if (!tab.id || !/^https:\/\/www\.youtube\.com\//.test(tab.url || '')) return;
  chrome.tabs.sendMessage(tab.id, { type: 'YTT_TOGGLE' }).catch(() => {});
});
