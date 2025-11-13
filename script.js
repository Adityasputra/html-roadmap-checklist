const STORAGE_KEY = "html-roadmap-progress";
const ANIMATION_DELAY = 300;

function init() {
  loadProgress();
  updateProgress();
  setupEventListeners();
  animateSections();
}

function setupEventListeners() {
  const checkboxes = document.querySelectorAll('input[type="checkbox"]');
  checkboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", handleCheckboxChange);
  });
}

function handleCheckboxChange(event) {
  const item = event.target.closest(".checklist-item");
  if (event.target.checked) {
    item.classList.add("completed");
    celebrateCompletion();
  } else {
    item.classList.remove("completed");
  }
  updateProgress();
  autoSaveProgress();
}

function updateProgress() {
  const checkboxes = document.querySelectorAll('input[type="checkbox"]');
  const total = checkboxes.length;
  const completed = document.querySelectorAll(
    'input[type="checkbox"]:checked'
  ).length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  const progressBar = document.getElementById("progressBar");
  const completedCount = document.getElementById("completedCount");
  const totalCount = document.getElementById("totalCount");
  const percentComplete = document.getElementById("percentComplete");

  if (progressBar) {
    progressBar.style.width = percentage + "%";
  }

  if (completedCount) completedCount.textContent = completed;
  if (totalCount) totalCount.textContent = total;
  if (percentComplete) percentComplete.textContent = percentage + "%";

  if (percentage === 100 && completed > 0) {
    setTimeout(() => {
      alert("Selamat! Anda telah menyelesaikan seluruh roadmap HTML!");
    }, 500);
  }
}

function autoSaveProgress() {
  try {
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    const progress = {};

    checkboxes.forEach((checkbox) => {
      if (checkbox.id) {
        progress[checkbox.id] = checkbox.checked;
      }
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    console.error("Error saving progress:", error);
  }
}

// Load progress from localStorage
function loadProgress() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const progress = JSON.parse(saved);

      Object.keys(progress).forEach((id) => {
        const checkbox = document.getElementById(id);
        if (checkbox) {
          checkbox.checked = progress[id];
          const item = checkbox.closest(".checklist-item");
          if (progress[id] && item) {
            item.classList.add("completed");
          }
        }
      });
    }
  } catch (error) {
    console.error("Error loading progress:", error);
  }
}

function saveProgress() {
  autoSaveProgress();
  showNotification("Progress berhasil disimpan!");
}

// Export progress as JSON file
function exportProgress() {
  try {
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    const progress = {
      exportDate: new Date().toISOString(),
      items: {},
    };

    checkboxes.forEach((checkbox) => {
      if (checkbox.id) {
        const label = checkbox.nextElementSibling;
        progress.items[checkbox.id] = {
          checked: checkbox.checked,
          label: label ? label.textContent : "",
        };
      }
    });

    const dataStr = JSON.stringify(progress, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `html-roadmap-progress-${
      new Date().toISOString().split("T")[0]
    }.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showNotification("Progress berhasil di-export!");
  } catch (error) {
    console.error("Error exporting progress:", error);
    alert("Gagal export progress. Silakan coba lagi.");
  }
}

// Reset all progress
function resetProgress() {
  if (
    confirm(
      "Apakah Anda yakin ingin mereset semua progress? Tindakan ini tidak dapat dibatalkan."
    )
  ) {
    try {
      const checkboxes = document.querySelectorAll('input[type="checkbox"]');
      checkboxes.forEach((checkbox) => {
        checkbox.checked = false;
        const item = checkbox.closest(".checklist-item");
        if (item) {
          item.classList.remove("completed");
        }
      });

      localStorage.removeItem(STORAGE_KEY);
      updateProgress();
      showNotification("Progress berhasil direset!");
    } catch (error) {
      console.error("Error resetting progress:", error);
      alert("Gagal reset progress. Silakan coba lagi.");
    }
  }
}

// Show notification
function showNotification(message) {
  const notification = document.createElement("div");
  notification.textContent = message;
  notification.style.cssText = `
          position: fixed;
          top: 30px;
          right: 30px;
          background: var(--black);
          color: var(--white);
          padding: 18px 28px;
          border: 2px solid var(--black);
          z-index: 10000;
          font-weight: 600;
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          opacity: 0;
          transition: opacity 0.2s ease;
        `;

  document.body.appendChild(notification);

  // Fade in
  setTimeout(() => {
    notification.style.opacity = "1";
  }, 10);

  // Fade out and remove
  setTimeout(() => {
    notification.style.opacity = "0";
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 200);
  }, 2500);
}

// Celebrate completion with visual feedback
function celebrateCompletion() {
  const checkboxes = document.querySelectorAll(
    'input[type="checkbox"]:checked'
  );
  const total = document.querySelectorAll('input[type="checkbox"]').length;

  if (checkboxes.length % 10 === 0 && checkboxes.length < total) {
    showNotification(`Milestone: ${checkboxes.length} items selesai!`);
  }
}

function animateSections() {}

// Keyboard shortcuts
document.addEventListener("keydown", (event) => {
  // Ctrl/Cmd + S to save
  if ((event.ctrlKey || event.metaKey) && event.key === "s") {
    event.preventDefault();
    saveProgress();
  }
  // Ctrl/Cmd + R to reset
  if ((event.ctrlKey || event.metaKey) && event.key === "r" && event.shiftKey) {
    event.preventDefault();
    resetProgress();
  }
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
