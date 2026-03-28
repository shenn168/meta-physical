// ============================================
// BACKGROUND SERVICE WORKER — FIXED
// sidePanel.open() is ONLY called from
// user-gesture contexts (contextMenus.onClicked)
// ============================================

chrome.runtime.onInstalled.addListener(function () {
  chrome.contextMenus.create({
    id: "nde-sde-search",
    title: 'Search NDE/SDE Explorer for "%s"',
    contexts: ["selection"]
  });
  console.log("NDE/SDE Explorer installed.");
});

// Context menu click IS a valid user gesture
chrome.contextMenus.onClicked.addListener(function (info, tab) {
  if (info.menuItemId === "nde-sde-search" && info.selectionText && tab && tab.id) {
    // This is a direct user gesture — sidePanel.open() is allowed here
    chrome.sidePanel.open({ tabId: tab.id }).then(function () {
      // Delay briefly to let side panel initialize
      setTimeout(function () {
        chrome.runtime.sendMessage({
          action: "searchFromContext",
          query: info.selectionText
        }).catch(function () {
          // Side panel might not have listener ready yet, ignore
        });
      }, 800);
    }).catch(function (err) {
      console.error("Failed to open side panel from context menu:", err);
    });
  }
});

// Message handling — NO sidePanel.open() here
chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  if (msg.action === "ndeTermsDetected") {
    console.log("NDE terms detected on:", msg.url, msg.terms);
    sendResponse({ received: true });
    return false;
  }

  if (msg.action === "getActiveTabId") {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      if (tabs && tabs.length > 0) {
        sendResponse({ tabId: tabs[0].id });
      } else {
        sendResponse({ tabId: null });
      }
    });
    return true; // keep channel open for async response
  }

  if (msg.action === "relayToSidePanel") {
    // Forward a message to side panel (if open)
    chrome.runtime.sendMessage(msg.payload).catch(function () {
      // Side panel not listening — ignore
    });
    sendResponse({ relayed: true });
    return false;
  }

  return false;
});

// Do NOT set openPanelOnActionClick — we use a popup
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: false })
  .catch(function (err) {
    console.error("Side panel behavior error:", err);
  });