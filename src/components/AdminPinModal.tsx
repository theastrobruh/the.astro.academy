import { Delete, Lock, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { playSoftError, playTap, playUnlock } from '../utils/soundFx';

interface AdminPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const DEFAULT_PIN_DIGEST = 'd83036ffb5b49a153bc391fd12b4a10df06bbb200f39fed97c331b03b6833ce7';
const MAX_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 30;
const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

async function sha256Hex(value: string): Promise<string> {
  if (!window.crypto?.subtle) {
    throw new Error('WebCrypto no disponible en este contexto.');
  }
  const bytes = new TextEncoder().encode(value);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function AdminPinModal({ isOpen, onClose, onSuccess }: AdminPinModalProps) {
  const [pin, setPin] = useState('');
  const [errorShake, setErrorShake] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0);

  const expectedDigest =
    (import.meta.env.VITE_ADMIN_PIN_HASH as string | undefined)?.trim().toLowerCase() ||
    DEFAULT_PIN_DIGEST;

  useEffect(() => {
    if (lockSecondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setLockSecondsLeft((prev) => {
        if (prev <= 1) {
          setFailedAttempts(0);
          setErrorMsg(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockSecondsLeft]);

  const verifyPin = useCallback(
    async (candidate: string) => {
      if (lockSecondsLeft > 0) return;
      try {
        const digest = await sha256Hex(candidate);
        if (digest === expectedDigest) {
          playUnlock();
          setPin('');
          setErrorMsg(null);
          setFailedAttempts(0);
          onSuccess();
        } else {
          playSoftError();
          const nextAttempts = failedAttempts + 1;
          setErrorShake(true);
          setPin('');
          window.setTimeout(() => setErrorShake(false), 420);
          if (nextAttempts >= MAX_ATTEMPTS) {
            setFailedAttempts(nextAttempts);
            setLockSecondsLeft(LOCKOUT_SECONDS);
            setErrorMsg(`Demasiados intentos. Espera ${LOCKOUT_SECONDS}s para reintentar.`);
          } else {
            setFailedAttempts(nextAttempts);
            setErrorMsg(`Clave incorrecta (${nextAttempts}/${MAX_ATTEMPTS}).`);
          }
        }
      } catch {
        setPin('');
        setErrorMsg('No se pudo verificar la clave en un entorno no seguro (HTTPS requerido).');
      }
    },
    [expectedDigest, failedAttempts, lockSecondsLeft, onSuccess]
  );

  const appendDigit = useCallback(
    (digit: string) => {
      if (lockSecondsLeft > 0) return;
      playTap();
      setErrorMsg(null);
      setPin((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        if (next.length === 4) {
          void verifyPin(next);
        }
        return next;
      });
    },
    [lockSecondsLeft, verifyPin]
  );

  const removeLastDigit = useCallback(() => {
    if (lockSecondsLeft > 0) return;
    playTap();
    setErrorMsg(null);
    setPin((prev) => prev.slice(0, -1));
  }, [lockSecondsLeft]);

  useEffect(() => {
    if (!isOpen) {
      setPin('');
      setErrorMsg(null);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (/^\d$/.test(e.key)) {
        appendDigit(e.key);
      } else if (e.key === 'Backspace') {
        removeLastDigit();
      } else if (e.key === 'Enter' && pin.length === 4) {
        void verifyPin(pin);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, appendDigit, removeLastDigit, verifyPin, pin]);

  const isLocked = lockSecondsLeft > 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-pin-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-[#050510]/85 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={
              errorShake
                ? { x: [-8, 8, -6, 6, 0], opacity: 1, scale: 1, y: 0 }
                : { x: 0, opacity: 1, scale: 1, y: 0 }
            }
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: errorShake ? 0.35 : 0.25, ease: SMOOTH_EASE }}
            className="astro-glass-elevated border border-white/15 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-[#00F0FF]" />
                <h2 id="admin-pin-title" className="font-display text-base font-bold text-white">
                  Acceso Restringido · Admin
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar acceso admin"
                className="p-1.5 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <p className="text-xs text-slate-300 text-center">
                Ingresa tu clave numérica de 4 dígitos para acceder al Plan Maestro, catálogo, ventas y pasarelas.
              </p>

              <div className="flex items-center justify-center gap-4">
                {[0, 1, 2, 3].map((slot) => {
                  const filled = slot < pin.length;
                  return (
                    <div
                      key={slot}
                      className={`w-11 h-12 rounded-xl border flex items-center justify-center transition-all duration-150 ${
                        filled
                          ? 'border-[#00F0FF] bg-[#00F0FF]/15'
                          : 'border-white/15 bg-[#050510]/80'
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full transition-transform duration-150 ${
                          filled ? 'bg-[#00F0FF] scale-100' : 'bg-white/15 scale-75'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>

              {(errorMsg || isLocked) && (
                <p className="text-xs text-center font-medium text-[#FF007A] tabular-nums">
                  {isLocked ? `Acceso pausado por seguridad (${lockSecondsLeft}s).` : errorMsg}
                </p>
              )}

              <div className="grid grid-cols-3 gap-2.5">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    disabled={isLocked}
                    onClick={() => appendDigit(digit)}
                    className="h-12 rounded-xl bg-white/5 hover:bg-white/10 active:scale-[0.96] disabled:opacity-40 border border-white/10 font-mono text-base font-semibold text-white transition-all"
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => {
                    setPin('');
                    setErrorMsg(null);
                  }}
                  className="h-12 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 border border-white/10 text-xs font-medium text-slate-400 hover:text-white transition-all"
                >
                  Limpiar
                </button>
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => appendDigit('0')}
                  className="h-12 rounded-xl bg-white/5 hover:bg-white/10 active:scale-[0.96] disabled:opacity-40 border border-white/10 font-mono text-base font-semibold text-white transition-all"
                >
                  0
                </button>
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={removeLastDigit}
                  aria-label="Borrar dígito"
                  className="h-12 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-all"
                >
                  <Delete className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
