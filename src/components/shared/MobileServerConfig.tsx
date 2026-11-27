import React, { useState, useEffect } from 'react';
import { isNativeMobile, getApiBaseUrl, setCustomServerUrl, DEPLOYED_BACKEND_URL } from '../../lib/api';
import { Server, Wifi, Check, X, RefreshCw } from 'lucide-react';

export const MobileServerConfig: React.FC = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [serverUrl, setServerUrl] = useState('');
  const [status, setStatus] = useState<'idle' | 'testing' | 'online' | 'offline'>('idle');

  useEffect(() => {
    setIsMobile(isNativeMobile());
    setServerUrl(getApiBaseUrl().replace(/\/api\/v1\/?$/, ''));
  }, []);

  if (!isMobile) return null;

  const testConnection = async (urlToTest: string) => {
    setStatus('testing');
    try {
      const clean = urlToTest.replace(/\/+$/, '').replace(/\/api\/v1\/?$/, '');
      const res = await fetch(`${clean}/api/v1/health`, { method: 'GET', signal: AbortSignal.timeout(6000) });
      if (res.ok) {
        setStatus('online');
      } else {
        setStatus('offline');
      }
    } catch {
      setStatus('offline');
    }
  };

  const handleSave = () => {
    const clean = serverUrl.trim().replace(/\/+$/, '');
    setCustomServerUrl(clean);
    setIsOpen(false);
    window.location.reload();
  };

  const handleReset = () => {
    setCustomServerUrl(null);
    setServerUrl(DEPLOYED_BACKEND_URL);
    setIsOpen(false);
    window.location.reload();
  };

  return (
    <>
      {/* Botón flotante discreto en Android */}
      <button
        type="button"
        onClick={() => { setIsOpen(true); testConnection(serverUrl); }}
        className="fixed bottom-3 right-3 z-50 bg-ink text-white/90 text-[10px] font-bold px-2.5 py-1.5 rounded-full shadow-lg border border-white/20 flex items-center gap-1.5 opacity-80 hover:opacity-100 transition-opacity"
      >
        <Server className="w-3 h-3 text-primary" />
        <span className="truncate max-w-[120px]">{serverUrl.replace(/^https?:\/\//, '')}</span>
      </button>

      {/* Diálogo de configuración del servidor en Móvil */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-surface border border-border rounded-2xl p-5 w-full max-w-sm space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary-50 text-primary flex items-center justify-center">
                  <Server className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-ink">Servidor de la App</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-ink-muted hover:text-ink p-1 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-ink-light leading-relaxed">
              Configura la dirección del backend de Quickly para conectarte a la base de datos desde tu teléfono celular.
            </p>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-ink">Dirección IP o URL del Backend:</label>
              <input
                type="text"
                value={serverUrl}
                onChange={(e) => { setServerUrl(e.target.value); setStatus('idle'); }}
                placeholder="http://192.168.18.3:3000"
                className="w-full bg-surface-subtle border border-field rounded-xl px-3 py-2 text-xs font-mono text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-primary min-h-[38px]"
              />
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => testConnection(serverUrl)}
                disabled={status === 'testing'}
                className="text-primary hover:underline font-semibold flex items-center gap-1 text-[11px]"
              >
                <RefreshCw className={`w-3 h-3 ${status === 'testing' ? 'animate-spin' : ''}`} />
                <span>Probar conexión</span>
              </button>

              {status === 'online' && (
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Conectado
                </span>
              )}
              {status === 'offline' && (
                <span className="text-[11px] font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-200 flex items-center gap-1">
                  <X className="w-3 h-3" /> Sin conexión
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 min-h-[36px] text-xs font-semibold text-ink-muted hover:text-ink rounded-xl border border-border"
              >
                Restablecer
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="flex-1 min-h-[36px] text-xs font-bold text-white bg-primary hover:bg-primary-hover rounded-xl shadow-xs"
              >
                Guardar y Aplicar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
