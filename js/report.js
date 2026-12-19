document.addEventListener("DOMContentLoaded", function () {
  const reportForm = document.getElementById("power-report-form");
  if (!reportForm) return;

  const currentUser = GridWatchAPI.getCurrentUser();

  //prefill the user's data in
  const areaInput = document.getElementById("report-area");
  const timestampInput = document.getElementById("report-timestamp");

  if (currentUser && areaInput) {
    areaInput.value = currentUser.neighborhood;
  }

  if (timestampInput) {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    timestampInput.value = now.toISOString().slice(0, 16);
  }

  //submit report
  reportForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const selectedStatus = document.querySelector('input[name="status"]:checked');
    if (!selectedStatus) {
      alert("Please select the current power status.");
      return;
    }

    const reportData = {
      neighborhood: areaInput.value.trim(),
      status: selectedStatus.value,
      estimated_duration: document.getElementById("report-duration").value.trim(),
      notes: document.getElementById("report-notes").value.trim(),
      timestamp: new Date(timestampInput.value).toISOString()
    };

    try {
      await GridWatchAPI.createReport(reportData);
      alert("Power status report published!");
      window.location.href = "index.html";
    } catch (err) {
      alert(err.message);
    }
  });
});