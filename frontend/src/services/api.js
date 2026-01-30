import axios from 'axios';
import { villagesData, statesData, districtsData } from '../data/villagesData';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const getStates = async () => {
    try { return await api.get('/states'); }
    catch (e) { return { data: statesData }; }
};

export const getDistricts = async (stateId) => {
    try { return await api.get(`/districts/${stateId}`); }
    catch (e) { return { data: districtsData.filter(d => d.stateId === parseInt(stateId)) }; }
};

export const getVillages = async (districtId) => {
    try { return await api.get(`/villages/${districtId}`); }
    catch (e) { return { data: villagesData }; }
};

export const getVillageRisk = async (villageId) => {
    try { return await api.get(`/risk/village/${villageId}`); }
    catch (e) {
        const village = villagesData.find(v => v.id === parseInt(villageId));
        return { data: village || villagesData[0] };
    }
};

export const getRiskHistory = (villageId) => api.get(`/risk/village/${villageId}/history`).catch(() => ({ data: [] }));
export const getPredictions = (villageId, params = {}) => api.get(`/predictions/village/${villageId}`, { params }).catch(() => ({ data: {} }));

export default api;
