import { api } from './api';

export interface Opinion {
  id_opinion: number;
  id_usuario: number;
  id_libro: number;
  puntuacion: number;
  comentario?: string;
  texto?: string; // Campo alternativo del backend
  fecha_creacion?: string;
  fecha?: string; // Campo alternativo del backend
}

export interface CreateOpinionRequest {
  id_usuario: number;
  id_libro: number;
  puntuacion: number;
  comentario?: string;
}

export const opinionService = {
  async createOpinion(data: CreateOpinionRequest): Promise<Opinion> {
    const response = await api.post<Opinion>('/api/opiniones', data);
    return response.data;
  },

  async getOpinionById(id: number): Promise<Opinion> {
    const response = await api.get<Opinion>(`/api/opiniones/${id}`);
    return response.data;
  },

  async getOpinionesByUsuario(id_usuario: number): Promise<Opinion[]> {
    const response = await api.get<Opinion[]>(`/api/opiniones/usuario/${id_usuario}`);
    return response.data;
  },

  async getOpinionesByLibro(id_libro: number): Promise<Opinion[]> {
    try {
      const response = await api.get<Opinion[]>(`/api/opiniones/libro/${id_libro}`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener opiniones del libro:', error);
      return [];
    }
  },

  async updateOpinion(id: number, data: Partial<Opinion>): Promise<Opinion> {
    const response = await api.put<Opinion>(`/api/opiniones/${id}`, data);
    return response.data;
  },

  async deleteOpinion(id: number): Promise<void> {
    await api.delete(`/api/opiniones/${id}`);
  },
};

