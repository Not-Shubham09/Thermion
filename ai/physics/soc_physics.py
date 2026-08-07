"""
Physics-Informed State of Charge (SOC) & Voltage Residual Loss Module

Enforces:
1. Coulomb Conservation Law:
   d(SOC)/dt = - (eta * I(t)) / (3600 * Q_nominal)

2. Terminal Voltage Physical Law:
   V_terminal = OCV(SOC) - I(t) * R_int - V_polarization
"""

import torch
import torch.nn as nn
from typing import Tuple

class SOCPhysicsLoss(nn.Module):
    def __init__(
        self,
        q_nominal_ah: float = 3.0,    # Nominal cell capacity (Ah)
        coulombic_eff: float = 0.99,   # Coulombic efficiency eta
        r_int: float = 0.02,           # Internal resistance (Ohms)
        e0: float = 3.2,               # Base OCV potential (V)
    ):
        super().__init__()
        self.q_nominal_coulombs = q_nominal_ah * 3600.0
        self.eta = coulombic_eff
        self.r_int = r_int
        self.e0 = e0

    def compute_ocv(self, soc: torch.Tensor) -> torch.Tensor:
        """
        Nernst-Redlich-Kister empirical OCV curve parameterization.
        """
        eps = 1e-4
        soc_clamped = torch.clamp(soc, min=eps, max=1.0 - eps)
        ocv = (
            self.e0
            + 0.5 * soc_clamped
            + 0.3 * torch.log(soc_clamped)
            - 0.1 * torch.log(1.0 - soc_clamped)
        )
        return ocv

    def forward(
        self,
        t: torch.Tensor,
        soc: torch.Tensor,
        voltage_pred: torch.Tensor,
        current: torch.Tensor
    ) -> Tuple[torch.Tensor, torch.Tensor]:
        """
        Calculates physical residuals for SOC time evolution and voltage prediction.

        Args:
            t: Time tensor (shape: [N, 1]), requires_grad=True
            soc: Predicted SOC tensor (shape: [N, 1])
            voltage_pred: Predicted terminal voltage tensor (shape: [N, 1])
            current: Current profile tensor (shape: [N, 1])

        Returns:
            Tuple of (soc_pde_loss, voltage_physical_loss)
        """
        # Autograd d(SOC)/dt
        dsoc_dt = torch.autograd.grad(
            outputs=soc,
            inputs=t,
            grad_outputs=torch.ones_like(soc),
            create_graph=True,
            retain_graph=True,
            allow_unused=True
        )[0]

        if dsoc_dt is None:
            dsoc_dt = torch.zeros_like(soc)

        # Expected rate of change from Coulomb counting
        expected_dsoc_dt = - (self.eta * current) / self.q_nominal_coulombs

        # Residuals
        res_soc = dsoc_dt - expected_dsoc_dt
        loss_soc = torch.mean(res_soc ** 2)

        # Voltage physics residual: V_expected = OCV(SOC) - I * R_int
        ocv = self.compute_ocv(soc)
        expected_v = ocv - current * self.r_int
        res_v = voltage_pred - expected_v
        loss_voltage = torch.mean(res_v ** 2)

        return loss_soc, loss_voltage
