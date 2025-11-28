import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface ColorPickerProps {
  currentColor: string;
  onColorChange: (color: string) => void;
  onClose: () => void;
}

// Helper function to convert hex to RGB (moved outside component to avoid recreation)
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const cleanHex = hex.replace('#', '');
  if (cleanHex.length === 6) {
    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);
    // Validate parsed values
    if (!isNaN(r) && !isNaN(g) && !isNaN(b)) {
      return { r, g, b };
    }
  }
  // Fallback to black if invalid
  return { r: 0, g: 0, b: 0 };
}

export function ColorPicker(props: ColorPickerProps) {
  const { currentColor, onColorChange, onClose } = props;

  const [rgb, setRgb] = useState(() => hexToRgb(currentColor));
  const [hex, setHex] = useState(currentColor);
  const pickerRef = useRef<HTMLDivElement>(null);

  // Update RGB when currentColor prop changes (when modal opens with different bot)
  useEffect(() => {
    const newRgb = hexToRgb(currentColor);
    setRgb(newRgb);
    setHex(currentColor);
  }, [currentColor]);

  // Update hex when RGB changes
  useEffect(() => {
    const newHex = `#${[rgb.r, rgb.g, rgb.b].map(x => {
      const hex = x.toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    }).join('')}`;
    setHex(newHex);
  }, [rgb]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  // Close on ESC
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleRgbChange = (component: 'r' | 'g' | 'b', value: number) => {
    const clamped = Math.max(0, Math.min(255, value));
    setRgb(prev => ({ ...prev, [component]: clamped }));
  };

  const handleHexChange = (value: string) => {
    setHex(value);
    if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
      const hex = value.replace('#', '');
      setRgb({
        r: parseInt(hex.substring(0, 2), 16),
        g: parseInt(hex.substring(2, 4), 16),
        b: parseInt(hex.substring(4, 6), 16),
      });
    }
  };

  const applyColor = () => {
    const finalHex = `#${[rgb.r, rgb.g, rgb.b].map(x => {
      const hex = x.toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    }).join('')}`;
    onColorChange(finalHex);
    onClose();
  };

  const colorPreview = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;

  const modalContent = (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(4px)',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        ref={pickerRef}
        className="glass-panel border-2 rounded-2xl p-6"
        style={{
          backgroundColor: 'var(--color-bg-surface)',
          borderColor: 'var(--color-border)',
          minWidth: '400px',
          maxWidth: '500px',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Custom Color Picker
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-all hover-lift"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              color: 'var(--color-text-secondary)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
            }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Color Preview */}
        <div className="mb-6">
          <div
            className="w-full h-24 rounded-xl border-2 mb-2 transition-all"
            style={{
              backgroundColor: colorPreview,
              borderColor: 'var(--color-border)',
              boxShadow: `0 0 30px ${colorPreview}50`,
            }}
          />
          <div className="text-center text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            {hex.toUpperCase()}
          </div>
        </div>

        {/* RGB Sliders */}
        <div className="space-y-4 mb-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
                Red
              </label>
              <input
                type="number"
                min="0"
                max="255"
                value={rgb.r}
                onChange={(e) => handleRgbChange('r', parseInt(e.target.value) || 0)}
                className="w-20 px-2 py-1 rounded-lg text-sm"
                style={{
                  backgroundColor: 'rgba(0, 0, 0, 0.2)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              />
            </div>
            <input
              type="range"
              min="0"
              max="255"
              value={rgb.r}
              onChange={(e) => handleRgbChange('r', parseInt(e.target.value))}
              className="w-full"
              style={{
                accentColor: '#EF4444',
              }}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
                Green
              </label>
              <input
                type="number"
                min="0"
                max="255"
                value={rgb.g}
                onChange={(e) => handleRgbChange('g', parseInt(e.target.value) || 0)}
                className="w-20 px-2 py-1 rounded-lg text-sm"
                style={{
                  backgroundColor: 'rgba(0, 0, 0, 0.2)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              />
            </div>
            <input
              type="range"
              min="0"
              max="255"
              value={rgb.g}
              onChange={(e) => handleRgbChange('g', parseInt(e.target.value))}
              className="w-full"
              style={{
                accentColor: '#10B981',
              }}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
                Blue
              </label>
              <input
                type="number"
                min="0"
                max="255"
                value={rgb.b}
                onChange={(e) => handleRgbChange('b', parseInt(e.target.value) || 0)}
                className="w-20 px-2 py-1 rounded-lg text-sm"
                style={{
                  backgroundColor: 'rgba(0, 0, 0, 0.2)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              />
            </div>
            <input
              type="range"
              min="0"
              max="255"
              value={rgb.b}
              onChange={(e) => handleRgbChange('b', parseInt(e.target.value))}
              className="w-full"
              style={{
                accentColor: '#3B82F6',
              }}
            />
          </div>
        </div>

        {/* Hex Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text-primary)' }}>
            Hex Color
          </label>
          <input
            type="text"
            value={hex}
            onChange={(e) => handleHexChange(e.target.value)}
            className="w-full px-4 py-2 rounded-xl font-mono text-sm"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.2)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
            placeholder="#000000"
            pattern="^#[0-9A-Fa-f]{6}$"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl transition-all font-medium"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.2)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.2)';
            }}
          >
            Cancel
          </button>
          <button
            onClick={applyColor}
            className="flex-1 px-4 py-2.5 rounded-xl transition-all font-medium hover-lift"
            style={{
              backgroundColor: colorPreview,
              color: '#FFFFFF',
              boxShadow: `0 0 20px ${colorPreview}50`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = `0 0 30px ${colorPreview}70`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = `0 0 20px ${colorPreview}50`;
            }}
          >
            Apply Color
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

