export enum BowlShape {
  Circle = 'Circle',
  Ellipse = 'Ellipse',
}

export enum RoofType {
  Open = 'Open',
  Canopy = 'Canopy',
  Oculus = 'Oculus',
  Closed = 'Closed',
}

export enum ScoreboardPosition {
    North = 'North End',
    South = 'South End',
    CenterHung = 'Center Hung',
}

export enum ExteriorFacade {
  GlassCurtain = 'Glass Curtain',
  BracedFrame = 'Braced Frame',
  SolidConcrete = 'Solid Concrete',
}

export enum FieldSurface {
  Grass = 'Natural Grass',
  Turf = 'Artificial Turf',
}

export enum ViewMode {
  TopDown = 'Top-Down',
  Isometric = 'Isometric',
  SideSection = 'Side Section',
}

export enum Overlay {
  None = 'None',
  Sightlines = 'Sightlines',
  Wind = 'Wind Flow',
}

export enum Weather {
  Clear = 'Clear',
  Rain = 'Rain',
  Snow = 'Snow',
}

export interface StadiumConfig {
  // Structure
  bowlShape: BowlShape;
  tiers: number; // 1-4
  rakeAngle: number; // 15-40 degrees
  concourseWidth: number; // 10-30 meters
  tierSeparation: number; // 0-10 meters (for luxury boxes)

  // Roof & Fixtures
  roofType: RoofType;
  scoreboardPosition: ScoreboardPosition;
  lightRigs: number; // 0-8
  roofHeight: number; // 30-80 meters
  oculusSize: number; // 20-80% of roof opening

  // Aesthetics & Details
  exteriorFacade: ExteriorFacade;
  fieldSurface: FieldSurface;
  seatPitch: number; // 0.8-1.2 meters

  // Environment
  timeOfDay: number; // 0 (day) to 1 (night)
  weather: Weather;
}

export interface StadiumTemplate {
  name: string;
  description: string;
  config: StadiumConfig;
}

export const STADIUM_TEMPLATES: StadiumTemplate[] = [
    {
        name: 'Classic Coliseum',
        description: 'An open-air, circular bowl reminiscent of ancient amphitheaters.',
        config: {
            bowlShape: BowlShape.Circle,
            tiers: 2,
            rakeAngle: 30,
            concourseWidth: 20,
            roofType: RoofType.Open,
            scoreboardPosition: ScoreboardPosition.North,
            lightRigs: 4,
            seatPitch: 0.85,
            roofHeight: 40,
            exteriorFacade: ExteriorFacade.SolidConcrete,
            fieldSurface: FieldSurface.Grass,
            tierSeparation: 2,
            oculusSize: 50,
            timeOfDay: 0.2,
            weather: Weather.Clear,
        },
    },
    {
        name: 'Modern Starship',
        description: 'A futuristic, elliptical design with a closed roof and sleek lines.',
        config: {
            bowlShape: BowlShape.Ellipse,
            tiers: 4,
            rakeAngle: 38,
            concourseWidth: 28,
            roofType: RoofType.Closed,
            scoreboardPosition: ScoreboardPosition.CenterHung,
            lightRigs: 0,
            seatPitch: 1.1,
            roofHeight: 75,
            exteriorFacade: ExteriorFacade.GlassCurtain,
            fieldSurface: FieldSurface.Turf,
            tierSeparation: 8,
            oculusSize: 50,
            timeOfDay: 0.8,
            weather: Weather.Clear,
        },
    },
    {
        name: 'Urban Garden',
        description: 'A compact, open-canopy stadium designed to fit in a dense city block.',
        config: {
            bowlShape: BowlShape.Ellipse,
            tiers: 3,
            rakeAngle: 35,
            concourseWidth: 15,
            roofType: RoofType.Canopy,
            scoreboardPosition: ScoreboardPosition.South,
            lightRigs: 6,
            seatPitch: 0.9,
            roofHeight: 50,
            exteriorFacade: ExteriorFacade.BracedFrame,
            fieldSurface: FieldSurface.Grass,
            tierSeparation: 4,
            oculusSize: 50,
            timeOfDay: 0.5,
            weather: Weather.Clear,
        },
    },
    {
        name: 'The Oculus',
        description: 'A grand circular stadium defined by its massive central roof opening.',
        config: {
            bowlShape: BowlShape.Circle,
            tiers: 3,
            rakeAngle: 33,
            concourseWidth: 25,
            roofType: RoofType.Oculus,
            scoreboardPosition: ScoreboardPosition.CenterHung,
            lightRigs: 8,
            seatPitch: 1.0,
            roofHeight: 65,
            exteriorFacade: ExteriorFacade.GlassCurtain,
            fieldSurface: FieldSurface.Turf,
            tierSeparation: 6,
            oculusSize: 60,
            timeOfDay: 0.3,
            weather: Weather.Clear,
        },
    }
];
