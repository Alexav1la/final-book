import { api } from './api';
import { Book, CreateBookRequest, Review } from './auth';

const mapLibroResponse = (libro: any): Book => {
  const publicationDateValue = libro.fecha_publicacion ?? libro.publicationDate ?? '';
  const normalizedDate = typeof publicationDateValue === 'string'
    ? publicationDateValue.split('T')[0]
    : publicationDateValue instanceof Date
    ? publicationDateValue.toISOString().split('T')[0]
    : '';

  return {
    id: libro.id_libro?.toString() ?? libro.id?.toString() ?? '',
    title: libro.titulo ?? libro.title ?? '',
    author: libro.autor ?? libro.author ?? '',
    description: libro.descripcion ?? libro.description ?? '',
    coverUrl: libro.portada_url ?? libro.coverUrl ?? '',
    rating: typeof libro.rating === 'number' ? libro.rating : 0,
    genre: libro.categoria ?? libro.genre ?? '',
    language: libro.language ?? libro.idioma ?? 'Español',
    publicationDate: normalizedDate || new Date().toISOString().split('T')[0],
    userId: libro.userId ?? libro.user_id ?? '',
    createdAt: libro.createdAt ?? libro.created_at ?? '',
    updatedAt: libro.updatedAt ?? libro.updated_at ?? '',
  };
};

export const bookService = {
  // Libros
  async createBook(data: CreateBookRequest): Promise<Book> {
    const payload = {
      titulo: data.title,
      autor: data.author,
      descripcion: data.description,
      portada_url: data.coverUrl ?? '',
      categoria: data.genre,
      fecha_publicacion: data.publicationDate,
      language: data.language,
      rating: data.rating,
    };

    const response = await api.post<any>('/api/libros', payload);
    const libro = response.data;

    return mapLibroResponse(libro);
  },

  async uploadBookCover(uri: string): Promise<string> {
    const response = await api.uploadImage(uri, 'books');
    return response.data.url;
  },

  async getBooks(params?: {
    page?: number;
    limit?: number;
    genre?: string;
    search?: string;
  }): Promise<Book[]> {
    const response = await api.get<any[]>('/api/libros', { params });
    return response.data.map(mapLibroResponse);
  },

  async getBookById(id: string): Promise<Book> {
    const response = await api.get<any>(`/api/libros/${id}`);
    return mapLibroResponse(response.data);
  },

  async getUserBooks(userId: string): Promise<Book[]> {
    const response = await api.get<any[]>(`/api/libros/usuario/${userId}`);
    return response.data.map(mapLibroResponse);
  },

  async updateBook(id: string, data: Partial<Book>): Promise<Book> {
    const response = await api.put<any>(`/api/libros/${id}`, data);
    return mapLibroResponse(response.data);
  },

  async deleteBook(id: string): Promise<void> {
    await api.delete(`/api/libros/${id}`);
  },

  // Reseñas de los libros (opiniones)
  async addReview(bookId: string, data: { rating: number; comment: string }): Promise<Review> {
    const response = await api.post<Review>(`/api/opiniones`, {
      id_libro: parseInt(bookId),
      ...data,
    });
    return response.data;
  },

  async getBookReviews(bookId: string): Promise<Review[]> {
    const response = await api.get<Review[]>(`/api/libros/${bookId}/reviews`);
    return response.data;
  },

  async toggleFavorite(bookId: string): Promise<{ isFavorite: boolean }> {
    const response = await api.post<{ isFavorite: boolean }>(`/api/libros/${bookId}/favorite`);
    return response.data;
  },

  async getFavoriteBooks(): Promise<Book[]> {
    const response = await api.get<any[]>('/api/libros/favorites');
    return response.data.map(mapLibroResponse);
  },
};

