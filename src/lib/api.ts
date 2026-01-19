import axios from 'axios';
import { appConfig } from '../config/appConfig';

export const api = axios.create({
    baseURL: `${appConfig.apiBaseUrl}/api`,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const setAuthToken = (token: string | null) => {
    if (token) {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
        delete api.defaults.headers.common['Authorization'];
    }
};
