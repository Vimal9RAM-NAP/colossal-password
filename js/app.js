document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "colossal_vault_v1";
    const PBKDF2_ITERATIONS = 250000;

    // Generator elements
    const generatedPassword = document.getElementById("generatedPassword");
    const manualPassword = document.getElementById("manualPassword");
    const passwordLength = document.getElementById("passwordLength");
    const generateBtn = document.getElementById("generateBtn");
    const copyBtn = document.getElementById("copyBtn");
    const saveGeneratedBtn = document.getElementById("saveGeneratedBtn");
    const strengthBar = document.getElementById("strengthBar");
    const strengthText = document.getElementById("strengthText");

    // Menu & view elements
    const menuBtn = document.getElementById("menuBtn");
    const closeMenuBtn = document.getElementById("closeMenuBtn");
    const navDrawer = document.getElementById("navDrawer");
    const navBackdrop = document.getElementById("navBackdrop");
    const navItems = document.querySelectorAll(".nav-item");
    const generatorView = document.getElementById("generatorView");
    const vaultView = document.getElementById("vaultView");

    // Vault elements
    const vaultStatusBadge = document.getElementById("vaultStatusBadge");
    const lockVaultBtn = document.getElementById("lockVaultBtn");
    const vaultLockToggleBtn = document.getElementById("vaultLockToggleBtn");
    const unlockForm = document.getElementById("unlockForm");
    const masterLabel = document.getElementById("masterLabel");
    const masterPasswordInput = document.getElementById("masterPasswordInput");
    const vaultAuthMessage = document.getElementById("vaultAuthMessage");
    const vaultContent = document.getElementById("vaultContent");
    const saveEntryForm = document.getElementById("saveEntryForm");
    const entryLabel = document.getElementById("entryLabel");
    const entryUsername = document.getElementById("entryUsername");
    const entryPassword = document.getElementById("entryPassword");
    const fillGeneratedBtn = document.getElementById("fillGeneratedBtn");
    const vaultSearch = document.getElementById("vaultSearch");
    const clearVaultBtn = document.getElementById("clearVaultBtn");
    const vaultList = document.getElementById("vaultList");

    const CHARSETS = {
        lower: "abcdefghijklmnopqrstuvwxyz",
        upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        numbers: "0123456789",
        symbols: "!@#$%^&*()-_=+[]{};:,.?/"
    };

    const placeholderText = "Your password will appear here";

    let animationTimer;
    let copyTimer;
    let vaultKey = null;
    let vaultEntries = [];
    const revealedIds = new Set();

    // --- Menu & Navigation ---
    function setMenuOpen(isOpen) {
        if (menuBtn) {
            menuBtn.setAttribute("aria-expanded", String(isOpen));
        }
        if (navDrawer) {
            navDrawer.hidden = !isOpen;
            navDrawer.setAttribute("aria-hidden", String(!isOpen));
        }
        if (navBackdrop) {
            navBackdrop.hidden = !isOpen;
        }
    }

    function switchView(viewName) {
        const isVault = viewName === "vault";
        if (generatorView) generatorView.hidden = isVault;
        if (vaultView) vaultView.hidden = !isVault;

        navItems.forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.view === viewName);
        });

        setMenuOpen(false);
        if (isVault) {
            syncVaultAuthUI();
        }
    }

    menuBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        setMenuOpen(true);
    });

    closeMenuBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        setMenuOpen(false);
    });

    document.addEventListener("click", (e) => {
        if (e.target.closest("#closeMenuBtn")) {
            setMenuOpen(false);
        }
    });

    navBackdrop?.addEventListener("click", () => setMenuOpen(false));

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && navDrawer && !navDrawer.hidden) {
            setMenuOpen(false);
        }
    });

    navItems.forEach((btn) => {
        btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    // --- Password Generation ---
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

        if (score <= 2) return { label: "Weak", width: "25%", color: "#dc2626" };
        if (score <= 4) return { label: "Fair", width: "50%", color: "#ea580c" };
        if (score === 5) return { label: "Good", width: "75%", color: "#ca8a04" };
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
        if (!generatedPassword.value) return;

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

    saveGeneratedBtn.addEventListener("click", () => {
        if (!generatedPassword.value) {
            switchView("vault");
            return;
        }
        entryPassword.value = generatedPassword.value;
        switchView("vault");
        entryLabel.focus();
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

    // --- Encrypted Vault (PBKDF2 + AES-GCM) ---
    function toBase64(bytes) {
        let binary = "";
        bytes.forEach((b) => { binary += String.fromCharCode(b); });
        return btoa(binary);
    }

    function fromBase64(base64) {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes;
    }

    async function deriveKey(masterPassword, saltBytes) {
        const encoder = new TextEncoder();
        const keyMaterial = await crypto.subtle.importKey(
            "raw",
            encoder.encode(masterPassword),
            "PBKDF2",
            false,
            ["deriveKey"]
        );

        return crypto.subtle.deriveKey(
            {
                name: "PBKDF2",
                salt: saltBytes,
                iterations: PBKDF2_ITERATIONS,
                hash: "SHA-256"
            },
            keyMaterial,
            { name: "AES-GCM", length: 256 },
            false,
            ["encrypt", "decrypt"]
        );
    }

    async function encryptEntries(entries, key, saltBytes) {
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const encoded = new TextEncoder().encode(JSON.stringify(entries));
        const cipherBuffer = await crypto.subtle.encrypt(
            { name: "AES-GCM", iv },
            key,
            encoded
        );

        return {
            version: 1,
            salt: toBase64(saltBytes),
            iv: toBase64(iv),
            data: toBase64(new Uint8Array(cipherBuffer))
        };
    }

    async function decryptEntries(payload, key) {
        const iv = fromBase64(payload.iv);
        const data = fromBase64(payload.data);
        const plainBuffer = await crypto.subtle.decrypt(
            { name: "AES-GCM", iv },
            key,
            data
        );

        return JSON.parse(new TextDecoder().decode(plainBuffer));
    }

    function hasStoredVault() {
        return Boolean(localStorage.getItem(STORAGE_KEY));
    }

    function syncVaultAuthUI() {
        const unlocked = Boolean(vaultKey);
        const exists = hasStoredVault();

        vaultStatusBadge.textContent = unlocked ? "Vault Unlocked" : "Vault Locked";
        vaultStatusBadge.classList.toggle("is-unlocked", unlocked);

        lockVaultBtn.hidden = !unlocked;
        vaultLockToggleBtn.hidden = !unlocked;
        unlockForm.hidden = unlocked;
        vaultContent.hidden = !unlocked;

        if (!unlocked) {
            masterLabel.textContent = exists
                ? "Enter Your Master Password"
                : "Create a Master Password";
            masterPasswordInput.placeholder = exists
                ? "Enter master password"
                : "Create master password (min 8 chars)";
        }
    }

    function lockVault() {
        vaultKey = null;
        vaultEntries = [];
        revealedIds.clear();
        masterPasswordInput.value = "";
        vaultAuthMessage.textContent = "";
        vaultAuthMessage.classList.remove("is-error");
        syncVaultAuthUI();
    }

    async function persistVault() {
        if (!vaultKey) return;
        const existingRaw = localStorage.getItem(STORAGE_KEY);
        let saltBytes;

        if (existingRaw) {
            const existing = JSON.parse(existingRaw);
            saltBytes = fromBase64(existing.salt);
        } else {
            saltBytes = crypto.getRandomValues(new Uint8Array(16));
        }

        const encrypted = await encryptEntries(vaultEntries, vaultKey, saltBytes);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(encrypted));
    }

    function renderVaultList() {
        const query = vaultSearch.value.trim().toLowerCase();
        const filtered = vaultEntries.filter((item) =>
            item.label.toLowerCase().includes(query) ||
            (item.username || "").toLowerCase().includes(query)
        );

        if (filtered.length === 0) {
            vaultList.innerHTML = `<li class="vault-empty">${
                vaultEntries.length === 0 ? "No passwords saved yet." : "No matching entries."
            }</li>`;
            return;
        }

        vaultList.innerHTML = "";
        filtered.forEach((item) => {
            const li = document.createElement("li");
            li.className = "vault-item";

            const meta = document.createElement("div");
            meta.className = "vault-meta";

            const title = document.createElement("div");
            title.className = "vault-title";
            title.textContent = item.label;

            const user = document.createElement("div");
            user.className = "vault-user";
            user.textContent = item.username || "No username";

            const secret = document.createElement("div");
            secret.className = "vault-secret";
            secret.textContent = revealedIds.has(item.id)
                ? item.password
                : "•".repeat(Math.min(item.password.length, 16));

            meta.append(title, user, secret);

            const actions = document.createElement("div");
            actions.className = "vault-actions";

            const toggleBtn = document.createElement("button");
            toggleBtn.type = "button";
            toggleBtn.className = "secondary-btn";
            toggleBtn.textContent = revealedIds.has(item.id) ? "Hide" : "Show";
            toggleBtn.addEventListener("click", () => {
                if (revealedIds.has(item.id)) {
                    revealedIds.delete(item.id);
                } else {
                    revealedIds.add(item.id);
                }
                renderVaultList();
            });

            const copyItemBtn = document.createElement("button");
            copyItemBtn.type = "button";
            copyItemBtn.className = "copy-btn";
            copyItemBtn.textContent = "Copy";
            copyItemBtn.addEventListener("click", async () => {
                try {
                    await navigator.clipboard.writeText(item.password);
                    copyItemBtn.textContent = "Copied";
                    setTimeout(() => { copyItemBtn.textContent = "Copy"; }, 1500);
                } catch {
                    copyItemBtn.textContent = "Failed";
                }
            });

            const deleteBtn = document.createElement("button");
            deleteBtn.type = "button";
            deleteBtn.className = "danger-btn";
            deleteBtn.textContent = "Delete";
            deleteBtn.addEventListener("click", async () => {
                vaultEntries = vaultEntries.filter((entry) => entry.id !== item.id);
                revealedIds.delete(item.id);
                await persistVault();
                renderVaultList();
            });

            actions.append(toggleBtn, copyItemBtn, deleteBtn);
            li.append(meta, actions);
            vaultList.appendChild(li);
        });
    }

    unlockForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const master = masterPasswordInput.value;

        if (!hasStoredVault() && master.length < 8) {
            vaultAuthMessage.textContent = "Master password must be at least 8 characters.";
            vaultAuthMessage.classList.add("is-error");
            return;
        }

        vaultAuthMessage.textContent = "Deriving key...";
        vaultAuthMessage.classList.remove("is-error");

        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                const salt = crypto.getRandomValues(new Uint8Array(16));
                vaultKey = await deriveKey(master, salt);
                vaultEntries = [];
                await persistVault();
            } else {
                const payload = JSON.parse(raw);
                const salt = fromBase64(payload.salt);
                vaultKey = await deriveKey(master, salt);
                vaultEntries = await decryptEntries(payload, vaultKey);
            }

            masterPasswordInput.value = "";
            vaultAuthMessage.textContent = "";
            syncVaultAuthUI();
            renderVaultList();
        } catch {
            vaultKey = null;
            vaultAuthMessage.textContent = "Wrong master password or corrupted vault.";
            vaultAuthMessage.classList.add("is-error");
            syncVaultAuthUI();
        }
    });

    lockVaultBtn.addEventListener("click", () => {
        lockVault();
        setMenuOpen(false);
    });

    vaultLockToggleBtn.addEventListener("click", lockVault);

    fillGeneratedBtn.addEventListener("click", () => {
        if (generatedPassword.value) {
            entryPassword.value = generatedPassword.value;
        }
    });

    saveEntryForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!vaultKey) return;

        const label = entryLabel.value.trim();
        const username = entryUsername.value.trim();
        const password = entryPassword.value;

        if (!label || !password) return;

        vaultEntries.unshift({
            id: crypto.randomUUID(),
            label,
            username,
            password,
            createdAt: Date.now()
        });

        await persistVault();
        saveEntryForm.reset();
        renderVaultList();
    });

    vaultSearch.addEventListener("input", renderVaultList);

    clearVaultBtn.addEventListener("click", async () => {
        if (!confirm("Delete your entire encrypted vault from this browser?")) {
            return;
        }
        localStorage.removeItem(STORAGE_KEY);
        lockVault();
        vaultAuthMessage.textContent = "Vault wiped. Create a new master password to start fresh.";
    });

    syncVaultAuthUI();
    animatePlaceholder();
});