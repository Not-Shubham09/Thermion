# NASA Li-ion Battery Aging Dataset

## Overview
This directory contains external data from the official NASA Prognostics Center of Excellence (PCoE) Li-ion Battery Aging Dataset.

- **Source**: NASA Ames Research Center, Prognostics Center of Excellence (PCoE)
- **Official URL**: [https://data.nasa.gov/dataset/li-ion-battery-aging-datasets](https://data.nasa.gov/dataset/li-ion-battery-aging-datasets)
- **Cell Format**: 18650 Cylindrical Cell (2.0 Ah Rated Capacity)
- **Chemistry**: Lithium Nickel Cobalt Aluminum Oxide ($\text{LiNiCoAlO}_2$ / **NCA**)
- **Target Sensor Location**: Surface Thermocouple on Exterior Cell Casing ($T_{surf}$)
- **Compatibility Status**: **CONDITIONALLY COMPATIBLE**

## Directory Structure
- `raw/`: Raw MATLAB MAT files (`B0005.mat`, `B0006.mat`, `B0007.mat`, `B0018.mat`).
- `processed/`: Interpolated 1.0-second uniform Parquet features.
- `metadata/`: Metadata JSON schemas and dataset license information.

## Required Harmonization Before Training
1. **Temporal Resampling**: Resample non-uniform $\Delta t$ ($1.0\text{s} - 35.0\text{s}$) to a strict $1.0\text{s}$ uniform grid.
2. **NCA Lookup Tables**: Use NCA-specific OCV and Rint tables ($2.7\text{V} - 4.2\text{V}$), NOT A123 $\text{LiFePO}_4$ tables.
3. **Thermal Mass Scaling**: Adjust $C_{th} = m \cdot c_p = 37.35\text{ J/K}$ for 18650 form factor.
