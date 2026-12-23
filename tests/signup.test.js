import 'dotenv/config';
import { test, expect } from '@playwright/test';
import { getOTP } from '../utils/gmail-otp';
import { SignupPage } from '../pages/SignupPage';

function generateUniquePhone() {
    const validPrefixes = [
        // Nepal Telecom (NTC)
        '984', '985', '986', '976', '974', '975',
        // Ncell
        '980', '981', '982', '970', '971',
    ];
    const prefix = validPrefixes[Math.floor(Math.random() * validPrefixes.length)];
    const remainingDigits = Math.floor(Math.random() * 10_000_000)
        .toString()
        .padStart(7, '0');
    return `${prefix}${remainingDigits}`;
}

test('Signup automation', async ({ page }) => {
    // Allow sufficient time for Gmail OTP retrieval.
    test.setTimeout(120000);

    const signupPage = new SignupPage(page);
    const baseEmail = process.env.TEST_EMAIL;
    const uniqueEmail = `${baseEmail.split('@')[0]}+test${Date.now()}@${baseEmail.split('@')[1]}`;
    const uniquePhone = generateUniquePhone();

    //Open application and navigate to registration
    await signupPage.goto();
    await signupPage.goToRegister();
    await expect(page).toHaveURL('https://authorized-partner.vercel.app/register');

    // Accept terms
    await signupPage.acceptTerms();
    await expect(signupPage.agentProfileHeading).toBeVisible();

    //Fill registration details
    await signupPage.fillAgentProfile({
        firstName: 'Sajendra',
        lastName: 'Bajracharya',
        email: uniqueEmail,
        phone: uniquePhone,
        password: process.env.TEST_PASSWORD,
    });

    //Capture timestamp before requesting OTP
    const otpRequestedAt = Date.now();
    await signupPage.clickNext();

    //Wait for OTP verification page and verify OTP from Gmail
    await expect(signupPage.otpHeading).toBeVisible();
    const otp = await getOTP(otpRequestedAt, uniqueEmail);
    console.log('OTP retrieved successfully.');
    await signupPage.verifyOtp(otp);

    // STEP 6: Fill agency details
    await signupPage.fillAgencyDetails({
        name: 'National College of Computer Studies',
        role: 'Educational Company',
        email: 'nccs@gmail.com',
        website: 'www.nccs.edu.np',
        address: 'Paknajol',
        country: 'Australia',
    });

    // STEP 7: Fill experience details
    await signupPage.fillExperienceDetails({
        years: '1',
        studentsRecruited: '850',
        focusArea: 'Hotel Management',
        successMetrics: '45',
        services: ['Career Counseling', 'Admission Applications'],
    });

    // STEP 8: Fill verification details and submit
    await signupPage.fillVerificationDetails({
        registrationNumber: '45678',
        country: 'Australia',
        institutions: ['Universities', 'Colleges'],
        certification: 'ISO certified',
        documentPath: 'D:/File sharing.pdf',
    });

    await expect(signupPage.myProfileHeading).toBeVisible({ timeout: 10000 });
});
