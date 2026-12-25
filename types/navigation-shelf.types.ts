export type NavigationShelfId = "home" | "portfolio" | "services" | "contact";

export interface NavigationShelfItemConfig {
  readonly id: NavigationShelfId;
  readonly label: string;
  readonly image: string;
  readonly alt: string;
  readonly href: string;
  readonly enabled: boolean;
  readonly order: number;
  /** Relative scale factor applied to the item inside its allocated shelf slot (default: 1). */
  readonly scale?: number;
  /** Optional width multiplier inside the wooden slat panel column (0..1, default: 0.88). */
  readonly widthRatio?: number;
  /** Optional minimum viewport width required to render this item (px). */
  readonly minViewportWidth?: number;
}

export interface WoodenPanelCalibration {
  readonly sourceWidth: number;
  readonly sourceHeight: number;
  /** Horizontal bounds of the unobstructed vertical wooden slat wall panel in source pixels. */
  readonly panelX0: number;
  readonly panelX1: number;
  /** Vertical bounds safely below the trailing plant leaves and above the floor junction. */
  readonly panelTopY: number;
  readonly panelBottomY: number;
  /** Minimum visible panel width/height required before mounting the shelf (prevents overlap/tiny targets). */
  readonly minVisibleWidthPx: number;
  readonly minHeightPx: number;
}

export interface NavigationShelfConfig {
  readonly calibration: WoodenPanelCalibration;
  readonly items: readonly NavigationShelfItemConfig[];
}

export type ShelfAssetAvailability = Readonly<Record<NavigationShelfId, boolean>>;
