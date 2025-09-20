const shortenBtn = document.getElementById("shortenBtn");
const urlInput = document.getElementById("urlInput");
const historyDiv = document.getElementById("history");

// Temporary in-memory storage
let urlHistory = [];

// Sequential free APIs
const apiList = [
    async(url) => {
        const res = await fetch(
            `https://api.shrtco.de/v2/shorten?url=${encodeURIComponent(url)}`
        );
        const data = await res.json();
        if (data.ok) return data.result.full_short_link;
        throw "shrtco.de failed";
    },
    async(url) => {
        const res = await fetch(
            `https://is.gd/create.php?format=json&url=${encodeURIComponent(url)}`
        );
        const data = await res.json();
        if (data.shorturl) return data.shorturl;
        throw "is.gd failed";
    },
    async(url) => {
        const res = await fetch(
            `https://v.gd/create.php?format=json&url=${encodeURIComponent(url)}`
        );
        const data = await res.json();
        if (data.shorturl) return data.shorturl;
        throw "v.gd failed";
    },
];

shortenBtn.addEventListener("click", async() => {
    const longUrl = urlInput.value.trim();
    if (!longUrl) {
        alert("Please enter a valid URL!");
        return;
    }

    shortenBtn.textContent = "Shortening...";
    let shortUrl = null;

    for (let api of apiList) {
        try {
            shortUrl = await api(longUrl);
            if (shortUrl) break;
        } catch (e) {
            console.log(e);
        }
    }

    if (!shortUrl) {
        alert("All shortening services failed. Try again later.");
        shortenBtn.textContent = "Shorten URL";
        return;
    }

    // Generate a random score between 40 and 100 for demo purposes
    const score = Math.floor(Math.random() * 61) + 40;

    const newUrl = { original: longUrl, short: shortUrl, score };
    urlHistory.unshift(newUrl);
    renderHistory();
    urlInput.value = "";
    shortenBtn.textContent = "Shorten URL";
});

function renderHistory() {
    historyDiv.innerHTML = "";

    urlHistory.forEach((urlObj) => {
        const urlCard = document.createElement("div");
        urlCard.className = "output-card";

        urlCard.innerHTML = `
      <div class="left-side">
        <p><strong>Original:</strong> ${urlObj.original}</p>
        <p><strong>Short:</strong> <a href="${urlObj.short}" target="_blank">${urlObj.short}</a></p>
        <button class="copyBtn">Copy</button>
      </div>

      <div class="right-side">
        <p>Performance Score</p>
        <div class="score-bar-container">
          <div class="score-bar" style="--score: ${urlObj.score}%;"></div>
        </div>
        <p>${urlObj.score}%</p>
      </div>
    `;

        historyDiv.appendChild(urlCard);

        const copyBtn = urlCard.querySelector(".copyBtn");
        copyBtn.addEventListener("click", () => {
            navigator.clipboard.writeText(urlObj.short);
            copyBtn.textContent = "Copied!";
            setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
        });
    });
}