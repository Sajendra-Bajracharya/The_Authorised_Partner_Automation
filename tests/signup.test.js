import 'dotenv/config';
import { test, expect } from '@playwright/test';
import { getOTP } from '../utils/gmail-otp';

test('Signup automation', async ({ page }) => {

    // Allow sufficient time for Gmail OTP retrieval.
    test.setTimeout(120000);

    // STEP 1: Open application
    await page.goto('https://authorized-partner.vercel.app/');

    // STEP 2: Navigate to registration
    await page
        .getByRole('link', { name: 'Get Started' })
        .getByRole('button')
        .click();

    await expect(page).toHaveURL(
        'https://authorized-partner.vercel.app/register'
    );

    // STEP 3: Accept terms
    await page
        .getByRole('checkbox', {
            name: 'I agree to the Terms of'
        })
        .check();

    await page.getByRole('button', {
        name: 'Continue'
    }).click();

    await expect(
        page.getByRole('heading', {
            name: 'Complete Your Agent Profile'
        })
    ).toBeVisible();

    // STEP 4: Fill registration details
    await page.getByRole('textbox', {
        name: 'First Name'
    }).fill('Sajendra');

    await page.getByRole('textbox', {
        name: 'Last Name'
    }).fill('Bajracharya');
    const baseEmail = process.env.TEST_EMAIL;
    const uniqueEmail =
        `${baseEmail.split('@')[0]}+test${Date.now()}@${baseEmail.split('@')[1]}`;

    await page.getByRole('textbox', {
        name: 'Email Address'
    }).fill(uniqueEmail);

    const prefixes = ['97', '98'];

    const prefix = prefixes[
        Math.floor(Math.random() * prefixes.length)
    ];

    const remainingDigits = Math.floor(
        10000000 + Math.random() * 90000000
    );

    const uniquePhone = `${prefix}${remainingDigits}`;

    await page.getByRole('textbox', {
        name: 'Phone Number'
    }).fill(uniquePhone);

    await page.locator('input[name="password"]')
        .fill(process.env.TEST_PASSWORD);

    await page.locator('input[name="confirmPassword"]')
        .fill(process.env.TEST_PASSWORD);

    // STEP 5: Capture timestamp before requesting OTP
    const otpRequestedAt = Date.now(); // currebnt time 

    await page.getByRole('button', {
        name: 'Next'
    }).click();

    // STEP 6: Wait for OTP verification page
    await expect(
        page.getByRole('heading', {
            name: 'Email Verification code',
            exact: true
        })
    ).toBeVisible();

    // STEP 7: Retrieve OTP from Gmail
    const otp = await getOTP(otpRequestedAt, uniqueEmail);

    console.log('OTP retrieved successfully.');

    // STEP 8: Enter OTP
    await page.getByRole('textbox').fill(otp);

    // STEP 9: Verify OTP
    await page.getByRole('button', {
        name: 'Verify Code'
    }).click();

    // TODO: Add an assertion for the next registration step.
});
