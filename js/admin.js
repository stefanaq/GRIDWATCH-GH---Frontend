

document.addEventListener("DOMContentLoaded", async function () {
  const moderationTableBody = document.querySelector("#report-moderation tbody");
  const publishTipForm = document.getElementById("publish-tip-form");

  //Load and display platform metrics
  async function loadMetrics() {
    const metrics = await GridWatchAPI.getAdminMetrics();

    
    document.getElementById("metric-total-reports").textContent = metrics.totalReports;
    document.getElementById("metric-active-areas").textContent = metrics.activeOutageAreas;
    document.getElementById("metric-total-users").textContent = metrics.registeredUsers;
  }

  //Render the moderation table
  async function loadModerationTable() {
    if (!moderationTableBody) return;
    const reports = await GridWatchAPI.getReports();
    moderationTableBody.innerHTML = "";

    reports.forEach((report) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>#${report.id}</td>
        <td>${report.neighborhood}</td>
        <td>${report.status}</td>
        <td>${report.notes || "-"}</td>
        <td>${report.author_name}</td>
        <td>${report.is_verified ? "Yes" : "No"}</td>
        <td>
          <button type="button" class="verify-button" data-id="${report.id}">
            ${report.is_verified ? "Unverify" : "Verify"}
          </button>
          <button type="button" class="delete-button" data-id="${report.id}">Delete Spam</button>
        </td>
      `;
      moderationTableBody.appendChild(tr);
    });
  }

  // Handle ,verify and delete spam clicks
  if (moderationTableBody) {
    moderationTableBody.addEventListener("click", async function (event) {
      const verifybutton = event.target.closest(".verify-button");
      const deletebutton = event.target.closest(".delete-button");

      if (verifybutton) {
        await GridWatchAPI.verifyReport(verifybutton.dataset.id);
        await loadModerationTable();
      }

      if (deletebutton) {
        if (confirm("Are you sure you want to delete this report?")) {
          await GridWatchAPI.deleteReport(deletebutton.dataset.id);
          await loadMetrics();
          await loadModerationTable();
        }
      }
    });
  }

  //Publish New Official Safety Advisory
  if (publishTipForm) {
    publishTipForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      const title = document.getElementById("tip-title").value.trim();
      const category = document.getElementById("tip-cat").value;
      const content = document.getElementById("tip-content").value.trim();

      await GridWatchAPI.createTip({ title, category, content });
      alert("Official safety advisory published! It is now live on the Tips page.");
      publishTipForm.reset();
    });
  }

  await loadMetrics();
  await loadModerationTable();
});