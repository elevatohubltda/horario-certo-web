import api from "../api";

// Cadastro assistido: página pública /convite/:token (o token do link é a credencial)
export const getInvite = (token) => api.get(`/invite/${encodeURIComponent(token)}`);

export const acceptInvite = (token, payload) =>
    api.post(`/invite/${encodeURIComponent(token)}/accept`, payload);
