document.addEventListener("DOMContentLoaded", () => {
    const generatedPassword = document.getElementById("generatedPassword");
    const manualPassword = document.getElementById("manualPassword");
    const passwordLength = document.getElementById("passwordLength");
    const generateBtn = document.getElementById("generateBtn");
    const copyBtn = document.getElementById("copyBtn");
    const strengthText = document.getElementById("strengthText");

    const placeholderText = "Your password will appear here";
    const sampleOutput = "Sample preview only";

    let animationTimer;
    let copyTimer;

    function animateOutput(text) {
        clearInterval(animationTimer);

        generatedPassword.value = "";
        let index = 0;

        animationTimer = setInterval(() => {
            generatedPassword.value = text.slice(0, ++index);

            if (index >= text.length) {
                clearInterval(animationTimer);
            }
        }, 45);
    }

    function animatePlaceholder() {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            generatedPassword.placeholder = placeholderText;
            return;
        }

        let index = 0;
        let deleting = false;

        function tick() {
            if (generatedPassword.value || document.hidden) {
                setTimeout(tick, 500);
                return;
            }

            generatedPassword.placeholder = placeholderText.slice(0, index);

            if (!deleting && index === placeholderText.length) {
                deleting = true;
                setTimeout(tick, 1800);
                return;
            }

            if (deleting && index === 0) {
                deleting = false;
            }

            index += deleting ? -1 : 1;

            setTimeout(tick, deleting ? 35 : 75);
        }

        tick();
    }

    generateBtn.addEventListener("click", () => {
        animateOutput(sampleOutput);
        copyBtn.textContent = "Copy";
    });

    copyBtn.addEventListener("click", async () => {
        if (!generatedPassword.value) {
            return;
        }

        try {
            await navigator.clipboard.writeText(generatedPassword.value);
            copyBtn.textContent = "Copied";
        } catch {
            generatedPassword.select();
            copyBtn.textContent = "Select & copy";
        }

        clearTimeout(copyTimer);

        copyTimer = setTimeout(() => {
            copyBtn.textContent = "Copy";
        }, 1800);
    });

    passwordLength.addEventListener("change", () => {
        clearInterval(animationTimer);
        generatedPassword.value = "";
        copyBtn.textContent = "Copy";
    });

    manualPassword.addEventListener("input", () => {
        strengthText.textContent = manualPassword.value
            ? "Input entered — strength not assessed"
            : "Strength: Not assessed";
    });

    animatePlaceholder();
});