const { google } = require("googleapis");
const { authorize } = require("./utils/gmail-otp");

async function checkGmail() {
    const auth = await authorize();

    const gmail = google.gmail({
        version: "v1",
        auth
    });

    const response = await gmail.users.messages.list({
        userId: "me",
        q: "from:no-reply@theauthorizedpartner.com",
        maxResults: 5
    });

    for (const message of response.data.messages || []) {
        const email = await gmail.users.messages.get({
            userId: "me",
            id: message.id,
            format: "full"
        });

        console.log({
            id: message.id,
            internalDate: email.data.internalDate,
            receivedAt: new Date(Number(email.data.internalDate)),
            subject: email.data.payload.headers.find(
                h => h.name.toLowerCase() === "subject"
            )?.value
        });
    }
}

checkGmail().catch(console.error);