const DEFAULT_API_KEY =
  "58|LmdLOrSyprVtGgmQR1KWyMMAmaniX9HcJqRYUy6nd617981b";

const cameraIdInput = document.getElementById("cameraIdInput");
const apiKeyInput = document.getElementById("apiKeyInput");
const loadBtn = document.getElementById("loadBtn");
const camImage = document.getElementById("camImage");
const statusEl = document.getElementById("status");

// prefills
apiKeyInput.value = DEFAULT_API_KEY;

function setStatus(message, kind = "info") {
  statusEl.textContent = message;
  statusEl.classList.remove("status--error", "status--ok");
  if (kind === "error") statusEl.classList.add("status--error");
  if (kind === "ok") statusEl.classList.add("status--ok");
}

async function loadWebcam() {
  const cameraId = cameraIdInput.value.trim();
  const apiKey = (apiKeyInput.value || DEFAULT_API_KEY).trim();

  if (!cameraId) {
    setStatus("Enter a camera ID first.", "error");
    return;
  }

  loadBtn.disabled = true;
  camImage.style.opacity = 0;
  setStatus("Loading webcam…");

  try {
    const res = await fetch(
      `https://openwebcamdb.com/api/v1/webcams/${encodeURIComponent(cameraId)}`,
      {
        headers: {
          Authorization: "Bearer " + apiKey,
        },
      }
    );

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`HTTP ${res.status}: ${text || res.statusText}`);
    }

    const data = await res.json();
    console.log("API response:", data);

    const imageUrl =
      data?.webcam?.image?.current?.url ||
      data?.webcam?.image?.url ||
      data?.image?.current?.url;

    if (!imageUrl) {
      throw new Error("Could not find image URL in response JSON.");
    }

    camImage.onload = () => {
      camImage.style.opacity = 1;
      setStatus("Webcam loaded.", "ok");
    };
    camImage.onerror = () => {
      setStatus("Failed to load image from provided URL.", "error");
    };
    camImage.src = imageUrl;
  } catch (err) {
    console.error(err);
    setStatus(err.message || "Unexpected error while loading webcam.", "error");
  } finally {
    loadBtn.disabled = false;
  }
}

loadBtn.addEventListener("click", loadWebcam);

// allow pressing Enter in camera ID field to trigger load
cameraIdInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    loadWebcam();
  }
});