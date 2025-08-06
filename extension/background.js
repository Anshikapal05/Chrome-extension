let activeTab = null;
let startTime = null;
let timerId = null;

function getBaseDomain(url) {
    try {
        const hostname = new URL(url).hostname;
        const parts = hostname.split('.');
        if (parts.length > 2) {
            return parts.slice(parts.length - 2).join('.');
        }
        return hostname;
    } catch {
        return null;
    }
}

// Start tracking
async function startTracking(tabId) {
    if (timerId) clearInterval(timerId);

    try {
        const tab = await chrome.tabs.get(tabId);
        if (!tab.url || !tab.active) return;

        const domain = getBaseDomain(tab.url);
        if (!domain) return;

        startTime = Date.now();

        timerId = setInterval(() => {
            const duration = Date.now() - startTime;
            startTime = Date.now();

            fetch("http://localhost:5000/api/track", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ domain, duration })
            }).catch(err => console.error("Error sending data:", err));
        }, 5000);
    } catch (err) {
        console.error("Error starting tracking:", err);
    }
}

function stopTracking() {
    if (timerId) clearInterval(timerId);

    if (activeTab && startTime) {
        const duration = Date.now() - startTime;
        chrome.tabs.get(activeTab).then(tab => {
            if (!tab.url) return;
            const domain = getBaseDomain(tab.url);
            if (!domain) return;

            fetch("http://localhost:5000/api/track", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ domain, duration })
            }).catch(err => console.error("Error sending final data:", err));
        }).catch(err => console.error("Error getting tab for stopTracking:", err));
    }

    activeTab = null;
    startTime = null;
}

chrome.tabs.onActivated.addListener(({ tabId }) => {
    stopTracking();
    activeTab = tabId;
    startTracking(tabId);
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (tab.active && changeInfo.status === "complete") {
        stopTracking();
        activeTab = tabId;
        startTracking(tabId);
    }
});

chrome.windows.onRemoved.addListener(() => {
    stopTracking();
});
