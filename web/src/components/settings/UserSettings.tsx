import { useState, useEffect } from 'react';
import { useUser } from '../../hooks/useUser';

export function UserSettings() {
  const { userName, setUserName } = useUser();
  const [name, setName] = useState(userName || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(userName || '');
  }, [userName]);

  const handleSave = () => {
    if (name.trim()) {
      setSaving(true);
      setUserName(name.trim());
      setTimeout(() => setSaving(false), 500);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Your Name / Identifier</h3>
        <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>
          This name will appear in chat messages, the title, and relationship views
        </p>
        
        <div className="space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSave();
              }
            }}
            className="w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 transition-all"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.02)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)'
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = 'var(--color-accent-primary)';
              e.currentTarget.style.boxShadow = '0 0 0 2px var(--color-accent-primary)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'var(--color-border)';
              e.currentTarget.style.boxShadow = 'none';
              handleSave();
            }}
            placeholder="Enter your name..."
          />
          
          {name !== userName && (
            <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Press Enter or click outside to save
            </div>
          )}
          
          {saving && (
            <div className="flex items-center gap-2 text-xs text-green-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Saved!
            </div>
          )}
        </div>
      </div>

      <div className="pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
        <div className="text-xs space-y-1" style={{ color: 'var(--color-text-secondary)' }}>
          <p><strong style={{ color: 'var(--color-text-primary)' }}>Current name:</strong> {userName || 'User'}</p>
          <p className="mt-2">Your name is used throughout the application to identify you in conversations and relationships.</p>
        </div>
      </div>
    </div>
  );
}

