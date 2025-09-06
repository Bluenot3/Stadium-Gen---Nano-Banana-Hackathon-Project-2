import { useState, useCallback } from 'react';
import { StadiumConfig, BowlShape, RoofType, ScoreboardPosition, ExteriorFacade, FieldSurface, Weather } from '../types';

const DEFAULT_CONFIG: StadiumConfig = {
  // Structure
  bowlShape: BowlShape.Ellipse,
  tiers: 3,
  rakeAngle: 34,
  concourseWidth: 20,
  tierSeparation: 4,

  // Roof & Fixtures
  roofType: RoofType.Oculus,
  scoreboardPosition: ScoreboardPosition.CenterHung,
  lightRigs: 8,
  roofHeight: 60,
  oculusSize: 50,

  // Aesthetics & Details
  exteriorFacade: ExteriorFacade.BracedFrame,
  fieldSurface: FieldSurface.Turf,
  seatPitch: 0.95,

  // Environment
  timeOfDay: 0.25, // Default to daytime
  weather: Weather.Clear,
};

export const useStadiumState = () => {
  const [stadiumConfig, setStadiumConfig] = useState<StadiumConfig>(DEFAULT_CONFIG);
  
  const resetConfig = useCallback(() => {
    setStadiumConfig(DEFAULT_CONFIG);
  }, []);

  return {
    stadiumConfig,
    setStadiumConfig,
    resetConfig,
  };
};
