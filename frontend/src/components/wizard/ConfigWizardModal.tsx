import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowLeft, ArrowRight, Sliders } from 'lucide-react';
import { useConfigWizard } from '../../hooks/useConfigWizard';
import Step1BatteryInfo from './Step1BatteryInfo';
import Step2Electrical from './Step2Electrical';
import Step3Environment from './Step3Environment';
import Step4Simulation from './Step4Simulation';
import Step5Summary from './Step5Summary';
import { Button } from '../ui/Button';

import { FullSystemConfig } from '../../types/config';

interface ConfigWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartSimulation: (config: FullSystemConfig) => void;
}

export const ConfigWizardModal: React.FC<ConfigWizardModalProps> = ({
  isOpen,
  onClose,
  onStartSimulation
}) => {
  const {
    currentStep,
    config,
    nextStep,
    prevStep,
    goToStep,
    updateBattery,
    updateElectrical,
    updateEnvironment,
    updateSimulation
  } = useConfigWizard();

  if (!isOpen) return null;

  const steps = [
    { num: 1, label: 'Battery Info' },
    { num: 2, label: 'Electrical Load' },
    { num: 3, label: 'Environment' },
    { num: 4, label: 'Solver Settings' },
    { num: 5, label: 'Summary' }
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-3xl bg-white/95 border border-slate-200 rounded-3xl shadow-2xl overflow-hidden font-mono text-slate-900"
        >
          {/* Top Modal Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
            <div className="flex items-center space-x-2 text-cyan-600">
              <Sliders className="w-5 h-5" />
              <h2 className="text-base font-extrabold font-display text-slate-900 uppercase tracking-tight">
                BATTERY CONFIGURATION WIZARD
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Animated 5-Step Progress Indicator */}
          <div className="px-6 py-3 bg-slate-50 border-b border-slate-200">
            <div className="flex justify-between items-center max-w-xl mx-auto">
              {steps.map((step) => {
                const isActive = currentStep === step.num;
                const isPassed = currentStep > step.num;

                return (
                  <button
                    key={step.num}
                    onClick={() => goToStep(step.num)}
                    className="flex flex-col items-center space-y-1 cursor-pointer"
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        isActive
                          ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/30'
                          : isPassed
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {step.num}
                    </div>
                    <span
                      className={`text-[9px] hidden sm:block ${
                        isActive ? 'text-slate-900 font-bold' : 'text-slate-400'
                      }`}
                    >
                      {step.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step Body Container */}
          <div className="p-6 max-h-[60vh] overflow-y-auto">
            {currentStep === 1 && <Step1BatteryInfo battery={config.battery} onChange={updateBattery} />}
            {currentStep === 2 && <Step2Electrical electrical={config.electrical} onChange={updateElectrical} />}
            {currentStep === 3 && <Step3Environment environment={config.environment} onChange={updateEnvironment} />}
            {currentStep === 4 && <Step4Simulation simulation={config.simulation} onChange={updateSimulation} />}
            {currentStep === 5 && (
              <Step5Summary config={config} onGoToStep={goToStep} onStartSimulation={onStartSimulation} />
            )}
          </div>

          {/* Bottom Step Navigation Bar */}
          <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-t border-slate-200">
            <Button
              size="sm"
              variant="secondary"
              icon={ArrowLeft}
              iconPosition="left"
              onClick={prevStep}
              disabled={currentStep === 1}
            >
              PREVIOUS
            </Button>

            <span className="text-xs text-slate-400">
              STEP {currentStep} OF 5
            </span>

            {currentStep < 5 ? (
              <Button
                size="sm"
                variant="primary"
                icon={ArrowRight}
                iconPosition="right"
                onClick={nextStep}
              >
                NEXT STEP
              </Button>
            ) : (
              <Button
                size="sm"
                variant="primary"
                onClick={() => onStartSimulation(config)}
              >
                START SIMULATION
              </Button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ConfigWizardModal;
