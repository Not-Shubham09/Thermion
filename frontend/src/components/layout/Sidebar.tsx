import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Flame, Cpu, ShieldAlert, Zap, Layers, FileText } from 'lucide-react';
import { Button } from '../ui/Button';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, onNavigate }) => {
  const menuItems = [
    { id: 'home', label: 'Platform Overview', icon: Flame, tag: '01' },
    { id: 'twin', label: '3D Digital Twin Core', icon: Cpu, tag: '02' },
    { id: 'agents', label: 'Autonomous Safety Agents', icon: ShieldAlert, tag: '03' },
    { id: 'health', label: 'Arrhenius Degradation Engine', icon: Zap, tag: '04' },
    { id: 'docs', label: 'Engineering Handbook', icon: FileText, tag: '05' }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Blur Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md"
          />

          {/* Slide-out Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-80 sm:w-96 bg-[#09090b] border-l border-white/10 p-6 flex flex-col justify-between shadow-2xl"
          >
            <div>
              {/* Header */}
              <div className="flex items-center justify-between pb-6 border-b border-white/10">
                <div className="flex items-center space-x-2">
                  <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    <Layers className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold text-white font-display uppercase tracking-wider">
                    THERMION NAVIGATION
                  </span>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl bg-space-900 border border-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Menu Links */}
              <div className="py-6 space-y-3">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        if (onNavigate) onNavigate(item.id);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between p-3.5 rounded-xl bg-space-900/60 border border-white/5 hover:border-cyan-500/30 hover:bg-cyan-500/10 text-slate-300 hover:text-cyan-300 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                        <span className="text-xs font-semibold font-display tracking-wider uppercase">
                          {item.label}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">
                        {item.tag}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom CTA */}
            <div className="pt-6 border-t border-white/10 space-y-3">
              <Button
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => {
                  if (onNavigate) onNavigate('twin');
                  onClose();
                }}
              >
                ENTER 3D TELEMETRY HUB
              </Button>
              <p className="text-[10px] font-mono text-slate-500 text-center">
                THERMION ENGINE v2.4 — PINN CORE
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default Sidebar;
