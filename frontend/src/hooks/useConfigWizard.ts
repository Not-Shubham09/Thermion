import { useState } from 'react';
import { FullSystemConfig } from '../types/config';

const defaultConfig: FullSystemConfig = {
  battery: {
    name: 'Thermion Apex-800 Pack',
    type: '18650_cylindrical',
    capacityKwh: 100,
    chemistry: 'NMC_811',
    manufacturer: 'Thermion Battery Labs',
    packConfig: '96S4P'
  },
  electrical: {
    nominalVoltageV: 400,
    maxCurrentA: 350,
    maxPowerKw: 140,
    internalResistanceMohm: 12.5,
    chargingCurrentA: 120,
    dischargingCurrentA: 250,
    chargingMode: 'FAST_CHARGE_4C',
    coolingMode: 'LIQUID_ACTIVE'
  },
  environment: {
    ambientTempC: 32,
    humidityPct: 45,
    vehicleSpeedKmh: 120,
    motorLoadKw: 85,
    roadCondition: 'DRY_ASPHALT',
    coolingEfficiencyPct: 92,
    drivingMode: 'SPORT'
  },
  simulation: {
    durationMin: 10,
    predictionHorizonMin: 10,
    thermalModel: 'PINN_TRANSIENT_HEAT',
    refreshRateHz: 60
  }
};

export function useConfigWizard() {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [config, setConfig] = useState<FullSystemConfig>(defaultConfig);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const updateBattery = (patch: Partial<FullSystemConfig['battery']>) => {
    setConfig((prev) => ({ ...prev, battery: { ...prev.battery, ...patch } }));
  };

  const updateElectrical = (patch: Partial<FullSystemConfig['electrical']>) => {
    setConfig((prev) => ({ ...prev, electrical: { ...prev.electrical, ...patch } }));
  };

  const updateEnvironment = (patch: Partial<FullSystemConfig['environment']>) => {
    setConfig((prev) => ({ ...prev, environment: { ...prev.environment, ...patch } }));
  };

  const updateSimulation = (patch: Partial<FullSystemConfig['simulation']>) => {
    setConfig((prev) => ({ ...prev, simulation: { ...prev.simulation, ...patch } }));
  };

  const nextStep = () => setCurrentStep((prev) => Math.min(5, prev + 1));
  const prevStep = () => setCurrentStep((prev) => Math.max(1, prev - 1));
  const goToStep = (step: number) => setCurrentStep(step);
  const openWizard = () => {
    setCurrentStep(1);
    setIsOpen(true);
  };
  const closeWizard = () => setIsOpen(false);

  return {
    currentStep,
    config,
    isOpen,
    openWizard,
    closeWizard,
    nextStep,
    prevStep,
    goToStep,
    updateBattery,
    updateElectrical,
    updateEnvironment,
    updateSimulation
  };
}
