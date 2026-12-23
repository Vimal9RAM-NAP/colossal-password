document.addEventListener("DOMContentLoaded", () => {
    const passwordOutput = document.getElementById("passwordOutput");
    const passwordLength = document.getElementById("passwordLength");
    const generateBtn = document.getElementById("generateBtn");
    const copyBtn = document.getElementById("copyBtn");
    const statusMessage = document.getElementById("statusMessage");

    let statusTimeout;

    function showStatus(message) {
        clearTimeout(statusTimeout);
        statusMessage.textContent = message;

        statusTimeout = setTimeout(() => {
            statusMessage.textContent = "";
        }, 2500);
    }

    generateBtn.addEventListener("click", () => {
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
    });
});