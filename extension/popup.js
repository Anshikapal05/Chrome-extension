document.addEventListener("DOMContentLoaded", async () => {
  try {
    const res = await fetch("http://localhost:5000/api/stats/today");
    const data = await res.json();

    const statsDiv = document.getElementById("stats");
    statsDiv.innerHTML = Object.entries(data)
      .map(([domain, time]) => {
        const minutes = Math.floor(time / 60000);
        const seconds = Math.floor((time % 60000) / 1000);

        return `<p>${domain}: ${
          minutes > 0 ? minutes + " mins " : ""
        }${seconds} secs</p>`;
      })
      .join("");
  } catch (err) {
    console.error("Error fetching stats:", err);
  }

  // Open analytics dashboard
  document.getElementById("viewAnalytics").addEventListener("click", () => {
    chrome.tabs.create({ url: chrome.runtime.getURL("dashboard/index.html") });
  });
});
