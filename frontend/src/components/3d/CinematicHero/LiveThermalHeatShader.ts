import * as THREE from 'three';

/**
 * Live Thermal Heat Shader Material for React Three Fiber.
 * Dynamically computes thermal color gradient (Cyan 25°C -> Yellow 45°C -> Red 60°C)
 * and animates pulse frequency based on predicted core temperature.
 */
export class LiveThermalHeatMaterial extends THREE.MeshStandardMaterial {
  private _temperature: number;
  private _targetColor: THREE.Color;

  constructor(initialTemp: number = 25.0) {
    const normTemp = Math.min(1.0, Math.max(0.0, (initialTemp - 25.0) / 35.0));
    const hue = (1.0 - normTemp) * 0.5; // 0.5 = Cyan, 0.0 = Red
    const initialColor = new THREE.Color().setHSL(hue, 0.95, 0.52);

    super({
      color: initialColor,
      metalness: 0.85,
      roughness: 0.18,
      emissive: initialColor,
      emissiveIntensity: normTemp > 0.5 ? 0.9 : 0.2,
    });

    this._temperature = initialTemp;
    this._targetColor = initialColor;
  }

  public updateTemperature(temp: number) {
    this._temperature = temp;
    const normTemp = Math.min(1.0, Math.max(0.0, (temp - 25.0) / 35.0));
    const hue = (1.0 - normTemp) * 0.5;
    
    this._targetColor.setHSL(hue, 0.95, 0.52);
    this.color.lerp(this._targetColor, 0.1);
    this.emissive.lerp(this._targetColor, 0.1);
    this.emissiveIntensity = normTemp > 0.5 ? 0.9 : 0.2;
  }
}
