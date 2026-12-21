
const { google } = require("googleapis");
const { authenticate } = require("@google-cloud/local-auth");
const fs = require("fs").promises;
const path = require("path");

const CREDENTIALS_PATH = path.join(
    process.cwd(),
    "credentials.json"
);

const TOKEN_PATH = path.join(
    process.cwd(),
    "token.json"
);

const SCOPES = [
    "https://www.googleapis.com/auth/gmail.readonly"
];

const SENDER = "no-reply@theauthorizedpartner.com";
const SUBJECT = "Signup Confirm OTP";

// STEP 1: Gmail authentication
async function authorize() {
    const credentialsData = await fs.readFile(
        CREDENTIALS_PATH,
        "utf-8"
    );

    const credentials = JSON.parse(credentialsData);
    const keys = credentials.installed || credentials.web;

    if (!keys) {
        throw new Error("Invalid credentials.json");
    }

    try {
        const tokenData = await fs.readFile(
            TOKEN_PATH,
            "utf-8"
        );

        const auth = new google.auth.OAuth2(
            keys.client_id,
            keys.client_secret,
            keys.redirect_uris?.[0]
        );

        auth.setCredentials(JSON.parse(tokenData));

        return auth;

    } catch (error) {
        if (error.code !== "ENOENT") {
            throw error;
        }

        console.log("Starting Gmail authentication...");

        const auth = await authenticate({
            scopes: SCOPES,
            keyfilePath: CREDENTIALS_PATH
        });

        await fs.writeFile(
            TOKEN_PATH,
            JSON.stringify(auth.credentials, null, 2)
        );

        return auth;
    }
}

// STEP 2: Extract email body recursively
function extractBody(payload) {
    let body = "";

    if (payload.body?.data) {
        body += Buffer.from(
            payload.body.data,
            "base64url"
        ).toString("utf8");
    }

    if (payload.parts) {
        for (const part of payload.parts) {
            body += extractBody(part);
        }
    }

    return body;
}

// STEP 3: Retrieve OTP from Gmail

async function getOTP(requestedAt) {
    const auth = await authorize();

    const gmail = google.gmail({
        version: "v1",
        auth
    });

    const query =
        'from:no-reply@theauthorizedpartner.com subject:"Signup Confirm OTP"';

    const timeout = 60000;
    const interval = 3000;

    // Allow a small tolerance for timing differences.
    const earliestAllowedTime = requestedAt - 30000; // slack 

    const startTime = Date.now();

    console.log("Waiting for OTP email...");

    while (Date.now() - startTime < timeout) {

        const response = await gmail.users.messages.list({
            userId: "me",
            q: query,
            maxResults: 20
        });

        const messages = response.data.messages || [];

        for (const message of messages) {

            const email = await gmail.users.messages.get({
                userId: "me",
                id: message.id,
                format: "full"
            });

            const emailDate = Number(email.data.internalDate);

            // Reject emails older than the tolerance window.
            if (emailDate < earliestAllowedTime) {
                continue;
            }

            function extractBody(payload) {
                let body = "";

                if (payload.body?.data) {
                    body += Buffer.from(
                        payload.body.data,
                        "base64url"
                    ).toString("utf8");
                }

                if (payload.parts) {
                    for (const part of payload.parts) {
                        body += extractBody(part);
                    }
                }

                return body;
            }

            const emailBody = extractBody(email.data.payload);

            // Extract six-digit OTP.
            const match = emailBody.match(/\b(\d{6})\b/);

            if (match) {
                console.log("OTP received successfully!");
                return match[1];
            }
        }

        await new Promise(resolve =>
            setTimeout(resolve, interval)
        );
    }

    throw new Error("OTP not received within 60 seconds.");
}


// STEP 4: Export functions
module.exports = {
    authorize,
    getOTP
};
