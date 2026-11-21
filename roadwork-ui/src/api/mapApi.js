import api from './axiosConfig'

export const getMapPoints = () => api.get('/api/map/requests')