import { CheckCircle2, Lock, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PaymentGatewayConfig, PaymentGatewayId } from '../types/academy';
import { playSoftError, playSwitch, playTap, playUnlock } from '../utils/soundFx';

interface CheckoutModalProps {
  isOpen: boolean;
  itemId?: string;
  itemTitle: string;
  amountUsd: number;
  type: 'Suscripción Pro' | 'Curso / Recurso' | 'Mentoría 1:1';
  gateways: PaymentGatewayConfig[];
  onClose: () => void;
  onConfirmPayment: (details: {
    customerName: string;
    customerEmail: string;
    gateway: PaymentGatewayId;
    itemId?: string;
    itemTitle: string;
    amountUsd: number;
    type: 'Suscripción Pro' | 'Curso / Recurso' | 'Mentoría 1:1';
  }) => void;
}

const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function CheckoutModal({
  isOpen,
  itemId,
  itemTitle,
  amountUsd,
  type,
  gateways,
  onClose,
  onConfirmPayment,
}: CheckoutModalProps) {
  const enabledGateways = useMemo(() => gateways.filter((g) => g.enabled), [gateways]);
  const [selectedGateway, setSelectedGateway] = useState<PaymentGatewayId>(
    enabledGateways[0]?.id ?? 'stripe'
  );
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const prevOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen && !prevOpenRef.current) {
      setCompleted(false);
      setError(null);
      if (enabledGateways.length > 0 && !enabledGateways.some((g) => g.id === selectedGateway)) {
        setSelectedGateway(enabledGateways[0].id);
      }
    }
    prevOpenRef.current = isOpen;
  }, [isOpen, enabledGateways, selectedGateway]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customerName.trim();
    const cleanEmail = customerEmail.trim();
    if (cleanName.length < 2 || cleanName.length > 80) {
      playSoftError();
      setError('Ingresa un nombre válido (entre 2 y 80 caracteres).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail) || cleanEmail.length > 120) {
      playSoftError();
      setError('Ingresa un correo electrónico válido para recibir tu acceso.');
      return;
    }
    if (enabledGateways.length === 0) {
      playSoftError();
      setError('No hay pasarelas habilitadas.');
      return;
    }
    setError(null);
    playUnlock();
    onConfirmPayment({
      customerName: cleanName,
      customerEmail: cleanEmail,
      gateway: selectedGateway,
      itemId,
      itemTitle,
      amountUsd,
      type,
    });
    setCompleted(true);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-[#050510]/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.25, ease: SMOOTH_EASE }}
            className="astro-glass-elevated border border-white/15 rounded-xl w-full max-w-lg overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h2 id="checkout-modal-title" className="font-display text-lg font-bold text-white">
                Checkout Seguro · Simulación de Pasarela
              </h2>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  onClose();
                }}
                aria-label="Cerrar checkout"
                className="p-1.5 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {completed ? (
              <div className="p-6 space-y-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#00F0FF] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="font-display text-xl font-bold text-white">
                      ¡Pago simulado procesado y acceso activado!
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      Se registró tu operación de <span className="font-semibold text-white">{itemTitle}</span> por{' '}
                      <span className="font-mono font-semibold text-[#00F0FF] tabular-nums">${amountUsd} USD</span> vía{' '}
                      <span className="font-mono">{selectedGateway}</span>. El acceso correspondiente quedó habilitado en esta sesión demo.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    onClose();
                  }}
                  className="w-full py-2.5 text-sm font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 rounded-lg"
                >
                  Continuar en la Plataforma
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div className="bg-[#050510]/80 border border-white/10 rounded-lg p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-[#00F0FF]">{type}</p>
                    <p className="font-semibold text-sm text-white truncate">{itemTitle}</p>
                  </div>
                  <p className="font-display text-xl font-bold text-white tabular-nums shrink-0">
                    ${amountUsd} USD
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label htmlFor="checkout-name" className="block text-xs font-medium text-slate-300 mb-1">
                      Nombre completo
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      maxLength={80}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ej. Laura Gómez"
                      className="w-full px-3.5 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
                    />
                  </div>

                  <div>
                    <label htmlFor="checkout-email" className="block text-xs font-medium text-slate-300 mb-1">
                      Correo electrónico (donde llegará tu acceso)
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      maxLength={120}
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="laura@empresa.com"
                      className="w-full px-3.5 py-2 text-sm bg-[#050510]/80 border border-white/15 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#00F0FF]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-300">Selecciona pasarela de pago habilitada</p>
                  {enabledGateways.length === 0 ? (
                    <p className="text-xs text-[#FF007A]">
                      No hay pasarelas activas. Habilita Stripe, Lemon Squeezy o Mercado Pago desde el Panel Admin.
                    </p>
                  ) : (
                    <div className="grid gap-2">
                      {enabledGateways.map((gw) => (
                        <label
                          key={gw.id}
                          className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                            selectedGateway === gw.id
                              ? 'border-[#00F0FF] bg-[#00F0FF]/10'
                              : 'border-white/10 hover:bg-white/5'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="gateway"
                              checked={selectedGateway === gw.id}
                              onChange={() => {
                                playSwitch();
                                setSelectedGateway(gw.id);
                              }}
                              className="accent-[#00F0FF]"
                            />
                            <div>
                              <p className="text-sm font-semibold text-white">{gw.name}</p>
                              <p className="text-xs text-slate-400">{gw.regionFocus}</p>
                            </div>
                          </div>
                          <span className="text-xs font-mono text-slate-400">{gw.mode}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                {error && <p className="text-xs font-medium text-[#FF007A]">{error}</p>}

                <button
                  type="submit"
                  disabled={enabledGateways.length === 0}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-[#050510] bg-gradient-to-r from-[#00F0FF] to-[#38BDF8] hover:brightness-110 disabled:opacity-40 rounded-lg transition-all"
                >
                  <Lock className="w-4 h-4" />
                  Confirmar Pago Demo (${amountUsd} USD)
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
