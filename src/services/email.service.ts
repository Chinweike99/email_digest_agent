import { gmail_v1 } from "googleapis";
import { getGmailClient } from "../utils/googleAuth";



export class EmailService {
    private gmail: gmail_v1.Gmail;

    constructor(){
        this.gmail = getGmailClient();
    }

    async getUnreadEmails(): Promise<{subject: string; snippet: string}[]>{
        const res = await this.gmail.users.messages.list({
            userId: 'me',
            q: 'is:unread',
            maxResults: 5
        });

        const messages = res.data.messages || [];
        const emails: {subject: string; snippet: string}[] = []

        for(const msg of messages){
            const details = await this.gmail.users.messages.get({
                userId: 'me',
                id: msg.id || ''
            });

            const headers = details.data.payload?.headers || [];
            const subjectHeader = headers.find(h => h.name === "Subject");
            const subject = subjectHeader?.value || '(No subject)';
            const snippet = details.data.snippet || '';

            emails.push({subject, snippet})
        }
        return emails;
    }

}
