import { useState, useEffect } from 'react';
import axios from 'axios';
import type { Model } from '../types';

interface AddBotModalProps {
  onClose: () => void;
  onCreateBot: (name: string, model: string, systemPrompt: string) => Promise<void>;
}

export function AddBotModal(props: AddBotModalProps) {
  const [name, setName] = useState('');
  const [model, setModel] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingModels, setLoadingModels] = useState(true);
  const [modelError, setModelError] = useState<string | null>(null);

  useEffect(() => {
    const fetchModels = async () => {
      setLoadingModels(true);
      setModelError(null);
      try {
        const res = await axios.get('/api/models');
        if (Array.isArray(res.data)) {
          setModels(res.data);
          if (res.data.length > 0) {
            setModel(res.data[0].id);
          } else {
            setModelError('No models found. Make sure LM Studio is running and has a model loaded.');
          }
        } else {
          setModelError('Unexpected response format from server.');
        }
      } catch (error: any) {
        console.error('Error fetching models:', error);
        setModelError(error.response?.data?.error || error.message || 'Failed to fetch models. Make sure LM Studio is running on http://127.0.0.1:1234');
      } finally {
        setLoadingModels(false);
      }
    };
    fetchModels();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !model || !systemPrompt) {
      return;
    }
    setLoading(true);
    try {
      await props.onCreateBot(name, model, systemPrompt);
    } catch (error) {
      console.error('Error creating bot:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 fade-in">
      <div className="glass-panel rounded-2xl p-6 w-full max-w-md border border-white/10 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
            Create New Bot
          </h2>
          <button
            onClick={props.onClose}
            className="p-2 hover:bg-white/10 rounded-xl transition-all hover-lift"
          >
            <svg className="w-5 h-5 text-gray-400 hover:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-2.5 text-gray-300">Bot Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/30 text-gray-100 placeholder:text-gray-500 transition-all"
              placeholder="e.g., Jax, Gaia, Sage"
              required
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2.5 text-gray-300">Model</label>
            {loadingModels ? (
              <div className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-400 flex items-center gap-2">
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Loading models...
              </div>
            ) : modelError ? (
              <div className="space-y-3">
                <div className="w-full px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400">
                  {modelError}
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    setLoadingModels(true);
                    setModelError(null);
                    try {
                      const res = await axios.get('/api/models');
                      if (Array.isArray(res.data)) {
                        setModels(res.data);
                        if (res.data.length > 0) {
                          setModel(res.data[0].id);
                        }
                      }
                    } catch (error: any) {
                      setModelError(error.response?.data?.error || error.message || 'Failed to fetch models');
                    } finally {
                      setLoadingModels(false);
                    }
                  }}
                  className="text-xs text-purple-400 hover:text-purple-300 underline transition-colors"
                >
                  Retry
                </button>
              </div>
            ) : models.length === 0 ? (
              <div className="w-full px-4 py-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl text-sm text-yellow-400">
                No models available. Make sure LM Studio is running and has a model loaded.
              </div>
            ) : (
              <select
                value={model}
                onChange={e => setModel(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/30 text-gray-100 transition-all"
                required
              >
                {models.map(m => (
                  <option key={m.id} value={m.id} className="bg-slate-900">
                    {m.id}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2.5 text-gray-300">System Prompt</label>
            <textarea
              value={systemPrompt}
              onChange={e => setSystemPrompt(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/30 font-mono text-sm text-gray-100 placeholder:text-gray-500 transition-all resize-none"
              rows={4}
              placeholder="You are a helpful AI assistant..."
              required
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={props.onClose}
              className="flex-1 px-4 py-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all font-medium text-gray-300 hover-lift border border-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500/30 to-blue-500/30 hover:from-purple-500/40 hover:to-blue-500/40 text-purple-200 rounded-xl transition-all font-medium hover-lift border border-purple-500/30 shadow-lg disabled:opacity-50 disabled:hover-lift-none"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Creating...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Create Bot
                </span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

