import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useToast, Toast } from '../services/ToastContext';
import { cn } from '../lib/utils';

const ToastIcon: React.FC<{ type: Toast['type'] }> = ({ type }) => {
  const className = "w-5 h-5";
  
  switch (type) {
    case 'success':
      return <CheckCircle2 className={cn(className, "text-green-500")} />;
    case 'error':
      return <XCircle className={cn(className, "text-red-500")} />;
    case 'warning':
      return <AlertTriangle className={cn(className, "text-yellow-500")} />;
    case 'info':
      return <Info className={cn(className, "text-blue-500")} />;
    default:
      return <Info className={cn(className, "text-primary")} />;
  }
};

const ToastItem: React.FC<{ toast: Toast }> = ({ toast }) => {
  const { removeToast } = useToast();

  const getBorderColor = () => {
    switch (toast.type) {
      case 'success':
        return 'border-green-500/30';
      case 'error':
        return 'border-red-500/30';
      case 'warning':
        return 'border-yellow-500/30';
      case 'info':
        return 'border-blue-500/30';
      default:
        return 'border-primary/30';
    }
  };

  const getGlowColor = () => {
    switch (toast.type) {
      case 'success':
        return 'shadow-[0_0_20px_rgba(34,197,94,0.15)]';
      case 'error':
        return 'shadow-[0_0_20px_rgba(239,68,68,0.15)]';
      case 'warning':
        return 'shadow-[0_0_20px_rgba(234,179,8,0.15)]';
      case 'info':
        return 'shadow-[0_0_20px_rgba(59,130,246,0.15)]';
      default:
        return 'shadow-[0_0_20px_rgba(0,255,65,0.15)]';
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={cn(
        "relative w-full max-w-sm bg-surface-container backdrop-blur-xl border rounded-2xl p-4 overflow-hidden",
        getBorderColor(),
        getGlowColor()
      )}
    >
      {/* Background glow effect */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-3xl" />
      
      <div className="relative flex gap-3 items-start">
        {/* Icon */}
        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-surface-container-high border border-outline/20 flex items-center justify-center">
          <ToastIcon type={toast.type} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 pt-0.5">
          <h4 className="text-sm font-bold font-mono tracking-tight text-on-surface mb-1">
            {toast.title}
          </h4>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            {toast.message}
          </p>
        </div>

        {/* Close button */}
        <button
          onClick={() => removeToast(toast.id)}
          className="flex-shrink-0 p-1 text-on-surface-variant/40 hover:text-on-surface transition-colors rounded-lg hover:bg-surface-container-high active:scale-90"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
};

export const NotificationToast: React.FC = () => {
  const { toasts } = useToast();

  return (
    <div className="fixed top-20 right-4 z-[100] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastItem toast={toast} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
};
