import axios from 'axios';

const PYTHON_API_URL = 'http://localhost:8000/api';

const api = axios.create({
    baseURL: PYTHON_API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const publicBotChat = async (question) => {
    try {
        const response = await api.post('/public-bot/chat', { question });
        return response.data;
    } catch (error) {
        console.error('Error contacting public bot:', error);
        throw error;
    }
};

export const firmBotChat = async (question) => {
    try {
        const response = await api.post('/firm-bot/chat', { question });
        return response.data;
    } catch (error) {
        console.error('Error contacting firm bot:', error);
        throw error;
    }
};

export const startMockTrial = async (trialData) => {
    try {
        const response = await api.post('/mock-trial/simulate', trialData);
        return response.data;
    } catch (error) {
        console.error('Error starting mock trial:', error);
        throw error;
    }
};

export const respondToMockTrial = async (mockTrialId, lawyerReply) => {
    try {
        const response = await api.post(`/mock-trial/respond/${mockTrialId}`, {
            lawyer_reply: lawyerReply
        });
        return response.data;
    } catch (error) {
        console.error('Error responding to mock trial:', error);
        throw error;
    }
};

export const endMockTrial = async (mockTrialId) => {
    try {
        const response = await api.post(`/mock-trial/end/${mockTrialId}`, {}, {
            responseType: 'blob' // Important for PDF download
        });
        return response.data;
    } catch (error) {
        console.error('Error ending mock trial:', error);
        throw error;
    }
};

export const searchLawyers = async (city, caseType) => {
    try {
        const response = await api.post('/lawyers/search', { city, case_type: caseType });
        return response.data;
    } catch (error) {
        console.error('Error searching lawyers:', error);
        throw error;
    }
};

export const checkVectorHealth = async () => {
    try {
        const response = await api.get('/vector/health');
        return response.data;
    } catch (error) {
        console.error('Error checking vector health:', error);
        throw error;
    }
};

export default api;
