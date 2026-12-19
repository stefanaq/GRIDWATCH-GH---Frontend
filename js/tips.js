document.addEventListener("DOMContentLoaded", async function () {
  const tipsList = document.getElementById("tips-list");
  const categorySelect = document.getElementById("tip-category");
  const bookmarkedCheckbox = document.getElementById("only-bookmarked");


  if (!tipsList) return;

  const allTips = await GridWatchAPI.getTips();
  let userBookmarks = await GridWatchAPI.getUserBookmarks();


  function renderTips() {
    const selectedCategory = categorySelect ? categorySelect.value : "all";
    const onlyBookmarked = bookmarkedCheckbox ? bookmarkedCheckbox.checked : false;

    const filteredTips = allTips.filter((tip) => {
      const matchesCat =
        selectedCategory === "all" || tip.category === selectedCategory;
      const matchesBookmark =
        !onlyBookmarked || userBookmarks.includes(tip.id);
      return matchesCat && matchesBookmark;
    });

    tipsList.innerHTML = "";

    if (filteredTips.length === 0) {
      tipsList.innerHTML = "<p>No guides found for this filter.</p>";
      return;
    }

    filteredTips.forEach((tip) => {
      const isSaved = userBookmarks.includes(tip.id);
      const article = document.createElement("article");
      article.className = "tip-card";
      article.dataset.tipId = tip.id;

      article.innerHTML = `
        <header>
          <h2>${tip.title}</h2>
          <p>Category: <strong>${tip.category}</strong> | <small>Official Advisory</small></p>
        </header>
        <p>${tip.content}</p>
        <button type="button" class="bookmark-button" data-id="${tip.id}">
          ${isSaved ? "Bookmarked (Remove)" : "Bookmark Guide"}
        </button>
      `;

      tipsList.appendChild(article);
    });
  }

  
  tipsList.addEventListener("click", async function (event) {
    const button = event.target.closest(".bookmark-button");
    if (!button) return;

    try {
      userBookmarks = await GridWatchAPI.toggleBookmark(button.dataset.id);
      renderTips();
    } catch (err) {
      alert(err.message);
      window.location.href = "auth-login.html";
    }
  });

  if (categorySelect) categorySelect.addEventListener("change", renderTips);
  if (bookmarkedCheckbox) bookmarkedCheckbox.addEventListener("change", renderTips);

  renderTips();
});