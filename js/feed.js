document.addEventListener("DOMContentLoaded", async function () {
  const feedContainer = document.getElementById("outage-feed");
  const filterForm = document.getElementById("filter-form");
  if (!feedContainer) return;

  let allReports = await GridWatchAPI.getReports();
  const currentUser = GridWatchAPI.getCurrentUser();

  //Formats ISO date into a string
  function formatTime(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString("en-GH", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  }

  //Map the status text to CSS border class so that they get their appropriate color based on the status
  function getStatusClass(status) {
    if (status === "Outage") return "status-outage";
    if (status === "Low Voltage") return "status-fluctuating";
    return "status-on";
  }

  //Update "Your Area Summary" section
  function renderAreaSummary(reports) {
    const areaNameEl = document.getElementById("user-area-name");
    const trendEl = document.getElementById("area-status-trend");
    const updatedEl = document.getElementById("area-last-updated");
    if (!areaNameEl || !trendEl || !updatedEl) return;

    const targetArea = currentUser ? currentUser.neighborhood : "East Legon";
    areaNameEl.textContent = targetArea;

    const areaReports = reports.filter(
      (r) => r.neighborhood.toLowerCase() === targetArea.toLowerCase()
    );

    if (areaReports.length === 0) {
      trendEl.textContent = "No recent reports in this area";
      updatedEl.textContent = "N/A";
    } else {
      const latest = areaReports[0];
      trendEl.textContent = `${latest.status} (${areaReports.length} report${areaReports.length > 1 ? "s" : ""})`;
      updatedEl.textContent = formatTime(latest.created_at);
    }
  }

  //Render report cards into the #outage-feed class
  function renderFeed(reportsToDisplay) {
    // Keep the <h2> heading and replace the cards below it
    feedContainer.innerHTML = "<h2>Live Community Power Feed</h2>";

    if (reportsToDisplay.length === 0) {
      feedContainer.innerHTML += "<p>No power reports match your current filters.</p>";
      return;
    }

    reportsToDisplay.forEach((report) => {
      const verifiedBadge = report.is_verified ? " | <small>Verified Report</small>" : "";
      const hasUpvoted =
        currentUser && report.upvoted_by && report.upvoted_by.includes(currentUser.id);
      const buttonLabel = hasUpvoted ? "Confirmed" : "Confirm Report";

      const article = document.createElement("article");
      article.className = `report-card ${getStatusClass(report.status)}`;
      article.dataset.id = report.id;

      article.innerHTML = `
        <header>
          <h3>${report.neighborhood}</h3>
          <p>Status: <strong>${report.status}</strong>${verifiedBadge}</p>
        </header>
        <p>${report.notes || "No additional notes provided."}</p>
        <ul>
          <li>Estimated Duration: ${report.estimated_duration}</li>
          <li>Reported By: ${report.author_name}</li>
          <li>Timestamp: <time datetime="${report.created_at}">${formatTime(report.created_at)}</time></li>
        </ul>
        <div>
          <button type="button" class="upvote-button" data-id="${report.id}">
            ${buttonLabel} (<span class="upvote-count">${report.upvotes}</span>)
          </button>
        </div>
      `;

      feedContainer.appendChild(article);
    });

  }

  //Handle confirm button clicks using event delegation
  feedContainer.addEventListener("click", async function (event) {
    const button = event.target.closest(".upvote-button");
    if (!button) return;

    try {
      const reportId = button.dataset.id;
      await GridWatchAPI.toggleUpvoteReport(reportId);
      allReports = await GridWatchAPI.getReports();
      applyFilters(); // Re-render keeping active filters
    } catch (err) {
      alert(err.message);
      window.location.href = "auth-login.html";
    }
  });

  //Filter by area, status, and recency of the report 
  function applyFilters() {
    const areaQuery = document.getElementById("search-area").value.trim().toLowerCase();
    const statusFilter = document.getElementById("filter-status").value;
    const recencyFilter = document.getElementById("filter-recency").value;
    const now = Date.now();

    const filtered = allReports.filter((report) => {
      const matchesArea =
        !areaQuery || report.neighborhood.toLowerCase().includes(areaQuery);
      const matchesStatus =
        statusFilter === "all" || report.status === statusFilter;

      let matchesRecency = true;
      if (recencyFilter !== "all") {
        const hoursMap = { "1h": 1, "6h": 6, "24h": 24 };
        const maxAgeMs = hoursMap[recencyFilter] * 60 * 60 * 1000;
        matchesRecency = now - new Date(report.created_at).getTime() <= maxAgeMs;
      }

      return matchesArea && matchesStatus && matchesRecency;
    });

    renderFeed(filtered);
  }

  if (filterForm) {
    filterForm.addEventListener("submit", function (event) {
      event.preventDefault();
      applyFilters();
    });

    filterForm.addEventListener("reset", function () {
      // Wait 1 tick for form inputs to clear, then show all reports
      setTimeout(() => renderFeed(allReports), 0);
    });
  }

  // Initial render
  renderAreaSummary(allReports);
  renderFeed(allReports);
});