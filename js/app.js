document.addEventListener("DOMContentLoaded", () => {
    const generatedPassword = document.getElementById("generatedPassword");
    const manualPassword = document.getElementById("manualPassword");
    const passwordLength = document.getElementById("passwordLength");
    const generateBtn = document.getElementById("generateBtn");
    const copyBtn = document.getElementById("copyBtn");
    const strengthBar = document.getElementById("strengthBar");
    const strengthText = document.getElementById("strengthText");

    const CHARSETS = {
        lower: "abcdefghijklmnopqrstuvwxyz",
        upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        numbers: "0123456789",
        symbols: "!@#$%^&*()-_=+[]{};:,.?/"
    };

    const placeholderText = "Your password will appear here";

    let animationTimer;
    let copyTimer;

    function randomInt(max) {
        const limit = Math.floor(0x100000000 / max) * max;
        const buffer = new Uint32Array(1);
        let value;

        do {
            crypto.getRandomValues(buffer);
            value = buffer[0];
        } while (value >= limit);

        return value % max;
    }

    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = randomInt(i + 1);
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    function generateSecurePassword(length) {
        const allChars = Object.values(CHARSETS).join("");
        const chars = [
            CHARSETS.lower[randomInt(CHARSETS.lower.length)],
            CHARSETS.upper[randomInt(CHARSETS.upper.length)],
            CHARSETS.numbers[randomInt(CHARSETS.numbers.length)],
            CHARSETS.symbols[randomInt(CHARSETS.symbols.length)]
        ];

        for (let i = chars.length; i < length; i++) {
            chars.push(allChars[randomInt(allChars.length)]);
        }

        return shuffleArray(chars).join("");
    }

    function assessStrength(password) {
        if (!password) {
            return { label: "Not assessed", width: "0%", color: "#e5e7eb" };
        }

        let score = 0;

        if (password.length >= 8) score += 1;
        if (password.length >= 12) score += 1;
        if (password.length >= 16) score += 1;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
        if (/\d/.test(password)) score += 1;
        if (/[^a-zA-Z0-9]/.test(password)) score += 1;

        if (score <= 2) {
            return { label: "Weak", width: "25%", color: "#dc2626" };
        }
        if (score <= 4) {
            return { label: "Fair", width: "50%", color: "#ea580c" };
        }
        if (score === 5) {
            return { label: "Good", width: "75%", color: "#ca8a04" };
        }
        return { label: "Colossal", width: "100%", color: "#16a34a" };
    }

    function updateStrengthUI(password) {
        const result = assessStrength(password);
        strengthBar.style.width = result.width;
        strengthBar.style.backgroundColor = result.color;
        strengthText.textContent = `Strength: ${result.label}`;
    }

    function animateOutput(text) {
        clearInterval(animationTimer);

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            generatedPassword.value = text;
            return;
        }

        generatedPassword.value = "";
        let index = 0;
        const speed = text.length > 32 ? 15 : 30;

        animationTimer = setInterval(() => {
            generatedPassword.value = text.slice(0, ++index);

            if (index >= text.length) {
                clearInterval(animationTimer);
            }
        }, speed);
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
        const length = Number.parseInt(passwordLength.value, 10);
        const password = generateSecurePassword(length);

        animateOutput(password);
        updateStrengthUI(password);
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
        updateStrengthUI(manualPassword.value);
    });

    manualPassword.addEventListener("input", () => {
        updateStrengthUI(manualPassword.value);
    });

    animatePlaceholder();
});