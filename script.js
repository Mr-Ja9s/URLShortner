const resultBox = document.getElementById("resultBox");
const shortLink = document.getElementById("shortLink");

document.getElementById("shortenBtn").addEventListener("click", async () => {
  const longUrl = document.getElementById("longUrl").value;

  const response = await fetch("http://localhost:5000/shorten", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ originalUrl: longUrl })  
  });

  const data = await response.json();
  
  shortLink.href = data.shortUrl;
  shortLink.textContent = data.shortUrl;

  resultBox.style.display = "block";
});

// Copy button
document.getElementById("copyBtn").addEventListener("click", () => {
  navigator.clipboard.writeText(shortLink.textContent);
  alert("Copied to clipboard!");
});

