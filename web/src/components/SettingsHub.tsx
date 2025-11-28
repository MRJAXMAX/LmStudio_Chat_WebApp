import { useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { ThemeSettings } from './settings/ThemeSettings';
import { AccessibilitySettings } from './settings/AccessibilitySettings';
import { DebugSettings } from './settings/DebugSettings';
import { UserSettings } from './settings/UserSettings';

type SettingsSection = 'main' | 'user' | 'themes' | 'accessibility' | 'debug';

interface SettingsHubProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsHub({ isOpen, onClose }: SettingsHubProps) {
  const [currentSection, setCurrentSection] = useState<SettingsSection>('main');
  const { exportSettings, importSettings, resetSettings } = useSettings();

  if (!isOpen) return null;

  const sections = [
    { id: 'user' as const, name: 'User', icon: '👤', description: 'Your name and identity' },
    { id: 'themes' as const, name: 'Themes', icon: '🎨', description: 'Customize colors and appearance' },
    { id: 'accessibility' as const, name: 'Accessibility', icon: '♿', description: 'Layout, spacing, and accessibility options' },
    { id: 'debug' as const, name: 'Debug', icon: '🐛', description: 'Orchestrator state, queue, and bot statuses' },
  ];

  const handleExport = () => {
    const json = exportSettings();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'app-settings.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const text = event.target?.result as string;
          if (importSettings(text)) {
            alert('Settings imported successfully!');
          } else {
            alert('Failed to import settings. Please check the file format.');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 fade-in">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Settings Modal - Centered */}
      <div className="relative w-full max-w-2xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden glass-panel" style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderColor: 'var(--color-border)'
      }}>
        {/* Header */}
        <div className="p-6 border-b flex items-center justify-between" style={{
          borderColor: 'var(--color-border)',
          background: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.1), transparent)'
        }}>
          <div className="flex-1">
            <h2 className="text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>Settings</h2>
            {currentSection !== 'main' && (
              <button
                onClick={() => setCurrentSection('main')}
                className="flex items-center gap-2 text-sm transition-colors mt-2"
                style={{ color: 'var(--color-text-secondary)' }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-text-primary)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-secondary)'}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Main
              </button>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-colors ml-4"
            style={{ 
              color: 'var(--color-text-secondary)',
              backgroundColor: 'transparent'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.05)';
              e.currentTarget.style.color = 'var(--color-text-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--color-text-secondary)';
            }}
            aria-label="Close settings"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {currentSection === 'main' && (
            <div className="p-6 space-y-3">
              {sections.map(section => (
                <button
                  key={section.id}
                  onClick={() => setCurrentSection(section.id)}
                  className="w-full p-4 rounded-xl border transition-all text-left group"
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.02)',
                    borderColor: 'var(--color-border)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.05)';
                    e.currentTarget.style.borderColor = 'var(--color-accent-primary)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.02)';
                    e.currentTarget.style.borderColor = 'var(--color-border)';
                  }}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-2xl">{section.icon}</div>
                    <div className="flex-1">
                      <div className="font-semibold transition-colors" style={{ color: 'var(--color-text-primary)' }}>
                        {section.name}
                      </div>
                      <div className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>{section.description}</div>
                    </div>
                    <svg className="w-5 h-5 transition-colors" style={{ color: 'var(--color-text-secondary)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </button>
              ))}
              
              <div className="pt-6 border-t space-y-2" style={{ borderColor: 'var(--color-border)' }}>
                <button
                  onClick={handleExport}
                  className="w-full px-4 py-2 rounded-lg border transition-colors"
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.02)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.02)';
                  }}
                >
                  Export Settings
                </button>
                <button
                  onClick={handleImport}
                  className="w-full px-4 py-2 rounded-lg border transition-colors"
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.02)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.02)';
                  }}
                >
                  Import Settings
                </button>
                <button
                  onClick={() => {
                    if (confirm('Are you sure you want to reset all settings to defaults?')) {
                      resetSettings();
                    }
                  }}
                  className="w-full px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-sm text-red-400 transition-colors"
                >
                  Reset to Defaults
                </button>
              </div>
            </div>
          )}

          {currentSection === 'user' && <UserSettings />}
          {currentSection === 'themes' && <ThemeSettings />}
          {currentSection === 'accessibility' && <AccessibilitySettings />}
          {currentSection === 'debug' && <DebugSettings />}
        </div>
      </div>
    </div>
  );
}

