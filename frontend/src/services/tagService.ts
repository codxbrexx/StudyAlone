import api from './api';

export interface TagItem {
  _id: string;
  name: string;
  color?: string;
}

export const tagService = {
  getTags: async (): Promise<TagItem[]> => {
    const response = await api.get('/tags');
    return response.data;
  },

  createTag: async (name: string, color?: string): Promise<TagItem> => {
    const response = await api.post('/tags', { name, color });
    return response.data;
  },

  deleteTag: async (id: string): Promise<{ id: string }> => {
    const response = await api.delete(`/tags/${id}`);
    return response.data;
  },
};
