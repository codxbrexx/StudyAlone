import api from './api';

export interface TimerPreset {
  _id: string;
  name: string;
  pomodoro: number;
  shortBreak: number;
  longBreak: number;
  removable?: boolean;
}

export const timerPresetService = {
  getPresets: async () => {
    const response = await api.get('/presets');
    return response.data;
  },
  
  createPreset: async (preset: Omit<TimerPreset, '_id' | 'removable'>) => {
    const response = await api.post('/presets', preset);
    return response.data;
  },
  
  deletePreset: async (id: string) => {
    const response = await api.delete(`/presets/${id}`);
    return response.data;
  }
};
