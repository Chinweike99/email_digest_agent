import { google } from 'googleapis';
import { config } from '../config/env';

export const getGmailClient = () => {
    const { clientId, clientSecret, redirectUri, refreshToken } = config.google;

    const oauth2Client = new google.auth.OAuth2(
        clientId,
        clientSecret,
        redirectUri
    );
    oauth2Client.setCredentials({refresh_token : refreshToken});
    return google.gmail({version: 'v1', auth: oauth2Client})

}

