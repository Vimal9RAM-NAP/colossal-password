document.addEventListener("DOMContentLoaded", () => {
    const passwordOutput = document.getElementById("passwordOutput");
    const passwordLength = document.getElementById("passwordLength");
    const generateBtn = document.getElementById("generateBtn");
    const copyBtn = document.getElementById("copyBtn");
    const statusMessage = document.getElementById("statusMessage");

    const placeholderText = "Your password will appear here";

    let statusTimeout;
    let typingTimeout;
    let characterIndex = 0;
    let deleting = false;

    function showStatus(message) {
        clearTimeout(statusTimeout);
        statusMessage.textContent = message;

        statusTimeout = setTimeout(() => {
            statusMessage.textContent = "";
        }, 2500);
    }

    function typePlaceholder() {
        if (passwordOutput.value) return;

        characterIndex += deleting ? -1 : 1;
        passwordOutput.placeholder = placeholderText.slice(0, characterIndex);

        let delay = deleting ? 35 : 75;

        if (characterIndex === placeholderText.length) {
            deleting = true;
            delay = 1800;
        } else if (characterIndex === 0) {
            deleting = false;
            delay = 500;
        }

        typingTimeout = setTimeout(typePlaceholder, delay);
    }

    function startTyping() {
        clearTimeout(typingTimeout);
        characterIndex = 0;
        deleting = false;
        passwordOutput.placeholder = "";
        typingTimeout = setTimeout(typePlaceholder, 400);
    }

    generateBtn.addEventListener("click", () => {
        clearTimeout(typingTimeout);

        const length = Number(passwordLength.value);
        const sample = "DemoValue123!";

        passwordOutput.value = sample.repeat(
            Math.ceil(length / sample.length)
        ).slice(0, length);

        showStatus("Demo value displayed.");
    });

    copyBtn.addEventListener("click", async () => {
        if (!passwordOutput.value) {
            showStatus("Generate a value first.");
            return;
        }

        try {
            await navigator.clipboard.writeText(passwordOutput.value);
            showStatus("Copied to clipboard.");
        } catch {
            passwordOutput.focus();
            passwordOutput.select();
            showStatus("Press Ctrl+C or Cmd+C to copy.");
        }
    });

    passwordLength.addEventListener("change", () => {
        passwordOutput.value = "";
        statusMessage.textContent = "";
        startTyping();
    });

    startTyping();
});