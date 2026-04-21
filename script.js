const STORAGE_KEY = "story-haven-rating-data";
const THEME_STORAGE_KEY = "story-haven-theme";
const PROTECTION_NOTICE =
  "Protected reading mode is enabled on this page.";

const rootElement = document.documentElement;
const stars = Array.from(document.querySelectorAll(".star"));
const ratingStatus = document.getElementById("rating-status");
const averageRating = document.getElementById("average-rating");
const totalVotes = document.getElementById("total-votes");
const clearRatingButton = document.getElementById("clear-rating");
const themeToggleButton = document.getElementById("theme-toggle");
const protectedKeys = new Set(["a", "c", "p", "s", "x", "u"]);

const defaultRatingData = {
  totalScore: 0,
  voteCount: 0,
  selectedRating: 0,
};

function loadRatingData() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return { ...defaultRatingData };
  }

  try {
    return { ...defaultRatingData, ...JSON.parse(saved) };
  } catch {
    return { ...defaultRatingData };
  }
}

function saveRatingData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getCurrentTheme() {
  return rootElement.dataset.theme === "dark" ? "dark" : "light";
}

function applyTheme(theme) {
  rootElement.dataset.theme = theme;

  if (!themeToggleButton) {
    return;
  }

  const nextTheme = theme === "dark" ? "light" : "dark";
  themeToggleButton.textContent =
    theme === "dark" ? "Light mode" : "Dark mode";
  themeToggleButton.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
  themeToggleButton.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
}

function paintStars(value, mode = "active") {
  stars.forEach((star) => {
    const starValue = Number(star.dataset.value);
    star.classList.remove("active", "preview");
    star.setAttribute("aria-checked", starValue === value ? "true" : "false");

    if (starValue <= value) {
      star.classList.add(mode);
    }
  });
}

function updateStats(data) {
  const average = data.voteCount === 0 ? 0 : data.totalScore / data.voteCount;

  averageRating.textContent = average.toFixed(1);
  totalVotes.textContent = String(data.voteCount);
  ratingStatus.textContent =
    data.selectedRating > 0
      ? `You rated this story ${data.selectedRating} out of 5 stars.`
      : "No rating submitted yet.";

  paintStars(data.selectedRating);
}

function submitRating(value) {
  const data = loadRatingData();

  if (data.selectedRating > 0) {
    data.totalScore -= data.selectedRating;
    data.voteCount -= 1;
  }

  data.selectedRating = value;
  data.totalScore += value;
  data.voteCount += 1;

  saveRatingData(data);
  updateStats(data);
}

function resetRating() {
  saveRatingData({ ...defaultRatingData });
  updateStats({ ...defaultRatingData });
}

stars.forEach((star) => {
  star.addEventListener("mouseenter", () => {
    paintStars(Number(star.dataset.value), "preview");
  });

  star.addEventListener("focus", () => {
    paintStars(Number(star.dataset.value), "preview");
  });

  star.addEventListener("click", () => {
    submitRating(Number(star.dataset.value));
  });

  star.addEventListener("keydown", (event) => {
    const currentIndex = stars.indexOf(star);
    const nextKey =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? currentIndex + 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? currentIndex - 1
          : -1;

    if (nextKey >= 0 && nextKey < stars.length) {
      event.preventDefault();
      stars[nextKey].focus();
      paintStars(Number(stars[nextKey].dataset.value), "preview");
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      submitRating(Number(star.dataset.value));
    }
  });
});

document.querySelector(".star-rating").addEventListener("mouseleave", () => {
  updateStats(loadRatingData());
});

document.querySelector(".star-rating").addEventListener("focusout", (event) => {
  if (!event.currentTarget.contains(event.relatedTarget)) {
    updateStats(loadRatingData());
  }
});

clearRatingButton.addEventListener("click", resetRating);

themeToggleButton?.addEventListener("click", () => {
  const nextTheme = getCurrentTheme() === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  applyTheme(nextTheme);
});

applyTheme(getCurrentTheme());
updateStats(loadRatingData());

document.addEventListener("contextmenu", (event) => {
  event.preventDefault();
});

document.addEventListener("dragstart", (event) => {
  event.preventDefault();
});

document.addEventListener("copy", (event) => {
  event.preventDefault();
});

document.addEventListener("cut", (event) => {
  event.preventDefault();
});

document.addEventListener("keydown", (event) => {
  const isModifierPressed = event.ctrlKey || event.metaKey;
  const key = event.key.toLowerCase();

  if (isModifierPressed && protectedKeys.has(key)) {
    event.preventDefault();
    ratingStatus.textContent = PROTECTION_NOTICE;
    return;
  }

  if (event.key === "PrintScreen") {
    event.preventDefault();
    ratingStatus.textContent = PROTECTION_NOTICE;
  }
});
