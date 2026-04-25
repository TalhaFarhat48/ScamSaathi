// Create context menu on installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "scamsaathi-analyze",
    title: "Analyze with ScamSaathi AI",
    contexts: ["selection"]
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "scamsaathi-analyze" && info.selectionText) {
    // Open a popup window or send a message
    // Note: Chrome extension context menu can't directly open the default popup.
    // Instead, we will store the selected text and open a small injected UI or a new window.
    
    // For simplicity, we create a small window with the text pre-filled in a URL param,
    // or just inject an alert. We'll do an API call from background and alert the result.
    
    analyzeTextInBackground(info.selectionText, tab.id);
  }
});

async function analyzeTextInBackground(text, tabId) {
  try {
    const response = await fetch('http://localhost:5000/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, language: 'English' })
    });
    
    const data = await response.json();
    
    let resultMessage = `ScamSaathi AI Analysis:\n`;
    resultMessage += `Status: ${data.isScam ? '⚠️ SCAM DETECTED' : '✅ SAFE'}\n`;
    resultMessage += `Fraud Score: ${data.fraudScore}%\n\n`;
    
    if (data.reasons && data.reasons.length > 0) {
      resultMessage += `Reasons:\n- ${data.reasons.join('\n- ')}`;
    }
    
    // Inject the alert into the page so user can see it
    chrome.scripting.executeScript({
      target: { tabId: tabId },
      func: (msg) => alert(msg),
      args: [resultMessage]
    });

  } catch (err) {
    chrome.scripting.executeScript({
      target: { tabId: tabId },
      func: (msg) => alert(msg),
      args: [`ScamSaathi Error: Could not connect to local server. Make sure it is running on port 5000.\nDetails: ${err.message}`]
    });
  }
}
