export type CodingPhase = "idle" | "typing" | "building" | "complete" | "paused";

export type RobotTimelinePhase =
  | "ready"
  | "typing"
  | "saving"
  | "rendering"
  | "inspecting"
  | "complete"
  | "paused";

export type CodeLanguage = "html" | "css";

export interface NormalizedPoint {
  readonly x: number;
  readonly y: number;
}

export interface PixelPoint {
  readonly x: number;
  readonly y: number;
}

export interface ScreenQuad {
  readonly topLeft: NormalizedPoint;
  readonly topRight: NormalizedPoint;
  readonly bottomRight: NormalizedPoint;
  readonly bottomLeft: NormalizedPoint;
}

export interface ScreenKeyframe extends ScreenQuad {
  readonly frameIndex: number;
  readonly sourceFrame: number;
}

export interface OcclusionSpec {
  readonly pattern: string;
  readonly frames: readonly number[];
  readonly rectNormalized: {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
  };
  readonly sourceRectPx: {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
  };
}

export interface RobotAnimationManifest {
  readonly version: number;
  readonly source: {
    readonly path: string;
    readonly width: number;
    readonly height: number;
    readonly fps: number;
    readonly durationSec: number;
    readonly totalFrames: number;
    readonly backgroundColorHex: string;
    readonly codec?: string;
    readonly hasAudio?: boolean;
  };
  readonly unionForegroundBounds: {
    readonly minX: number;
    readonly minY: number;
    readonly maxX: number;
    readonly maxY: number;
    readonly width: number;
    readonly height: number;
  };
  readonly crop: {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
    readonly padX?: number;
    readonly padTop?: number;
    readonly padBottom?: number;
  };
  readonly fps: number;
  readonly frameCount: number;
  readonly indexStart: number;
  readonly durationSec: number;
  readonly width: number;
  readonly height: number;
  readonly mobileWidth: number;
  readonly mobileHeight: number;
  readonly pattern: string;
  readonly mobilePattern: string;
  readonly posterUrl: string;
  readonly completePosterUrl: string;
  readonly sizesBytes: {
    readonly desktopTotal: number;
    readonly mobileTotal: number;
    readonly occlusionTotal?: number;
    readonly posterBytes?: number;
  };
  readonly timeline: {
    readonly readyEndSec: number;
    readonly typingStartSec: number;
    readonly typingEndSec: number;
    readonly savingEndSec: number;
    readonly renderingEndSec: number;
    readonly inspectingEndSec: number;
    readonly completeSec: number;
  };
  readonly typingCurve?: readonly number[];
  readonly screenCalibration: {
    readonly mode: "stationary" | "keyframed";
    readonly virtualWidth: number;
    readonly virtualHeight: number;
    readonly innerBezelCornersPx: {
      readonly topLeft: PixelPoint;
      readonly topRight: PixelPoint;
      readonly bottomRight: PixelPoint;
      readonly bottomLeft: PixelPoint;
    };
  };
  readonly screenKeyframes: readonly ScreenKeyframe[];
  readonly occlusion?: OcclusionSpec | null;
  readonly idleLoop?: {
    readonly mode: "hold-final" | "segment";
    readonly startFrame: number;
    readonly endFrame: number;
    readonly reason?: string;
  };
}

export interface CodingCheckpoint {
  readonly id: string;
  readonly label: string;
  readonly statusMessage: string;
  readonly language: CodeLanguage;
  readonly codeChunk: string;
  readonly pauseAfterMs: number;
  readonly previewHtml: string;
  readonly previewCss: string;
  readonly triggerBuild?: boolean;
}

export interface NavItemConfig {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly enabled: boolean;
}

export interface SocialLinkConfig {
  readonly label: string;
  readonly href: string;
}

export interface PortfolioConfig {
  readonly name: string;
  readonly brand: string;
  readonly role: string;
  readonly taglineLines: readonly [string, string];
  readonly description: string;
  readonly contact?: {
    readonly href?: string;
    readonly email?: string;
    readonly phone?: string;
    readonly label?: string;
  };
  readonly resumeUrl?: string;
  readonly socialLinks: readonly SocialLinkConfig[];
  readonly navigation: readonly NavItemConfig[];
  readonly assets: {
    readonly heroBackground: {
      readonly darkPng: string;
      readonly darkWebp: string;
      readonly lightPng: string;
      readonly lightWebp: string;
    };
    readonly robot: {
      readonly posterUrl: string;
      readonly completePosterUrl: string;
      readonly alt: string;
      readonly width: number;
      readonly height: number;
    };
    readonly robotAnimationManifestUrl: string;
  };
}
