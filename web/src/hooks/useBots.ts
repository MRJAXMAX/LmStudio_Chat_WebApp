import { useState, useCallback } from 'react';
import axios from 'axios';
import type { Bot, Model } from '../types';

export function useBots() {
  const [bots, setBots] = useState<Bot[]>([]);
  const [selectedBot, setSelectedBot] = useState<Bot | null>(null);
  const [models, setModels] = useState<Model[]>([]);

  const refreshBots = useCallback(async () => {
    try {
      const response = await axios.get('/api/bots');
      const updatedBots = response.data;
      
      // Update selectedBot ID before updating bots to avoid stale reference
      const currentSelectedId = selectedBot?.config.id;
      
      setBots(updatedBots);
      
      // Update selectedBot if it exists to get the latest data
      if (currentSelectedId) {
        const updatedSelectedBot = updatedBots.find((b: Bot) => b.config.id === currentSelectedId);
        if (updatedSelectedBot) {
          setSelectedBot(updatedSelectedBot);
        }
      } else if (updatedBots.length > 0 && !selectedBot) {
        setSelectedBot(updatedBots[0]);
      }
    } catch (error) {
      console.error('Error fetching bots:', error);
    }
  }, [selectedBot?.config.id]);

  const refreshModels = useCallback(async () => {
    try {
      const response = await axios.get('/api/models');
      // Ensure we always have an array, even if response is empty or invalid
      if (Array.isArray(response.data)) {
        setModels(response.data);
      } else {
        console.warn('Models response is not an array:', response.data);
        setModels([]);
      }
    } catch (error: any) {
      console.error('Error fetching models:', error);
      // Set empty array on error so UI doesn't break
      setModels([]);
    }
  }, []);

  const selectBot = useCallback((bot: Bot) => {
    setSelectedBot(bot);
  }, []);

  const createBot = useCallback(async (name: string, model: string, systemPrompt: string) => {
    try {
      const response = await axios.post('/api/bots', { name, model, systemPrompt });
      const newBot = response.data;
      setBots(prev => [...prev, newBot]);
      setSelectedBot(newBot);
      return newBot;
    } catch (error) {
      console.error('Error creating bot:', error);
      throw error;
    }
  }, []);

  const updateBot = useCallback(async (id: string, updates: Partial<Bot['config']>) => {
    try {
      const response = await axios.put(`/api/bots/${id}`, updates);
      const updatedBot = response.data;
      setBots(prev => prev.map(b => b.config.id === id ? updatedBot : b));
      if (selectedBot?.config.id === id) {
        setSelectedBot(updatedBot);
      }
      return updatedBot;
    } catch (error) {
      console.error('Error updating bot:', error);
      throw error;
    }
  }, [selectedBot]);

  const updateBotMemory = useCallback(async (id: string, memory: Bot['memory']) => {
    try {
      await axios.put(`/api/bots/${id}/memory`, { memory });
      await refreshBots();
    } catch (error) {
      console.error('Error updating bot memory:', error);
      throw error;
    }
  }, [refreshBots]);

  const deleteBot = useCallback(async (id: string) => {
    try {
      await axios.delete(`/api/bots/${id}`);
      setBots(prev => {
        const filtered = prev.filter(b => b.config.id !== id);
        if (selectedBot?.config.id === id) {
          setSelectedBot(filtered.length > 0 ? filtered[0] : null);
        }
        return filtered;
      });
    } catch (error) {
      console.error('Error deleting bot:', error);
      throw error;
    }
  }, [selectedBot]);

  const clearBotMemory = useCallback(async (id: string) => {
    try {
      await axios.post(`/api/bots/${id}/memory/clear`);
      await refreshBots();
    } catch (error) {
      console.error('Error clearing bot memory:', error);
      throw error;
    }
  }, [refreshBots]);

  return {
    bots,
    selectedBot,
    models,
    selectBot,
    createBot,
    updateBot,
    updateBotMemory,
    deleteBot,
    clearBotMemory,
    refreshBots,
    refreshModels,
  };
}

