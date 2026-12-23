"use strict";

// The same class IDs are used for the selector, storage, and registration.
const classes = [
  { id: "gentle", name: "Gentle yoga", description: "Slow movements and simple poses for beginners.", schedule: "Monday and Wednesday mornings" },
  { id: "vinyasa", name: "Vinyasa flow", description: "Connect movement with breathing at a steady pace.", schedule: "Tuesday and Thursday evenings" },
  { id: "restorative", name: "Restorative yoga", description: "Use supported poses and quiet time to unwind.", schedule: "Saturday mornings" }
];
const preferenceKey = "riverbend.classPreference";

function findClass(id) {
  return classes.find(item => item.id === id);
}

function loadPreference() {
  try {
    return localStorage.getItem(preferenceKey) || "";
  } catch (error) {
    return "";
  }
}

function savePreference(id) {
  try {
    if (id) localStorage.setItem(preferenceKey, id);
    else localStorage.removeItem(preferenceKey);
    return true;
  } catch (error) {
    return false;
  }
}

function renderClass(id) {
  const selected = findClass(id);
  document.querySelector("#result-title").textContent = selected ? selected.name : "Choose a class to see details";
  document.querySelector("#result-description").textContent = selected ? selected.description : "Find the right option for your experience and schedule.";
  const schedule = document.querySelector("#result-schedule");
  schedule.hidden = !selected;
  schedule.textContent = selected ? "Schedule: " + selected.schedule : "";
  document.querySelector("#registration-link").hidden = !selected;
}

function initClassFinder() {
  const finder = document.querySelector("#class-finder");
  if (!finder) return;
  const choice = document.querySelector("#class-choice");
  const status = document.querySelector("#preference-status");

  classes.forEach(item => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.name;
    choice.appendChild(option);
  });

  const saved = findClass(loadPreference());
  if (saved) {
    choice.value = saved.id;
    status.textContent = "Saved preference: " + saved.name + ".";
  }
  renderClass(choice.value);
  finder.hidden = false;

  function updateChoice() {
    const selected = findClass(choice.value);
    renderClass(choice.value);
    const stored = savePreference(choice.value);
    status.textContent = stored
      ? (selected ? "Saved preference: " + selected.name + "." : "Preference cleared.")
      : "Browser storage is unavailable. Your selection is only available on this page.";
    // The query parameter lets registration receive the selection when storage is unavailable.
    document.querySelector("#registration-link").href = selected
      ? "events.html?class=" + encodeURIComponent(selected.id) : "events.html";
  }

  if (saved) document.querySelector("#registration-link").href = "events.html?class=" + encodeURIComponent(saved.id);
  choice.addEventListener("change", updateChoice);
  document.querySelector("#clear-choice").addEventListener("click", () => {
    choice.value = "";
    updateChoice();
    choice.focus();
  });
}

// Return a specific message for each field that needs correction.
function validationMessage(field, form) {
  const value = field.value.trim();
  if (field.required && !value) {
    const messages = { name: "Enter your name.", email: "Enter your email address.", method: "Choose a contact method.", interest: "Choose a class or workshop.", level: "Choose your experience level." };
    return messages[field.id] || "Complete this required field.";
  }
  if (field.id === "name" && value.length < 2) return "Enter at least 2 characters for your name.";
  if (field.id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address, such as name@example.com.";
  if (field.id === "phone") {
    if (form.elements.method.value === "phone" && !value) return "Enter a phone number for phone contact.";
    if (value && (!/^[+\d().\s-]+$/.test(value) || value.replace(/\D/g, "").length < 7 || value.replace(/\D/g, "").length > 15)) return "Enter a phone number with 7 to 15 digits.";
  }
  if (field.id === "message" && field.value.length > 1000) return "Keep your message to 1,000 characters or fewer.";
  return "";
}

function showFieldError(field, message) {
  const errorId = field.id + "-error";
  let error = document.getElementById(errorId);
  if (!error) {
    error = document.createElement("span");
    error.id = errorId;
    error.className = "field-error";
    field.insertAdjacentElement("afterend", error);
    field.setAttribute("aria-describedby", errorId);
  }
  error.textContent = message;
  error.hidden = !message;
  if (message) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
  return !message;
}

function initRegistration() {
  const form = document.querySelector("#registration-form");
  if (!form) return;
  const status = document.querySelector("#form-status");
  const note = document.querySelector("#saved-interest-note");
  const query = new URLSearchParams(location.search).get("class");
  const saved = findClass(query) || findClass(loadPreference());
  if (saved) {
    form.elements.interest.value = saved.id;
    note.textContent = "Your preferred class, " + saved.name + ", has been selected. You can change it below.";
    note.hidden = false;
  }

  // Browser native validation stays enabled when JavaScript is unavailable.
  // With JavaScript, custom near-field messages replace browser popups.
  form.noValidate = true;
  const fields = Array.from(form.querySelectorAll("input, select, textarea"));
  function validateField(field) {
    return showFieldError(field, validationMessage(field, form));
  }

  fields.forEach(field => {
    const recheck = () => {
      if (field.hasAttribute("aria-invalid")) validateField(field);
      if (field.id === "method" && form.elements.phone.hasAttribute("aria-invalid")) validateField(form.elements.phone);
      if (!status.hidden) status.hidden = true;
    };
    field.addEventListener("input", recheck);
    field.addEventListener("change", recheck);
  });

  form.addEventListener("submit", event => {
    event.preventDefault(); // This static site does not transmit personal details.
    const invalid = fields.filter(field => !validateField(field));
    status.hidden = false;
    if (invalid.length) {
      status.textContent = "Please correct the highlighted fields before continuing.";
      invalid[0].focus();
      return;
    }
    status.textContent = "Your information passed validation. This is a practice form; no registration was sent.";
  });
}

initClassFinder();
initRegistration();
