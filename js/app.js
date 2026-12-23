document.addEventListener("DOMContentLoaded", () => {
    const passwordOutput = document.getElementById("passwordOutput");
    const passwordLength = document.getElementById("passwordLength");
    const generateBtn = document.getElementById("generateBtn");
    const copyBtn = document.getElementById("copyBtn");
    const statusMessage = document.getElementById("statusMessage");

    const placeholderText = "Your password will appear here";
    const demoValue = "G7@kP!2mR#8vL$4xQ9&zT";

    let statusTimeout;
    let typingTimeout;
    let characterIndex = 0;
    let deleting = false;
    let isTyping = false;

    function showStatus(message) {
        clearTimeout(statusTimeout);
        statusMessage.textContent = message;

        statusTimeout = setTimeout(() => {
            statusMessage.textContent = "";
        }, 2500);
    }

    function typePlaceholder() {
        if (passwordOutput.value || isTyping) return;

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

    function animateOutput(value) {
        clearTimeout(typingTimeout);
        passwordOutput.value = "";
        passwordOutput.placeholder = "";
        isTyping = true;

        let index = 0;

        function typeCharacter() {
            passwordOutput.value = value.slice(0, ++index);

            if (index < value.length) {
                typingTimeout = setTimeout(typeCharacter, 55);
            } else {
                isTyping = false;
                showStatus("Demo value displayed.");
            }
        }

        typeCharacter();
    }

    generateBtn.addEventListener("click", () => {
        const length = Number(passwordLength.value);
        const value = demoValue.slice(0, length);

        animateOutput(value);
    });

    copyBtn.addEventListener("click", async () => {
        if (isTyping) {
            showStatus("Wait for the animation to finish.");
            return;
        }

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
        clearTimeout(typingTimeout);
        isTyping = false;
        passwordOutput.value = "";
        statusMessage.textContent = "";
        startTyping();
    });

    startTyping();
});