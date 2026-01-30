document.getElementById("fillBtn").addEventListener("click", async () => {
  const jsonInput = document.getElementById("jsonInput").value;
  const statusDiv = document.getElementById("status");

  // 1. Get the Active Tab
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  // Safety Check: Don't run on Chrome settings pages
  if (tab.url.startsWith("chrome://")) {
    statusDiv.innerText = "Error: Can't run on browser settings pages!";
    statusDiv.style.color = "red";
    return;
  }

  try {
    const studentData = JSON.parse(jsonInput);

    // 2. Try sending the message first
    try {
      await sendMessageToTab(tab.id, studentData);
      statusDiv.innerText = "Form filled successfully!";
      statusDiv.style.color = "green";
    } catch (error) {
      // 3. If it fails (Receiving end does not exist), inject the script manually
      console.log("Script not found. Injecting now...");
      statusDiv.innerText = "Injecting script... Click again!";
      
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content.js"]
      });

      // Retry sending the message after injection
      setTimeout(async () => {
        await sendMessageToTab(tab.id, studentData);
        statusDiv.innerText = "Form filled (after injection)!";
        statusDiv.style.color = "green";
      }, 500);
    }

  } catch (e) {
    statusDiv.innerText = "Invalid JSON or Connection Error!";
    console.error(e);
    statusDiv.style.color = "red";
  }
});

// Helper function to keep code clean
function sendMessageToTab(tabId, data) {
  return new Promise((resolve, reject) => {
    chrome.tabs.sendMessage(tabId, { action: "fill_form", data: data }, (response) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve(response);
      }
    });
  });
}