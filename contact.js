// ===== DOM elements =====
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const confirmCheck = document.getElementById("confirm");
const sendBtn = document.getElementById("sendBtn");
const nameError = document.getElementById("nameError");
const emailError = document.getElementById("emailError");
const formMessage = document.getElementById("formMessage");

// ===== Enable button only when checkbox checked =====
confirmCheck.addEventListener("change", () => {
  sendBtn.disabled = !confirmCheck.checked;
});

// ===== Validate form on submit =====
document.getElementById("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();

  let valid = true;
  nameError.textContent = "";
  emailError.textContent = "";
  formMessage.textContent = "";

  const nameValue = nameInput.value.trim();
  const emailValue = emailInput.value.trim();

  // Validate Name (no numbers)
  if (!/^[A-Za-z\s]+$/.test(nameValue)) {
    nameError.textContent = "Name must contain only letters.";
    valid = false;
  }

// Validate Email (must include @ and a dot after @)
if (!emailValue.includes("@")) {
  emailError.textContent = "Email must include '@' symbol.";
  valid = false;
} else {
  const domainPart = emailValue.split("@")[1];
  if (!domainPart || !domainPart.includes(".")) {
    emailError.textContent = "Email must include a dot ('.') after '@'.";
    valid = false;
  }
}


  // Validate checkbox again
  if (!confirmCheck.checked) {
    valid = false;
  }

  if (valid) {
    formMessage.style.color = "green";
    formMessage.textContent = "Form submitted successfully!";
    document.getElementById("contactForm").reset();
    sendBtn.disabled = true; // disable again after send
  } else {
    formMessage.style.color = "red";
    formMessage.textContent = "Please correct the errors above.";
  }
});
