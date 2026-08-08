/**
 * Thermion — System Status TypeScript Interfaces
 *
 * Mirrors shared/schemas/system.py exactly.
 * Used by the dashboard to display backend diagnostics.
 */

export interface ApplicationInfo {
  application_name: string;
  version: string;
  environment: string;
  startup_time: string;
  uptime_seconds: number;
}

export interface SystemInfo {
  python_version: string;
  operating_system: string;
  cpu_count: number;
  total_memory_mb?: number;
  available_memory_mb?: number;
}

export interface PyTorchInfo {
  torch_installed: boolean;
  torch_version?: string;
  cuda_available: boolean;
  cuda_device_count: number;
  current_device: string;
}

export interface ModelInfo {
  model_loaded: boolean;
  model_path: string;
  model_type: string;
  inference_device: string;
}

export interface ApiInfo {
  api_version: string;
  total_registered_routes: number;
  docs_url: string;
  redoc_url: string;
}

export interface SystemStatusResponse {
  application_info: ApplicationInfo;
  system_info: SystemInfo;
  pytorch_info: PyTorchInfo;
  model_info: ModelInfo;
  api_info: ApiInfo;
  health_summary: string; // "HEALTHY" | "WARNING" | "ERROR"
  status: string;
}
