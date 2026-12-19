document.addEventListener("DOMContentLoaded", async function () {
  const editForm = document.getElementById("edit-profile-form");
  const bookmarksList = document.getElementById("user-bookmarks-list");
  const myReportsTableBody = document.querySelector("#my-reports tbody");

  const currentUser = GridWatchAPI.getCurrentUser();
  if (!currentUser) return; // navbar.js handles redirect dw

  //Populate profile form with current users details
  document.getElementById("profile-name").value = currentUser.name;
  document.getElementById("profile-email").value = currentUser.email;
  document.getElementById("profile-city").value = currentUser.city || "Accra";
  document.getElementById("profile-neighborhood").value = currentUser.neighborhood;
  document.getElementById("profile-backup").value = currentUser.backup_setup;

  // Save profile updates
  if (editForm) {
    editForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      try {
        await GridWatchAPI.updateUserProfile({
          name: document.getElementById("profile-name").value.trim(),
          city: document.getElementById("profile-city").value.trim(),
          neighborhood: document.getElementById("profile-neighborhood").value.trim(),
          backup_setup: document.getElementById("profile-backup").value
        });
        alert("Profile updated successfully!");
        window.location.reload(); // Refresh so navbar updates neighborhood
      } catch (err) {
        alert(err.message);
      }
    });
  }

  //Render users bookmarked safety guides
  async function renderBookmarks() {
    if (!bookmarksList) return;
    const allTips = await GridWatchAPI.getTips();
    const bookmarkIds = await GridWatchAPI.getUserBookmarks();
    const savedTips = allTips.filter((t) => bookmarkIds.includes(t.id));

    bookmarksList.innerHTML = "";
    if (savedTips.length === 0) {
      bookmarksList.innerHTML = "<li>You have no bookmarked guides yet. <a href='tips.html'>Browse tips</a>.</li>";
      return;
    }

    savedTips.forEach((tip) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <strong>${tip.title}</strong> (${tip.category}) -
        <a href="tips.html">View Guide</a> |
        <button type="button" class="remove-bookmark-button" data-id="${tip.id}">Remove</button>
      `;
      bookmarksList.appendChild(li);
    });
  }

  if (bookmarksList) {
    bookmarksList.addEventListener("click", async function (event) {
      const button = event.target.closest(".remove-bookmark-button");
      if (!button) return;
      await GridWatchAPI.toggleBookmark(button.dataset.id);
      renderBookmarks();
    });
  }

  //Render users submitted power reports history
  async function renderMyReports() {
    if (!myReportsTableBody) return;
    const allReports = await GridWatchAPI.getReports();
    const userReports = allReports.filter((r) => r.user_id === currentUser.id);

    myReportsTableBody.innerHTML = "";
    if (userReports.length === 0) {
      myReportsTableBody.innerHTML = "<tr><td colspan='5'>You haven't submitted any reports yet.</td></tr>";
      return;
    }

    userReports.forEach((r) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${r.neighborhood}</td>
        <td>${r.status}</td>
        <td>${r.notes || "-"}</td>
        <td>${r.upvotes}</td>
        <td>${new Date(r.created_at).toLocaleDateString()}</td>
      `;
      myReportsTableBody.appendChild(tr);
    });
  }

  renderBookmarks();
  renderMyReports();
});