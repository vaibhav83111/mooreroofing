/**
 * Shared architectural dimensions (in metres, Y-up, +Z facing street)
 * Modelled to match the luxury British detached residence reference:
 * - Left: Single-storey flat-roof extension with bi-fold doors & roof lantern
 * - Left flank: Full-height external brick chimney stack
 * - Center: Two-storey main house with hipped slate roof, skylights & front porch canopy
 * - Right: Projecting two-storey hipped bay with ground & first-floor 3-light windows
 */
export const HOUSE_DIMS = {
  // Main two-storey house body (center-right)
  mainWidth: 7.8,
  mainDepth: 6.4,
  mainCenterX: 0.5, // spans x = -3.4 to +4.4
  mainCenterZ: 0, // spans z = -3.2 to +3.2
  wallHeight: 5.15,

  // Right projecting two-storey hipped bay
  bayWidth: 3.1,
  bayCenterX: 2.85, // spans x = +1.3 to +4.4
  bayFrontZ: 4.45, // projects 1.25m forward from z = 3.2
  bayDepthFromMain: 1.25,

  // Front lean-to porch / veranda roof (between left wall and right bay)
  porchCenterX: -1.05, // spans x = -3.45 to +1.35 (4.8m wide)
  porchWidth: 4.8,
  porchFrontZ: 4.55,
  porchDepth: 1.35,
  porchTopY: 3.32,
  porchEavesY: 2.52,

  // Main hipped pitched roof
  eavesOverhangZ: 0.38,
  vergeOverhangX: 0.36,
  roofPitchRad: (39.5 * Math.PI) / 180,
  get roofHalfSpanZ() {
    return this.mainDepth / 2 + this.eavesOverhangZ;
  },
  get roofRise() {
    return Math.tan(this.roofPitchRad) * this.roofHalfSpanZ;
  },
  get ridgeY() {
    return this.wallHeight + this.roofRise;
  },

  // External brick chimney stack on left wall (-X flank)
  chimneyX: -3.76,
  chimneyZ: 0.05,
  chimneyWidth: 0.84, // X depth
  chimneyDepth: 1.06, // Z width
  chimneyTopY: 8.32,

  // Single-storey flat-roof extension (left side, -X)
  extWidth: 4.5,
  extDepth: 5.2,
  extCenterX: -5.65, // flush with main left wall x = -3.4 -> -3.4 - 2.25 = -5.65
  extCenterZ: 0.4, // spans z = -2.2 to +3.0
  extWallHeight: 3.15,
  extParapetHeight: 0.34,

  // Plot & landscaping
  plotWidth: 28,
  plotDepth: 24,
} as const;
