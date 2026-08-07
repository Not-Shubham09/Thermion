"""
Lumped 2-Node Thermal Energy Balance Physics Residual Loss Module

Enforces the coupled 0D transient thermal heat balance differential equations (Bernardi heat equation):
1. Core Thermal Balance:
   C_core * (dT_core/dt) = I^2 * R_int + I * T_core * (dU_oc/dT) - (T_core - T_surf) / R_th_cs

2. Surface Thermal Balance:
   C_surf * (dT_surf/dt) = (T_core - T_surf) / R_th_cs - (T_surf - T_amb) / R_th_sa
"""

import torch
import torch.nn as nn
from typing import Dict, Tuple

class LumpedThermalLoss(nn.Module):
    def __init__(
        self,
        c_core: float = 80.0,       # Core heat capacity (J/K)
        c_surf: float = 20.0,       # Surface heat capacity (J/K)
        r_th_cs: float = 1.5,       # Thermal resistance core-to-surface (K/W)
        r_th_sa: float = 5.0,       # Thermal resistance surface-to-ambient (K/W)
        r_int: float = 0.02,        # Internal electrical resistance (Ohms)
        d_uoc_dt: float = -0.0002   # Entropic coefficient (V/K)
    ):
        super().__init__()
        self.c_core = c_core
        self.c_surf = c_surf
        self.r_th_cs = r_th_cs
        self.r_th_sa = r_th_sa
        self.r_int = r_int
        self.d_uoc_dt = d_uoc_dt

    def forward(
        self,
        t: torch.Tensor,
        t_core: torch.Tensor,
        t_surf: torch.Tensor,
        current: torch.Tensor,
        t_amb: torch.Tensor
    ) -> Tuple[torch.Tensor, torch.Tensor]:
        """
        Calculates the PDE residuals for core and surface heat balance.

        Args:
            t: Time tensor (shape: [N, 1]), requires_grad=True
            t_core: Predicted core temperature tensor (shape: [N, 1])
            t_surf: Predicted surface temperature tensor (shape: [N, 1])
            current: Current profile tensor (shape: [N, 1])
            t_amb: Ambient temperature tensor (shape: [N, 1])

        Returns:
            Tuple of (core_pde_loss, surface_pde_loss)
        """
        # Calculate time derivatives dT/dt via automatic differentiation
        dt_core_dt = torch.autograd.grad(
            outputs=t_core,
            inputs=t,
            grad_outputs=torch.ones_like(t_core),
            create_graph=True,
            retain_graph=True,
            allow_unused=True
        )[0]

        dt_surf_dt = torch.autograd.grad(
            outputs=t_surf,
            inputs=t,
            grad_outputs=torch.ones_like(t_surf),
            create_graph=True,
            retain_graph=True,
            allow_unused=True
        )[0]

        if dt_core_dt is None:
            dt_core_dt = torch.zeros_like(t_core)
        if dt_surf_dt is None:
            dt_surf_dt = torch.zeros_like(t_surf)

        # Convert temperature to Kelvin for thermodynamic entropic heat calculation
        t_core_kelvin = t_core + 273.15

        # Heat Generation Sources
        # 1. Irreversible Joule (Ohmic) heating: q_joule = I^2 * R_int
        q_joule = (current ** 2) * self.r_int
        # 2. Reversible entropic heat: q_entropic = I * T_kelvin * (dU_oc/dT)
        q_entropic = current * t_core_kelvin * self.d_uoc_dt
        q_gen = q_joule + q_entropic

        # Heat Transfer Rates
        # Core-to-surface heat flux: q_cs = (T_core - T_surf) / R_th_cs
        q_cs = (t_core - t_surf) / self.r_th_cs
        # Surface-to-ambient heat flux: q_sa = (T_surf - T_amb) / R_th_sa
        q_sa = (t_surf - t_amb) / self.r_th_sa

        # Residual Formulations
        res_core = self.c_core * dt_core_dt - (q_gen - q_cs)
        res_surf = self.c_surf * dt_surf_dt - (q_cs - q_sa)

        loss_core = torch.mean(res_core ** 2)
        loss_surf = torch.mean(res_surf ** 2)

        return loss_core, loss_surf
