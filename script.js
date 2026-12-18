const resultBox = document.getElementById("resultBox");
const shortLink = document.getElementById("shortLink");

document.getElementById("shortenBtn").addEventListener("click", async () => {
  const longUrl = document.getElementById("longUrl").value;
  const button = document.getElementById("shortenBtn");

  try {
    button.disabled = true;
    const response = await fetch("/shorten", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ originalUrl: longUrl })
    });

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      throw new Error("The server returned an invalid response.");
    }

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Could not shorten the URL.");
    }

    shortLink.href = data.shortUrl;
    shortLink.textContent = data.shortUrl;
    resultBox.style.display = "block";
  } catch (error) {
    alert(error.message);
  } finally {
    button.disabled = false;
  }
});

// Copy button
document.getElementById("copyBtn").addEventListener("click", () => {
  navigator.clipboard.writeText(shortLink.textContent);
  alert("Copied to clipboard!");
});

