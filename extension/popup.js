document.addEventListener("DOMContentLoaded", async () => {
    const res = await fetch("http://localhost:5000/api/stats/today");
    const data = await res.json();

    const statsDiv = document.getElementById("stats");
    statsDiv.innerHTML = Object.entries(data)
        .map(([domain, time]) => `<p>${domain}: ${Math.round(time/60000)} mins</p>`)
        .join("");

    // Open analytics page
    document.getElementById("viewAnalytics").addEventListener("click", () => {
    chrome.tabs.create({ url: chrome.runtime.getURL("dashboard/index.html") });
});

});
