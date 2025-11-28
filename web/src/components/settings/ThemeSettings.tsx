import { useSettings } from '../../contexts/SettingsContext';
import type { Theme } from '../../contexts/SettingsContext';

export function ThemeSettings() {
  const { settings, updateSettings } = useSettings();

  const themes: { value: Theme; label: string; description: string }[] = [
    { value: 'dark', label: 'Dark', description: 'Deep blacks with purple/blue accents' },
    { value: 'light', label: 'Light', description: 'Soft grays with blue accents' },
    { value: 'auto', label: 'Auto', description: 'Follows system preference' },
    { value: 'high-contrast', label: 'High Contrast', description: 'Maximum contrast for accessibility' },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Theme</h3>
        <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>Choose your preferred color scheme</p>
        
        <div className="space-y-2">
          {themes.map(theme => (
            <label
              key={theme.value}
              className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                settings.theme === theme.value
                  ? 'border-opacity-50'
                  : 'border-opacity-10 hover:border-opacity-20'
              }`}
              style={{
                backgroundColor: settings.theme === theme.value 
                  ? 'rgba(255, 255, 255, 0.1)' 
                  : 'rgba(255, 255, 255, 0.05)',
                borderColor: settings.theme === theme.value
                  ? 'var(--color-accent-primary)'
                  : 'var(--color-border)'
              }}
            >
              <input
                type="radio"
                name="theme"
                value={theme.value}
                checked={settings.theme === theme.value}
                onChange={(e) => updateSettings({ theme: e.target.value as Theme })}
                className="mt-1"
              />
              <div className="flex-1">
                <div className="font-medium" style={{ color: 'var(--color-text-primary)' }}>{theme.label}</div>
                <div className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>{theme.description}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Accent Colors</h3>
        <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>Customize accent color scheme</p>
        
        <div className="grid grid-cols-2 gap-3">
          {[
            { name: 'Purple/Blue', primary: '#8B5CF6', secondary: '#3B82F6' },
            { name: 'Green/Cyan', primary: '#10B981', secondary: '#06B6D4' },
            { name: 'Orange/Red', primary: '#F59E0B', secondary: '#EF4444' },
            { name: 'Pink/Magenta', primary: '#EC4899', secondary: '#A855F7' },
          ].map(scheme => {
            const isSelected = settings.accentColors?.primary === scheme.primary && 
                              settings.accentColors?.secondary === scheme.secondary;
            return (
              <button
                key={scheme.name}
                onClick={() => updateSettings({ 
                  accentColors: { primary: scheme.primary, secondary: scheme.secondary } 
                })}
                className="p-3 rounded-lg border transition-all text-left hover-lift"
                style={{
                  backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                  borderColor: isSelected ? 'var(--color-accent-primary)' : 'var(--color-border)',
                  borderWidth: isSelected ? '2px' : '1px',
                  boxShadow: isSelected ? '0 0 0 2px var(--color-accent-primary)' : 'none'
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className="w-6 h-6 rounded-full shadow-lg"
                    style={{ backgroundColor: scheme.primary }}
                  />
                  <div
                    className="w-6 h-6 rounded-full shadow-lg"
                    style={{ backgroundColor: scheme.secondary }}
                  />
                </div>
                <div className="text-xs font-medium" style={{ color: 'var(--color-text-primary)' }}>{scheme.name}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Custom Theme</h3>
        <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>Build your own color scheme</p>
        
        <button 
          className="w-full px-4 py-3 rounded-lg border transition-colors"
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
          Open Theme Builder
        </button>
      </div>
    </div>
  );
}

