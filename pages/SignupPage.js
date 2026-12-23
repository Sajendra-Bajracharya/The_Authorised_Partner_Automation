export class SignupPage {
    constructor(page) {
        this.page = page;

        // Landing & Terms
        this.getStartedButton = page.getByRole('link', { name: 'Get Started' }).getByRole('button');
        this.termsCheckbox = page.getByRole('checkbox', { name: 'I agree to the Terms of' });
        this.continueButton = page.getByRole('button', { name: 'Continue' });
        this.agentProfileHeading = page.getByRole('heading', { name: 'Complete Your Agent Profile' });

        // Shared controls
        this.nextButton = page.getByRole('button', { name: 'Next' });
        this.emailInput = page.getByRole('textbox', { name: 'Email Address' });
        this.combobox = page.getByRole('combobox');

        // Step 1: Agent Profile
        this.firstNameInput = page.getByRole('textbox', { name: 'First Name' });
        this.lastNameInput = page.getByRole('textbox', { name: 'Last Name' });
        this.phoneInput = page.getByRole('textbox', { name: 'Phone Number' });
        this.passwordInput = page.locator('input[name="password"]');
        this.confirmPasswordInput = page.locator('input[name="confirmPassword"]');

        // Step 2: Email OTP Verification
        this.otpHeading = page.getByRole('heading', { name: 'Email Verification code', exact: true });
        this.otpInput = page.getByRole('textbox');
        this.verifyCodeButton = page.getByRole('button', { name: 'Verify Code' });

        // Step 3: Agency Details
        this.agencyNameInput = page.getByRole('textbox', { name: 'Name' });
        this.roleInput = page.getByRole('textbox', { name: 'Role in Agency' });
        this.websiteInput = page.getByRole('textbox', { name: 'Website' });
        this.addressInput = page.getByRole('textbox', { name: 'Address', exact: true });
        this.dialog = page.getByRole('dialog');

        // Step 4: Professional Experience
        this.experienceSelect = page.locator('select');
        this.studentsRecruitedInput = page.getByRole('spinbutton', { name: 'Number of Students Recruited' });
        this.focusAreaInput = page.getByRole('textbox', { name: 'Focus Area' });
        this.successMetricsInput = page.getByRole('spinbutton', { name: 'Success Metrics' });

        // Step 5: Verification & Preferences
        this.registrationNumberInput = page.getByRole('textbox', { name: 'Business Registration Number' });
        this.certificationInput = page.getByRole('textbox', { name: 'Certification Details (' });
        this.fileInput = page.getByRole('button', { name: 'Choose File' }).first();
        this.submitButton = page.locator('button[type="submit"]');

        // Success
        this.myProfileHeading = page.getByRole('heading', { name: 'My Profile' });
    }

    async goto() {
        await this.page.goto('https://authorized-partner.vercel.app/');
    }

    async goToRegister() {
        await this.getStartedButton.click();
    }

    async acceptTerms() {
        await this.termsCheckbox.check();
        await this.continueButton.click();
    }

    async fillAgentProfile({ firstName, lastName, email, phone, password }) {
        await this.firstNameInput.fill(firstName);
        await this.lastNameInput.fill(lastName);
        await this.emailInput.fill(email);
        await this.phoneInput.fill(phone);
        await this.passwordInput.fill(password);
        await this.confirmPasswordInput.fill(password);
    }

    async clickNext() {
        await this.nextButton.click();
    }

    async verifyOtp(otp) {
        await this.otpInput.fill(otp);
        await this.verifyCodeButton.click();
    }

    async fillAgencyDetails({ name, role, email, website, address, country }) {
        await this.agencyNameInput.fill(name);
        await this.roleInput.fill(role);
        await this.emailInput.fill(email);
        await this.websiteInput.fill(website);
        await this.addressInput.fill(address);
        await this.combobox.click();
        await this.dialog.getByText(country, { exact: true }).click();
        await this.clickNext();
    }

    async fillExperienceDetails({ years, studentsRecruited, focusArea, successMetrics, services }) {
        await this.combobox.click();
        await this.experienceSelect.selectOption(years);
        await this.studentsRecruitedInput.fill(studentsRecruited);
        await this.focusAreaInput.fill(focusArea);
        await this.successMetricsInput.fill(successMetrics);

        for (const service of services) {
            await this.page.getByRole('checkbox', { name: service }).click();
        }

        await this.clickNext();
    }

    async fillVerificationDetails({ registrationNumber, country, institutions, certification, documentPath }) {
        await this.registrationNumberInput.fill(registrationNumber);
        await this.combobox.click();
        await this.page
            .locator('div.cursor-pointer')
            .filter({ has: this.page.getByText(country, { exact: true }) })
            .click();

        for (const institution of institutions) {
            await this.page.getByRole('checkbox', { name: institution }).click();
        }

        await this.certificationInput.fill(certification);
        await this.fileInput.setInputFiles(documentPath);
        await this.submitButton.click();
    }
}
