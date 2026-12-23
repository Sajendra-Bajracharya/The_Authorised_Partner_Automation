# QA Automation – Signup Process

Automated end-to-end positive signup test for [https://authorized-partner.vercel.app/](https://authorized-partner.vercel.app/) built with **Playwright** using the **Page Object Model (POM)** pattern and automated **Gmail API OTP verification**.

**Author:** Sajendra Bajracharya

---

## Project Structure

```text
.
├── pages/
│   └── SignupPage.js        # Page Object Model for all signup steps
├── tests/
│   └── signup.test.js       # End-to-end positive signup automation test
├── utils/
│   └── gmail-otp.js         # Gmail API helper for retrieving signup OTP
├── check-gmail.js           # Utility script to verify Gmail API connectivity
├── playwright.config.js     # Playwright configuration
├── package.json             # Project dependencies
├── test_report.pdf          # Test execution report (TC_SIGNUP_001)
├── .env                     # Local environment variables (gitignored)
├── Credentials.json         # Google OAuth client credentials (gitignored)
└── token.json               # Google OAuth token (gitignored)
```

---

## Environment / Setup

| Component | Version / Details |
| --- | --- |
| **Language** | JavaScript |
| **Runtime** | Node.js `v22.19.0` |
| **Framework / Test Runner** | Playwright (`@playwright/test` `^1.66.1`, installed `v1.66.1`) |
| **Design Pattern** | Page Object Model (`pages/SignupPage.js`) |
| **Browser / Driver** | Chromium `v161.0.8219.4` (also configured for Firefox & WebKit) |
| **Operating System** | Windows 11 Pro (26H2, Build `26300`) |
| **Key Dependencies** | `dotenv` (`^18.0.10`), `googleapis` (`^191.0.0`), `@google-cloud/local-auth` (`^3.0.1`), `@types/node` (`^26.6.12`) |

---

## Prerequisites

1. **Node.js** (v18 or later; tested on `v22.19.0`) and **npm** installed.
2. **Environment file (`.env`)** in the project root with:
   ```env
   TEST_EMAIL=sazzbazra@gmail.com
   TEST_PASSWORD=<your-test-password>
   ```
3. **Google Cloud Gmail API credentials** in the project root (both are gitignored):
   - `Credentials.json` – OAuth 2.0 client credentials with the `gmail.readonly` scope.
   - `token.json` – Generated automatically on first OAuth authorization.
   - *(Note: On case-sensitive filesystems such as Linux/CI, rename `Credentials.json` to lowercase `credentials.json` to match `utils/gmail-otp.js`.)*
4. **Verification document** available locally at `D:/File sharing.pdf` (or update `documentPath` in `tests/signup.test.js`).

---

## How to Run the Script

### 1. Install Dependencies
```bash
npm install
```

### 2. Install Playwright Browsers
```bash
npx playwright install
```

### 3. (Optional) Verify Gmail API Access
```bash
node check-gmail.js
```

### 4. Run the Signup Test

- **Run on Chromium (recommended / verified):**
  ```bash
  npx playwright test --project=chromium
  ```
- **Run headed (visible browser):**
  ```bash
  npx playwright test --project=chromium --headed
  ```
- **Run in UI mode:**
  ```bash
  npx playwright test --ui
  ```
- **Run across all configured browsers (Chromium, Firefox, WebKit):**
  ```bash
  npx playwright test
  ```

### 5. View the HTML Report
```bash
npx playwright show-report
```

> **Note:** To automatically capture screenshots on future test runs, add `screenshot: 'on'` inside the `use` block in `playwright.config.js`.

---

## Test Data & Accounts Used

### Agent Registration Account
| Field | Value |
| --- | --- |
| **First Name** | `Sajendra` |
| **Last Name** | `Bajracharya` |
| **Original Email** | `sazzbazra@gmail.com` |
| **Email Used per Run** | Dynamically generated with `+test<timestamp>` alias for repeat runs (e.g., `sazzbazra+test1797995387907@gmail.com`), so every run registers a unique account while OTP emails still arrive in `sazzbazra@gmail.com` |
| **Phone Number** | Randomly generated 10-digit Nepal mobile number using valid NTC/Ncell prefixes (`984`, `985`, `986`, `976`, `974`, `975`, `980`, `981`, `982`, `970`, `971`) + 7 random digits |
| **Password** | Loaded from `process.env.TEST_PASSWORD` in `.env` *(not stored in source control)* |
| **Email OTP** | Fetched automatically via Gmail API from `no-reply@theauthorizedpartner.com` (`Subject: Signup Confirm OTP`) |

### Multi-Step Form Data
| Step | Field | Value |
| --- | --- | --- |
| **Agency Details** | Name | `National College of Computer Studies` |
| | Role in Agency | `Educational Company` |
| | Email Address | `nccs@gmail.com` |
| | Website | `www.nccs.edu.np` |
| | Address | `Paknajol` |
| | Country | `Australia` |
| **Experience Details** | Years of Experience | `1` |
| | Students Recruited | `850` |
| | Focus Area | `Hotel Management` |
| | Success Metrics | `45` |
| | Services | `Career Counseling`, `Admission Applications` |
| **Verification & Preferences** | Business Registration Number | `45678` |
| | Preferred Country | `Australia` |
| | Institutions | `Universities`, `Colleges` |
| | Certification Details | `ISO certified` |
| | Document Upload | `D:/File sharing.pdf` |

---

## Latest Execution Result

See [test_report.pdf](./test_report.pdf) for the full report covering `TC_SIGNUP_001` (Positive Signup Flow):
- **Status:** PASS (`1 / 1` passed, `100%` pass rate)
- **Browser:** Chromium `v161.0.8219.4`
- **Duration:** `30.94 s` (`35.96 s` suite total)
- **Executed:** December 23, 2026
