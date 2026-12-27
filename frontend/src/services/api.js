import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({ baseURL: API_BASE });

export const uploadVideo = (file) => api.post("/upload", file, { headers: { "Content-Type": "multipart/form-data" } });

export const generateCaptions = (filePath, language = "ar") =>
  api.post("/captions", { file_path: filePath, language });

export const listVoices = () => api.get("/voices");

export const synthesizeVoice = (text, voice) => api.post("/synthesize", { text, voice });

export const listSfx = () => api.get("/sfx");

export const selectSfx = (contextWords, limit = 3) =>
  api.post("/sfx/select", { context_words: contextWords, limit });

export const listBrands = () => api.get("/brands");
export const getDefaultBrand = () => api.get("/brands/default");
export const createBrand = (data) => api.post("/brands", data);
export const updateBrand = (id, data) => api.put(`/brands/${id}`, data);
export const deleteBrand = (id) => api.delete(`/brands/${id}`);

export const exportVideo = (payload) => api.post("/export", payload);

export default api;
