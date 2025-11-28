import { useSettings } from '../../contexts/SettingsContext';
import type { Density, SidebarPosition, ConfigPanelMode } from '../../contexts/SettingsContext';

export function AccessibilitySettings() {
  const { settings, updateSettings } = useSettings();

  const densities: { value: Density; label: string; description: string; sidebarWidth: number; messageSpacing: number; componentPadding: number; fontSize: number }[] = [
    { value: 'compact', label: 'Compact', description: 'Tight spacing, more content visible', sidebarWidth: 200, messageSpacing: 8, componentPadding: 12, fontSize: 13 },
    { value: 'comfortable', label: 'Comfortable', description: 'Balanced spacing (recommended)', sidebarWidth: 240, messageSpacing: 16, componentPadding: 16, fontSize: 14 },
    { value: 'spacious', label: 'Spacious', description: 'Generous spacing for accessibility', sidebarWidth: 280, messageSpacing: 24, componentPadding: 20, fontSize: 16 },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Density Section */}
      <div>
        <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Layout Density</h3>
        <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>Control spacing and component sizes</p>
        
        <div className="space-y-2">
          {densities.map(density => (
            <label
              key={density.value}
              className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                settings.density === density.value
                  ? 'border-opacity-50'
                  : 'border-opacity-10 hover:border-opacity-20'
              }`}
              style={{
                backgroundColor: settings.density === density.value 
                  ? 'rgba(0, 0, 0, 0.05)' 
                  : 'rgba(0, 0, 0, 0.02)',
                borderColor: settings.density === density.value
                  ? 'var(--color-accent-primary)'
                  : 'var(--color-border)'
              }}
            >
              <input
                type="radio"
                name="density"
                value={density.value}
                checked={settings.density === density.value}
                onChange={(e) => {
                  const newDensity = e.target.value as Density;
                  const densityConfig = densities.find(d => d.value === newDensity);
                  if (densityConfig) {
                    updateSettings({ 
                      density: newDensity,
                      sidebarWidth: densityConfig.sidebarWidth,
                      messageSpacing: densityConfig.messageSpacing,
                      componentPadding: densityConfig.componentPadding,
                      fontSize: densityConfig.fontSize,
                    });
                  }
                }}
                className="mt-1"
              />
              <div className="flex-1">
                <div className="font-medium" style={{ color: 'var(--color-text-primary)' }}>{density.label}</div>
                <div className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>{density.description}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Custom Spacing Section */}
      <div>
        <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Custom Spacing</h3>
        <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>Fine-tune spacing values</p>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>
              Sidebar Width: {settings.sidebarWidth}px
            </label>
            <input
              type="range"
              min="180"
              max="320"
              step="10"
              value={settings.sidebarWidth}
              onChange={(e) => updateSettings({ sidebarWidth: parseInt(e.target.value) })}
              className="w-full"
              style={{ accentColor: 'var(--color-accent-primary)' }}
            />
          </div>
          
          <div>
            <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>
              Message Spacing: {settings.messageSpacing}px
            </label>
            <input
              type="range"
              min="4"
              max="32"
              step="2"
              value={settings.messageSpacing}
              onChange={(e) => updateSettings({ messageSpacing: parseInt(e.target.value) })}
              className="w-full"
              style={{ accentColor: 'var(--color-accent-primary)' }}
            />
          </div>
          
          <div>
            <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>
              Component Padding: {settings.componentPadding}px
            </label>
            <input
              type="range"
              min="8"
              max="24"
              step="2"
              value={settings.componentPadding}
              onChange={(e) => updateSettings({ componentPadding: parseInt(e.target.value) })}
              className="w-full"
              style={{ accentColor: 'var(--color-accent-primary)' }}
            />
          </div>

          <div>
            <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>
              Base Font Size: {settings.fontSize}px
            </label>
            <input
              type="range"
              min="12"
              max="18"
              step="1"
              value={settings.fontSize}
              onChange={(e) => updateSettings({ fontSize: parseInt(e.target.value) })}
              className="w-full"
              style={{ accentColor: 'var(--color-accent-primary)' }}
            />
          </div>
        </div>
      </div>

      {/* Layout Options Section */}
      <div>
        <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Layout Options</h3>
        <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>Configure panel positions</p>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>Sidebar Position</label>
            <div className="grid grid-cols-3 gap-2">
              {(['left', 'right', 'hidden'] as SidebarPosition[]).map(position => (
                <button
                  key={position}
                  onClick={() => updateSettings({ sidebarPosition: position })}
                  className={`p-3 rounded-lg border text-sm capitalize transition-all ${
                    settings.sidebarPosition === position
                      ? 'border-opacity-50'
                      : 'border-opacity-10 hover:border-opacity-20'
                  }`}
                  style={{
                    backgroundColor: settings.sidebarPosition === position
                  ? 'rgba(0, 0, 0, 0.05)'
                  : 'rgba(0, 0, 0, 0.02)',
                    borderColor: settings.sidebarPosition === position
                      ? 'var(--color-accent-primary)'
                      : 'var(--color-border)',
                    color: 'var(--color-text-primary)'
                  }}
                >
                  {position}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>Config Panel Mode</label>
            <div className="space-y-2">
              {(['right', 'left', 'bottom', 'modal'] as ConfigPanelMode[]).map(mode => (
                <label
                  key={mode}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                    settings.configPanelMode === mode
                      ? 'border-opacity-50'
                      : 'border-opacity-10 hover:border-opacity-20'
                  }`}
                  style={{
                    backgroundColor: settings.configPanelMode === mode
                  ? 'rgba(0, 0, 0, 0.05)'
                  : 'rgba(0, 0, 0, 0.02)',
                    borderColor: settings.configPanelMode === mode
                      ? 'var(--color-accent-primary)'
                      : 'var(--color-border)'
                  }}
                >
                  <input
                    type="radio"
                    name="configPanelMode"
                    value={mode}
                    checked={settings.configPanelMode === mode}
                    onChange={(e) => updateSettings({ configPanelMode: e.target.value as ConfigPanelMode })}
                  />
                  <span className="text-sm capitalize" style={{ color: 'var(--color-text-primary)' }}>{mode}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Visual Accessibility Section */}
      <div>
        <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Visual Accessibility</h3>
        <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>Adjust text and visual elements</p>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>
              Font Size Multiplier: {settings.accessibility.fontSizeMultiplier}x
            </label>
            <input
              type="range"
              min="0.8"
              max="2.0"
              step="0.1"
              value={settings.accessibility.fontSizeMultiplier}
              onChange={(e) => updateSettings({
                accessibility: {
                  ...settings.accessibility,
                  fontSizeMultiplier: parseFloat(e.target.value),
                },
              })}
              className="w-full"
              style={{ accentColor: 'var(--color-accent-primary)' }}
            />
          </div>
          
          <div>
            <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>
              Line Height: {settings.accessibility.lineHeight}
            </label>
            <input
              type="range"
              min="1.2"
              max="2.0"
              step="0.1"
              value={settings.accessibility.lineHeight}
              onChange={(e) => updateSettings({
                accessibility: {
                  ...settings.accessibility,
                  lineHeight: parseFloat(e.target.value),
                },
              })}
              className="w-full"
              style={{ accentColor: 'var(--color-accent-primary)' }}
            />
          </div>
          
          <div>
            <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>
              Letter Spacing: {settings.accessibility.letterSpacing}px
            </label>
            <input
              type="range"
              min="-0.5"
              max="2"
              step="0.5"
              value={settings.accessibility.letterSpacing}
              onChange={(e) => updateSettings({
                accessibility: {
                  ...settings.accessibility,
                  letterSpacing: parseFloat(e.target.value),
                },
              })}
              className="w-full"
              style={{ accentColor: 'var(--color-accent-primary)' }}
            />
          </div>
        </div>
      </div>

      {/* Accessibility Features Section */}
      <div>
        <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Accessibility Features</h3>
        <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>Enable helpful accessibility options</p>
        
        <div className="space-y-3">
          <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
            settings.accessibility.highContrast ? 'border-opacity-50' : 'border-opacity-10 hover:border-opacity-20'
          }`}
          style={{
            backgroundColor: settings.accessibility.highContrast
                  ? 'rgba(0, 0, 0, 0.05)'
                  : 'rgba(0, 0, 0, 0.02)',
            borderColor: settings.accessibility.highContrast
              ? 'var(--color-accent-primary)'
              : 'var(--color-border)'
          }}>
            <input
              type="checkbox"
              checked={settings.accessibility.highContrast}
              onChange={(e) => {
                updateSettings({
                  accessibility: {
                    ...settings.accessibility,
                    highContrast: e.target.checked,
                  },
                });
                // If high contrast is enabled, switch to high-contrast theme
                if (e.target.checked) {
                  updateSettings({ theme: 'high-contrast' });
                }
              }}
            />
            <div>
              <div className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>High Contrast Mode</div>
              <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>Maximum contrast for better visibility</div>
            </div>
          </label>
          
          <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
            settings.accessibility.focusIndicators ? 'border-opacity-50' : 'border-opacity-10 hover:border-opacity-20'
          }`}
          style={{
            backgroundColor: settings.accessibility.focusIndicators
                  ? 'rgba(0, 0, 0, 0.05)'
                  : 'rgba(0, 0, 0, 0.02)',
            borderColor: settings.accessibility.focusIndicators
              ? 'var(--color-accent-primary)'
              : 'var(--color-border)'
          }}>
            <input
              type="checkbox"
              checked={settings.accessibility.focusIndicators}
              onChange={(e) => updateSettings({
                accessibility: {
                  ...settings.accessibility,
                  focusIndicators: e.target.checked,
                },
              })}
            />
            <div>
              <div className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>Enhanced Focus Indicators</div>
              <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>Clearer focus rings for keyboard navigation</div>
            </div>
          </label>
          
          <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
            settings.accessibility.keyboardHints ? 'border-opacity-50' : 'border-opacity-10 hover:border-opacity-20'
          }`}
          style={{
            backgroundColor: settings.accessibility.keyboardHints
                  ? 'rgba(0, 0, 0, 0.05)'
                  : 'rgba(0, 0, 0, 0.02)',
            borderColor: settings.accessibility.keyboardHints
              ? 'var(--color-accent-primary)'
              : 'var(--color-border)'
          }}>
            <input
              type="checkbox"
              checked={settings.accessibility.keyboardHints}
              onChange={(e) => updateSettings({
                accessibility: {
                  ...settings.accessibility,
                  keyboardHints: e.target.checked,
                },
              })}
            />
            <div>
              <div className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>Keyboard Navigation Hints</div>
              <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>Show keyboard shortcuts in tooltips</div>
            </div>
          </label>
        </div>
      </div>

      {/* Chat Behavior Section */}
      <div>
        <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Chat Behavior</h3>
        <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>Control how the chat behaves</p>
        
        <div className="space-y-3">
          <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
            settings.autoScroll !== 'never' ? 'border-opacity-50' : 'border-opacity-10 hover:border-opacity-20'
          }`}
          style={{
            backgroundColor: settings.autoScroll !== 'never'
                  ? 'rgba(0, 0, 0, 0.05)'
                  : 'rgba(0, 0, 0, 0.02)',
            borderColor: settings.autoScroll !== 'never'
              ? 'var(--color-accent-primary)'
              : 'var(--color-border)'
          }}>
            <input
              type="checkbox"
              checked={settings.autoScroll !== 'never'}
              onChange={(e) => {
                updateSettings({
                  autoScroll: e.target.checked ? 'always' : 'never',
                });
              }}
            />
            <div>
              <div className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>Auto-scroll to New Messages</div>
              <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>Automatically scroll to the bottom when new messages arrive</div>
            </div>
          </label>
        </div>
      </div>
    </div>
  );
}
