# Colossal Password

<div align="center">
  <img src="assets/icons/logo-banner.png" alt="Colossal Password" width="100%">
</div>

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Web Crypto API](https://img.shields.io/badge/Web_Crypto_API-16A34A?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)

***Colossal Password*** *is a browser-based password generation and credential management application built using HTML, CSS and JavaScript. It brings together a customizable password generator, an interactive password strength checker and a locally encrypted password vault in a single responsive interface.*

*The application uses the Web Crypto API for random password generation, key derivation and vault encryption, without requiring a backend or external database.*

## Features

### Password Generator

- Select password lengths ranging from 8 to 64 characters.
- Generate randomized passwords containing uppercase letters, lowercase letters, numbers and special characters.
- Use browser-generated random values and shuffle the resulting characters.
- View generated passwords through an animated output field.
- Copy generated passwords to the clipboard.
- Transfer generated passwords to the vault.

### Password Strength Checker

- Evaluate manually entered passwords in real time.
- Display a dynamic strength bar with color-coded feedback.
- Classify passwords as Weak, Fair, Good or Colossal.
- Assess password length and character variety.

### Password Vault

- Create and unlock a vault using a master password.
- Store credentials with a service name, username and password.
- Encrypt vault entries using AES-GCM.
- Search saved entries by service name or username.
- Show, hide, copy and delete individual passwords.
- Lock the vault manually.
- Clear the entire vault with a confirmation prompt.

### User Interface

- Responsive green-and-white design.
- Hamburger navigation with a side drawer.
- Separate generator and vault views.
- Vault lock status indicator.
- Mobile-friendly layouts.
- Reduced-motion support for password output animations.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Responsive styling and interface design |
| JavaScript | Application logic and interactions |
| Web Crypto API | Random generation, key derivation and encryption |
| Local Storage | Encrypted vault persistence |

## Project Structure

```text
Colossal-Password/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
└── README.md
```

## Vault Encryption

*The vault implementation uses the following mechanisms:*

- **AES-GCM:** 256-bit encryption for stored credential entries.
- **PBKDF2:** Master-password-based key derivation using SHA-256 and 250,000 iterations.
- **Random salt:** A 16-byte salt for vault key derivation.
- **Random IV:** A 12-byte initialization vector generated for each encryption operation.
- **Local storage:** The encrypted vault payload is stored in the browser.

*The derived encryption key is held in application memory while the vault is unlocked. Locking the vault clears the application's references to the key and loaded entries.*

*Vault data is specific to the browser and site origin. Clearing browser storage can permanently remove the vault. This project has not undergone an independent security audit and should not be treated as a replacement for an audited password manager.*

## Getting Started

### Requirements

- A modern browser with Web Crypto API support.
- A local web server or HTTPS hosting environment.

### Run Locally

1. Clone the repository.

```bash
git clone https://github.com/Vimal9RAM-NAP/Colossal-Password.git
```

2. Navigate to the project directory.

```bash
cd Colossal-Password
```

3. Start a local server.

```bash
python3 -m http.server 8000
```

4. Open `http://localhost:8000` in your browser.

*Alternatively, use the Live Server extension in Visual Studio Code.*

## Usage

### Generate a Password

1. Open the password generator.
2. Select the desired password length.
3. Generate a new password.
4. Copy the result or transfer it to the vault.

### Check Password Strength

*Enter a password in the manual input field to view its estimated strength.*

*The strength indicator uses a simple length and character-variety scoring system rather than a comprehensive password-cracking analysis.*

### Manage Vault Entries

1. Open the navigation menu and select the vault.
2. Create a master password or unlock an existing vault.
3. Enter the service name, username and password.
4. Save the entry.
5. Use the search field and entry controls to manage stored credentials.

## Data and Privacy

*The application is designed to perform password generation and vault operations within the browser. It does not require a backend, user account or external database.*

*Vault entries are stored as an encrypted payload in local storage. The vault is not synchronized across devices or browsers.*

## License

This project is open source and available under the `MIT License`