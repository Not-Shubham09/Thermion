"""
Thermion Geometry Mesh & Spatial Cache Module

Pre-computes and caches static 3D coordinate grids, radial decay factors,
and tab hotspot influence factors to eliminate redundant calculations during inference.
"""

import math
import logging
from typing import Dict, List, NamedTuple, Tuple

from backend.utils.logger import get_logger

logger = get_logger(__name__)


class SpatialNode(NamedTuple):
    x: float
    y: float
    z: float
    spatial_factor: float
    tab_effect: float


class GeometryMeshCache:
    """
    In-memory cache for immutable 3D battery spatial geometry meshes.
    """
    def __init__(self):
        self._cache: Dict[str, List[SpatialNode]] = {}
        self.hit_count: int = 0
        self.miss_count: int = 0

    def get_mesh(self, geometry_type: str) -> List[SpatialNode]:
        """
        Retrieves pre-computed spatial nodes for a given battery form factor.
        """
        key = str(geometry_type).lower().strip()
        if key in ["cylindrical", "18650"]:
            cache_key = "cylindrical"
        else:
            cache_key = "prismatic"

        if cache_key in self._cache:
            self.hit_count += 1
            return self._cache[cache_key]

        # Cache Miss: Compute spatial nodes once
        self.miss_count += 1
        logger.info(f"Pre-computing 3D spatial geometry mesh for '{cache_key}' (Cache Miss #1)")
        mesh = self._build_mesh(cache_key)
        self._cache[cache_key] = mesh
        return mesh

    def _build_mesh(self, cache_key: str) -> List[SpatialNode]:
        mesh: List[SpatialNode] = []
        x_coords = [0.0, 0.25, 0.5, 0.75, 1.0]
        y_coords = [0.0, 0.25, 0.5, 0.75, 1.0]
        z_coords = [0.0, 0.5, 1.0]

        for x in x_coords:
            for y in y_coords:
                for z in z_coords:
                    radial_dist_sq = (x - 0.5) ** 2 + (y - 0.5) ** 2
                    z_dist_sq = (z - 0.5) ** 2

                    if cache_key == "cylindrical":
                        spatial_factor = math.exp(-3.0 * radial_dist_sq) * (1.0 - 0.2 * z_dist_sq)
                    else:
                        spatial_factor = (1.0 - 0.5 * radial_dist_sq - 0.3 * z_dist_sq)

                    # Positive terminal tab effect near coordinate (0.5, 0.5, 1.0)
                    tab_effect = 0.25 * math.exp(-8.0 * ((x - 0.5) ** 2 + (y - 0.5) ** 2 + (z - 1.0) ** 2))

                    mesh.append(SpatialNode(
                        x=float(x),
                        y=float(y),
                        z=float(z),
                        spatial_factor=spatial_factor,
                        tab_effect=tab_effect
                    ))
        return mesh

    def get_stats(self) -> Dict[str, int]:
        return {
            "hit_count": self.hit_count,
            "miss_count": self.miss_count
        }
