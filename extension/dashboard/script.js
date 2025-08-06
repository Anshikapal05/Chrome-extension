async function loadData() {
  try {
    const res = await fetch("http://localhost:5000/api/stats/today");
    const data = await res.json();

    const labels = Object.keys(data);
    const values = Object.values(data).map((ms) => Math.round(ms / 60000));

    const productiveSites = [
      // Coding & Dev
      "leetcode.com",
      "github.com",
      "stackoverflow.com",
      "w3schools.com",
      "geeksforgeeks.org",
      "hackerrank.com",
      "codeforces.com",
      "atcoder.jp",
      "kaggle.com",
      "codesandbox.io",
      "replit.com",
      "coursera.org",
      "udemy.com",
      "edx.org",
      "freecodecamp.org",
      "codecademy.com",
      "tutorialspoint.com",
      "linkedin.com",

      // Docs & Research
      "developer.mozilla.org",
      "docs.python.org",
      "dev.to",
      "medium.com",
      "arxiv.org",
      "researchgate.net",
      "towardsdatascience.com",
    ];

    const unproductiveSites = [
      // Social Media
      "youtube.com",
      "www.youtube.com",
      "x.com",
      "twitter.com",
      "facebook.com",
      "instagram.com",
      "snapchat.com",
      "pinterest.com",

      // Entertainment
      "netflix.com",
      "primevideo.com",
      "hotstar.com",
      "spotify.com",
    ];

    const backgroundColors = labels.map((site) => {
      if (productiveSites.some((p) => site.includes(p)))
        return "rgba(76, 175, 80, 0.8)";
      if (unproductiveSites.some((u) => site.includes(u)))
        return "rgba(244, 67, 54, 0.8)";
      return "rgba(33, 150, 243, 0.8)";
    });

    let productiveTime = 0,
      unproductiveTime = 0,
      neutralTime = 0;
    labels.forEach((site, i) => {
      if (productiveSites.some((p) => site.includes(p)))
        productiveTime += values[i];
      else if (unproductiveSites.some((u) => site.includes(u)))
        unproductiveTime += values[i];
      else neutralTime += values[i];
    });

    const totalTime = productiveTime + unproductiveTime + neutralTime;
    const productivityScore = totalTime
      ? Math.round((productiveTime / totalTime) * 100)
      : 0;

    // Show score above pie chart
    document.querySelector(
      ".chart-box:last-child h3"
    ).innerHTML = `Weekly Productivity <br><small style="color:gray;">Score: ${productivityScore}%</small>`;

    // Bar Chart
    const barCtx = document.getElementById("barChart").getContext("2d");
    new Chart(barCtx, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [
          {
            label: "Time Spent (mins)",
            data: values,
            backgroundColor: backgroundColors,
            borderRadius: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => `${context.parsed.y} mins`,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: "rgba(0,0,0,0.05)" },
            title: { display: true, text: "Minutes" },
          },
          x: {
            ticks: {
              maxRotation: 45,
              minRotation: 45,
              autoSkip: false,
              callback: (val, index) => {
                const site = labels[index];
                return site.length > 12 ? site.slice(0, 12) + "…" : site;
              },
            },
          },
        },
      },
    });

    // Pie Chart with percentages
    const pieCtx = document.getElementById("pieChart").getContext("2d");
    new Chart(pieCtx, {
      type: "pie",
      data: {
        labels: ["Productive", "Unproductive", "Neutral"],
        datasets: [
          {
            data: [productiveTime, unproductiveTime, neutralTime],
            backgroundColor: [
              "rgba(76, 175, 80, 0.8)",
              "rgba(244, 67, 54, 0.8)",
              "rgba(33, 150, 243, 0.8)",
            ],
            borderWidth: 1,
          },
        ],
      },
      options: {
        plugins: {
          legend: { position: "bottom" },
          tooltip: {
            callbacks: {
              label: (context) => {
                const value = context.parsed;
                const percent = totalTime
                  ? ((value / totalTime) * 100).toFixed(1)
                  : 0;
                return `${context.label}: ${value} mins (${percent}%)`;
              },
            },
          },
        },
      },
    });
  } catch (err) {
    console.error("Error fetching data:", err);
    document.body.innerHTML +=
      "<p style='color:red;'>⚠️ Failed to load analytics. Make sure backend is running.</p>";
  }
}

loadData();
