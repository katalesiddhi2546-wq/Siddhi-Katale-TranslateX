const textInput = document.getElementById("textInput");
const sourceLang = document.getElementById("sourceLang");
const targetLang = document.getElementById("targetLang");
const translateBtn = document.getElementById("translateBtn");
const translatedText = document.getElementById("translatedText");
const statusText = document.getElementById("status");

textInput.addEventListener("input", () => {
  document.getElementById("charCount").textContent =
    `${textInput.value.length} / 5000 characters`;
});

translateBtn.addEventListener("click", async () => {
  const text = textInput.value.trim();

  if (!text) {
    statusText.textContent = "Please enter text to translate.";
    return;
  }

  if (sourceLang.value === targetLang.value) {
    translatedText.textContent = text;
    statusText.textContent = "Source and target languages are the same.";
    return;
  }

  translateBtn.disabled = true;
  translateBtn.textContent = "Translating...";
  statusText.textContent = "Please wait...";

  try {
    const params = new URLSearchParams({
      q: text,
      langpair: `${sourceLang.value}|${targetLang.value}`
    });

    const response = await fetch(
      `https://api.mymemory.translated.net/get?${params}`
    );

    if (!response.ok) throw new Error("Translation service unavailable.");

    const data = await response.json();

    if (data.responseStatus !== 200) {
      throw new Error(data.responseDetails || "Translation failed.");
    }

    translatedText.textContent =
      data.responseData.translatedText || "No translation returned.";

    statusText.textContent = "Translation completed successfully!";
  } catch (error) {
    statusText.textContent = error.message ||
      "Unable to translate. Please try again.";
  } finally {
    translateBtn.disabled = false;
    translateBtn.textContent = "✦ Translate Text";
  }
});

document.getElementById("swapBtn").addEventListener("click", () => {
  const oldSource = sourceLang.value;
  sourceLang.value = targetLang.value;
  targetLang.value = oldSource;

  const oldText = textInput.value;
  textInput.value = translatedText.textContent ===
    "Your translated text will appear here..."
      ? ""
      : translatedText.textContent;

  translatedText.textContent = oldText ||
    "Your translated text will appear here...";
});

document.getElementById("copyBtn").addEventListener("click", async () => {
  const result = translatedText.textContent;

  if (!result || result === "Your translated text will appear here...") {
    statusText.textContent = "Nothing to copy.";
    return;
  }

  try {
    await navigator.clipboard.writeText(result);
    statusText.textContent = "Translation copied!";
  } catch {
    statusText.textContent = "Copy is unavailable in this browser.";
  }
});

document.getElementById("listenBtn").addEventListener("click", () => {
  const result = translatedText.textContent;

  if (!result || result === "Your translated text will appear here...") {
    statusText.textContent = "Nothing to read aloud.";
    return;
  }

  if (!("speechSynthesis" in window)) {
    statusText.textContent = "Speech is not supported in this browser.";
    return;
  }

  speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(result);
  speech.lang = targetLang.value;
  speechSynthesis.speak(speech);
});

document.getElementById("clearBtn").addEventListener("click", () => {
  textInput.value = "";
  translatedText.textContent = "Your translated text will appear here...";
  statusText.textContent = "";
  document.getElementById("charCount").textContent = "0 / 5000 characters";
  speechSynthesis.cancel();
});
