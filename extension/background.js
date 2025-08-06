// let activeTab = null;
// let startTime = null;
// let trackedData = {};

// chrome.tabs.onActivated.addListener(async (activeInfo) => {
//     if (activeTab && startTime) {
//         const duration = Date.now() - startTime;
//         const domain = new URL((await chrome.tabs.get(activeTab)).url).hostname;

//         if (!trackedData[domain]) trackedData[domain] = 0;
//         trackedData[domain] += duration;

//         // Send data to backend
//         fetch("http://localhost:5000/api/track", {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({ domain, duration })
//         });
//     }
//     activeTab = activeInfo.tabId;
//     startTime = Date.now();
// });

// // Reset on window close
// chrome.windows.onRemoved.addListener(() => {
//     activeTab = null;
//     startTime = null;
// });
let activeTab = null;
let startTime = null;
let timerId = null;

// Start tracking for the current tab
async function startTracking(tabId) {
    if (timerId) clearInterval(timerId);

    const tab = await chrome.tabs.get(tabId);
    if (!tab.url || !tab.active) return;

    const domain = new URL(tab.url).hostname;
    startTime = Date.now();

    timerId = setInterval(() => {
        const duration = Date.now() - startTime;
        startTime = Date.now();

        fetch("http://localhost:5000/api/track", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ domain, duration })
        }).catch(err => console.error("Error sending data:", err));
    }, 60000); // every 1 minute
}

// Stop tracking
function stopTracking() {
    if (timerId) clearInterval(timerId);
    activeTab = null;
    startTime = null;
}

// When a tab becomes active
chrome.tabs.onActivated.addListener(({ tabId }) => {
    stopTracking();
    activeTab = tabId;
    startTracking(tabId);
});

// When tab URL updates (like navigating to another site)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (tab.active && changeInfo.status === "complete") {
        stopTracking();
        activeTab = tabId;
        startTracking(tabId);
    }
});

// Stop tracking when all windows close
chrome.windows.onRemoved.addListener(() => {
    stopTracking();
});
