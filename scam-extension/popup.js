document.addEventListener('DOMContentLoaded', () => {
  const scanBtn = document.getElementById('scanBtn');
  const messageInput = document.getElementById('messageInput');
  const loading = document.getElementById('loading');
  const resultCard = document.getElementById('resultCard');
  const resultTitle = document.getElementById('resultTitle');
  const score = document.getElementById('score');
  const reasonsList = document.getElementById('reasonsList');

  // Try to get selected text from active tab
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.scripting.executeScript(
      {
        target: { tabId: tabs[0].id },
        function: () => window.getSelection().toString()
      },
      (results) => {
        if (results && results[0] && results[0].result) {
          messageInput.value = results[0].result;
        }
      }
    );
  });

  scanBtn.addEventListener('click', async () => {
    const text = messageInput.value.trim();
    if (!text) return;

    scanBtn.disabled = true;
    loading.classList.remove('hidden');
    resultCard.classList.add('hidden');

    try {
      const response = await fetch('http://localhost:5000/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: text, language: 'English' })
      });

      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error || 'Failed to analyze');

      resultCard.className = data.isScam ? 'scam' : 'safe';
      resultTitle.textContent = data.isScam ? '⚠️ Scam Detected' : '✅ Safe';
      score.innerHTML = `Fraud Score: <strong>${data.fraudScore}/100</strong>`;
      
      reasonsList.innerHTML = '';
      if (data.reasons && data.reasons.length > 0) {
        data.reasons.forEach(reason => {
          const li = document.createElement('li');
          li.textContent = reason;
          reasonsList.appendChild(li);
        });
      }
      
      resultCard.classList.remove('hidden');
    } catch (err) {
      alert('Error analyzing text: ' + err.message);
    } finally {
      scanBtn.disabled = false;
      loading.classList.add('hidden');
    }
  });
});
