const STORAGE_KEYS = {
  SKILLS: "womensSkillSwap.skills",
  REQUESTS: "womensSkillSwap.requests",
};

const CATEGORY_EMOJI = {
  Tech: "💻",
  Art: "🎨",
  Cooking: "🍳",
  Music: "🎵",
  Languages: "🌍",
  Other: "✨",
};

const skillsGrid = document.querySelector("#skills-grid");
const emptyStateEl = document.querySelector("#empty-state");
const searchInput = document.querySelector("#search-input");
const categoryFilter = document.querySelector("#category-filter");
const sortSelect = document.querySelector("#sort-select");
const offerForm = document.querySelector("#offer-form");
const descriptionTextarea = document.querySelector("#skill-description");
const descriptionCount = document.querySelector("#description-count");
const offerFeedback = document.querySelector("#offer-feedback");

const requestModal = document.querySelector("#request-modal");
const requestModalSkill = document.querySelector("#request-modal-skill");
const requestForm = document.querySelector("#request-form");
const requesterNameInput = document.querySelector("#requester-name");
const requestMessageInput = document.querySelector("#request-message");
const requestFeedback = document.querySelector("#request-feedback");

const navButtons = document.querySelectorAll("[data-scroll-to]");

let skills = [];
let currentSkillForRequest = null;

function loadSkills() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.SKILLS);
    if (!raw) {
      return getSeedSkills();
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return getSeedSkills();
    return parsed;
  } catch (e) {
    console.error("Failed to load skills from storage", e);
    return getSeedSkills();
  }
}

function saveSkills() {
  try {
    window.localStorage.setItem(STORAGE_KEYS.SKILLS, JSON.stringify(skills));
  } catch (e) {
    console.error("Failed to save skills", e);
  }
}

function getSeedSkills() {
  const now = Date.now();
  return [
    {
      id: "seed-1",
      name: "Intro to Web Development",
      category: "Tech",
      userName: "Jane (she/her)",
      description: "Learn to build cute, responsive websites with HTML, CSS, and JS from scratch.",
      contact: "@jane.codes",
      createdAt: now - 1000 * 60 * 60 * 24 * 2,
    },
    {
      id: "seed-2",
      name: "Watercolor for Beginners",
      category: "Art",
      userName: "Ananya",
      description: "Soft florals, color blending, and simple compositions to get you started.",
      contact: "@paint.with.ana",
      createdAt: now - 1000 * 60 * 60 * 5,
    },
    {
      id: "seed-3",
      name: "Comfort Cooking: One-Pot Meals",
      category: "Cooking",
      userName: "Maya",
      description: "Wholesome and budget-friendly one-pot recipes for busy weekdays.",
      contact: "maya.cooks@example.com",
      createdAt: now - 1000 * 60 * 60 * 24 * 3,
    },
    {
      id: "seed-4",
      name: "Beginner Guitar Jam",
      category: "Music",
      userName: "Lina",
      description: "Learn chords, strumming patterns, and 2–3 easy songs in a friendly jam.",
      contact: "@linastrings",
      createdAt: now - 1000 * 60 * 60 * 8,
    },
    {
      id: "seed-5",
      name: "Conversational Spanish Circle",
      category: "Languages",
      userName: "Carla",
      description: "Practice everyday Spanish with focus on confidence, not perfection.",
      contact: "@hola.carla",
      createdAt: now - 1000 * 60 * 60 * 36,
    },
  ];
}

function renderSkills() {
  const query = (searchInput.value || "").toLowerCase().trim();
  const category = categoryFilter.value || "all";
  const sortBy = sortSelect.value || "recent";

  let filtered = skills.slice();

  if (category !== "all") {
    filtered = filtered.filter((s) => s.category === category);
  }

  if (query) {
    filtered = filtered.filter((s) => {
      const haystack = `${s.name} ${s.description} ${s.userName}`.toLowerCase();
      return haystack.includes(query);
    });
  }

  if (sortBy === "recent") {
    filtered.sort((a, b) => b.createdAt - a.createdAt);
  } else if (sortBy === "name") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  skillsGrid.innerHTML = "";

  if (!filtered.length) {
    emptyStateEl.classList.remove("hidden");
    return;
  }

  emptyStateEl.classList.add("hidden");

  filtered.forEach((skill) => {
    const card = document.createElement("article");
    card.className = "card skill-card";
    card.innerHTML = `
      <div class="skill-card-header">
        <h3 class="skill-title">${escapeHtml(skill.name)}</h3>
        <span class="skill-chip">
          ${CATEGORY_EMOJI[skill.category] || "✨"}
          ${escapeHtml(skill.category)}
        </span>
      </div>
      <div class="skill-meta">
        Offered by <strong>${escapeHtml(skill.userName)}</strong>
      </div>
      <p class="skill-description">
        ${escapeHtml(skill.description)}
      </p>
      <div class="skill-footer">
        <span class="contact-tag">${escapeHtml(skill.contact)}</span>
        <button class="skill-request-btn" data-skill-id="${skill.id}">
          Request to Learn
        </button>
      </div>
    `;
    skillsGrid.appendChild(card);
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function handleOfferSubmit(event) {
  event.preventDefault();
  offerFeedback.textContent = "";
  offerFeedback.classList.remove("success", "error");

  const userName = offerForm.userName.value.trim();
  const skillName = offerForm.skillName.value.trim();
  const category = offerForm.category.value;
  const description = offerForm.description.value.trim();
  const contact = offerForm.contact.value.trim();

  if (!userName || !skillName || !category || !description || !contact) {
    offerFeedback.textContent = "Please fill in all required fields.";
    offerFeedback.classList.add("error");
    return;
  }

  if (description.length > 160) {
    offerFeedback.textContent = "Description is too long (max 160 characters).";
    offerFeedback.classList.add("error");
    return;
  }

  const newSkill = {
    id: `skill-${Date.now()}`,
    name: skillName,
    category,
    userName,
    description,
    contact,
    createdAt: Date.now(),
  };

  skills.push(newSkill);
  saveSkills();
  renderSkills();

  offerForm.reset();
  updateDescriptionCount();

  offerFeedback.textContent = "Your skill has been added to the dashboard! 🎉";
  offerFeedback.classList.add("success");
}

function updateDescriptionCount() {
  const max = descriptionTextarea.maxLength || 160;
  const current = descriptionTextarea.value.length;
  if (descriptionCount) {
    descriptionCount.textContent = `${current} / ${max}`;
  }
}

function openRequestModal(skillId) {
  const skill = skills.find((s) => s.id === skillId);
  if (!skill) return;
  currentSkillForRequest = skill;
  requestModalSkill.textContent = `${CATEGORY_EMOJI[skill.category] || "✨"} ${skill.name} · Offered by ${skill.userName}`;
  requestFeedback.textContent = "";
  requestFeedback.classList.remove("success", "error");
  requestForm.reset();

  requestModal.classList.remove("hidden");
  requestModal.setAttribute("aria-hidden", "false");
  requesterNameInput.focus();
}

function closeRequestModal() {
  requestModal.classList.add("hidden");
  requestModal.setAttribute("aria-hidden", "true");
  currentSkillForRequest = null;
}

function handleRequestSubmit(event) {
  event.preventDefault();
  requestFeedback.textContent = "";
  requestFeedback.classList.remove("success", "error");

  const requesterName = requesterNameInput.value.trim();
  const message = requestMessageInput.value.trim();

  if (!currentSkillForRequest) {
    requestFeedback.textContent = "Something went wrong. Please close and try again.";
    requestFeedback.classList.add("error");
    return;
  }

  if (!requesterName || !message) {
    requestFeedback.textContent = "Please fill in your name and a short message.";
    requestFeedback.classList.add("error");
    return;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.REQUESTS);
    const existing = raw ? JSON.parse(raw) : [];
    const requests = Array.isArray(existing) ? existing : [];
    requests.push({
      id: `req-${Date.now()}`,
      skillId: currentSkillForRequest.id,
      skillName: currentSkillForRequest.name,
      toUser: currentSkillForRequest.userName,
      requesterName,
      message,
      createdAt: Date.now(),
    });
    window.localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests));
  } catch (e) {
    console.error("Failed to log request", e);
  }

  requestFeedback.textContent = "Your request was sent! The mentor can reach you via their contact info.";
  requestFeedback.classList.add("success");

  setTimeout(() => {
    closeRequestModal();
  }, 1400);
}

function handleSkillsGridClick(event) {
  const button = event.target.closest(".skill-request-btn");
  if (!button) return;
  const skillId = button.getAttribute("data-skill-id");
  if (!skillId) return;
  openRequestModal(skillId);
}

function handleNavClick(event) {
  const targetId = event.currentTarget.getAttribute("data-scroll-to");
  if (!targetId) return;
  const el = document.querySelector(targetId);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function handleModalClick(event) {
  if (event.target.matches("[data-close-modal]")) {
    closeRequestModal();
  }
}

function handleKeydown(event) {
  if (event.key === "Escape" && !requestModal.classList.contains("hidden")) {
    closeRequestModal();
  }
}

function init() {
  skills = loadSkills();
  renderSkills();
  updateDescriptionCount();

  searchInput.addEventListener("input", renderSkills);
  categoryFilter.addEventListener("change", renderSkills);
  sortSelect.addEventListener("change", renderSkills);

  offerForm.addEventListener("submit", handleOfferSubmit);
  descriptionTextarea.addEventListener("input", updateDescriptionCount);

  skillsGrid.addEventListener("click", handleSkillsGridClick);

  navButtons.forEach((btn) => {
    btn.addEventListener("click", handleNavClick);
  });

  requestForm.addEventListener("submit", handleRequestSubmit);
  requestModal.addEventListener("click", handleModalClick);
  document.addEventListener("keydown", handleKeydown);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

