chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "fill_form") {
    fillFormSmart(request.data);
    sendResponse({ status: "start" });
  }
});

async function fillFormSmart(data) {
  console.log("🚀 Starting Auto-Fill with File Uploads...");

  // 1. FILL TEXT FIELDS
  const textFields = {
    "firstName": "firstName",
    "lastName": "lastName",
    "email": "userEmail",
    "mobile": "userNumber",
    "address": "currentAddress"
  };

  for (const [key, id] of Object.entries(textFields)) {
    if (data[key]) {
      let field = document.getElementById(id);
      if (field) {
        setTextValue(field, data[key]);
        markAsSuccess(field);
      }
    }
  }

  // 2. GENDER
  if (data.gender) clickLabelByText(data.gender);

  // 3. HOBBIES
  if (data.hobbies && Array.isArray(data.hobbies)) {
    for (let hobby of data.hobbies) clickLabelByText(hobby);
  }

  // 4. DROPDOWNS (State/City)
  if (data.state) await fillReactSelect("react-select-3-input", data.state);
  if (data.city) await fillReactSelect("react-select-4-input", data.city);

  // 5. AUTO-UPLOAD FILES (The Base64 Method)
  // We handle Photo AND Signature here
  if (data.photoBase64) {
    uploadFile("uploadPicture", data.photoBase64, "student_photo.jpg");
  }
  // Add signature logic if you have the ID (e.g., 'uploadSignature')
  if (data.signatureBase64) {
    uploadFile("uploadSignature", data.signatureBase64, "student_sign.jpg");
  }

  // 6. CAPTCHA HIGHLIGHTER
  highlightCaptcha();

  console.log("✅ Auto-Fill Complete");
}

// --- HELPER FUNCTIONS (Keep these outside the main function) ---

function uploadFile(inputId, base64String, fileName) {
  let fileInput = document.getElementById(inputId);
  if (!fileInput) {
    console.warn("File input not found for:", inputId);
    return;
  }

  try {
    // Convert Base64 to Blob
    const byteCharacters = atob(base64String.split(',')[1]);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'image/jpeg' });

    // Create Ghost File
    const file = new File([blob], fileName, { type: 'image/jpeg' });

    // Inject File
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file);
    fileInput.files = dataTransfer.files;

    // Trigger Events
    fileInput.dispatchEvent(new Event('change', { bubbles: true }));
    fileInput.dispatchEvent(new Event('input', { bubbles: true }));

    // Visual Success
    fileInput.style.border = "2px solid #28a745"; // Green
    console.log(`✅ Uploaded ${fileName}`);

  } catch (e) {
    console.error("Base64 Error:", e);
  }
}

function markAsSuccess(element) {
  element.style.border = "2px solid #28a745";
  element.style.backgroundColor = "#e8f5e9";
}

function setTextValue(element, value) {
  let lastValue = element.value;
  element.value = value;
  let event = new Event("input", { bubbles: true });
  let tracker = element._valueTracker;
  if (tracker) tracker.setValue(lastValue);
  element.dispatchEvent(event);
  element.dispatchEvent(new Event("change", { bubbles: true }));
}

function clickLabelByText(searchText) {
  let labels = document.getElementsByTagName("label");
  for (let label of labels) {
    if (label.innerText.includes(searchText)) {
      label.click();
      label.style.color = "#28a745";
      label.style.fontWeight = "bold";
    }
  }
}

async function fillReactSelect(inputId, value) {
  let field = document.getElementById(inputId);
  if (!field) return;
  field.focus();
  field.value = value;
  field.dispatchEvent(new Event("input", { bubbles: true }));
  await sleep(1000); 
  field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  let container = field.closest('[class*="-container"]'); 
  if(container) container.style.border = "2px solid #28a745";
}

function highlightCaptcha() {
  let inputs = document.getElementsByTagName("input");
  for(let input of inputs) {
    let id = input.id.toLowerCase();
    let placeholder = (input.placeholder || "").toLowerCase();
    if(id.includes("captcha") || placeholder.includes("captcha") || id.includes("pin")) {
       input.style.border = "4px solid #ffc107"; // Yellow
       input.style.backgroundColor = "#fff3cd";
       input.placeholder = "SOLVE ME FIRST!";
    }
  }
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }