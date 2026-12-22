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

    const validPrefixes = [
        // Nepal Telecom (NTC)
        '984', '985', '986', '976', '974', '975',
        // Ncell
        '980', '981', '982', '970', '971',
    ];

    const prefix = validPrefixes[
        Math.floor(Math.random() * validPrefixes.length)
    ];

    const remainingDigits = Math.floor(Math.random() * 10_000_000)
        .toString()
        .padStart(7, '0');

    const uniquePhone = `${prefix}${remainingDigits}`;

    await page.getByRole('textbox', {
        name: 'Phone Number',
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
    await page.getByRole('textbox', { name: 'Name' }).click();
    await page.getByRole('textbox', { name: 'Name' }).fill('National College of Computer Studies');
    await page.getByRole('textbox', { name: 'Role in Agency' }).click();
    await page.getByRole('textbox', { name: 'Role in Agency' }).fill('Educational Company');
    await page.getByRole('textbox', { name: 'Email Address' }).click();
    await page.getByRole('textbox', { name: 'Email Address' }).fill('nccs@gmail.com');
    await page.getByRole('textbox', { name: 'Website' }).click();
    await page.getByRole('textbox', { name: 'Website' }).fill('www.nccs.edu.np');
    await page.getByRole('textbox', { name: 'Address', exact: true }).click();
    await page.getByRole('textbox', { name: 'Address', exact: true }).fill('Paknajol');
    await page.getByRole('combobox').click();
    await page.getByRole('dialog').getByText('Australia', { exact: true }).click();
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('combobox').click();

    await page.locator('select').selectOption('1');
    await page.getByRole('spinbutton', { name: 'Number of Students Recruited' }).click();
    await page.getByRole('spinbutton', { name: 'Number of Students Recruited' }).fill('850');
    await page.getByRole('textbox', { name: 'Focus Area' }).click();
    await page.getByRole('textbox', { name: 'Focus Area' }).fill('Hotel Management');
    await page.getByRole('spinbutton', { name: 'Success Metrics' }).click();
    await page.getByRole('spinbutton', { name: 'Success Metrics' }).fill('45');
    await page.getByRole('checkbox', { name: 'Career Counseling' }).click();
    await page.getByRole('checkbox', { name: 'Admission Applications' }).click();
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('textbox', { name: 'Business Registration Number' }).click();
    await page.getByRole('textbox', { name: 'Business Registration Number' }).fill('45678');
    // await page.getByRole('combobox', { name: 'Preferred Countries' }).click();
    await page.getByRole('combobox').click();

    await page.locator('div.cursor-pointer')
        .filter({ has: page.getByText('Australia', { exact: true }) })
        .click();
    await page.getByRole('checkbox', { name: 'Universities' }).click();
    await page.getByRole('checkbox', { name: 'Colleges' }).click();
    await page.getByRole('textbox', { name: 'Certification Details (' }).click();
    await page.getByRole('textbox', { name: 'Certification Details (' }).fill('ISO certified');
    await page.locator('.flex.flex-col.items-center').first().click();
    await page.getByRole('button', { name: 'Choose File' })
        .first()
        .setInputFiles('D:/File sharing.pdf');
    await page.locator('button[type="submit"]').click();
    await expect(page.locator('h2')).toContainText('My Profile');

});
