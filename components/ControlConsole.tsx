import React, { useState } from 'react';
import { Slider } from './Slider';
import { StadiumConfig, BowlShape, RoofType, ScoreboardPosition, ExteriorFacade, FieldSurface, Weather } from '../types';
import { GenerateIcon, ResetIcon, StructureIcon, RoofIcon, AestheticsIcon, EnvironmentIcon } from './icons';

interface ControlConsoleProps {
  stadiumConfig: StadiumConfig;
  setStadiumConfig: React.Dispatch<React.SetStateAction<StadiumConfig>>;
  onGenerate: () => void;
  isGenerating: boolean;
  resetConfig: () => void;
  setActiveControl: (key: keyof StadiumConfig | null) => void;
}

type Tab = 'Structure' | 'Roof & Fixtures' | 'Aesthetics & Details' | 'Environment';

const SelectorButton = <T extends string>({ options, value, onChange, label }: { options: T[], value: T, onChange: (value: T) => void, label: string}) => (
    <div className="flex-1 min-w-[150px]">
        <label className="text-xs font-semibold text-gray-400 block mb-1 uppercase tracking-wider">{label}</label>
        <div className="grid grid-cols-2 gap-2 p-1 bg-black/20 rounded-md">
        {options.map(option => (
            <button
            key={option}
            onClick={() => onChange(option)}
            className={`px-2 py-1.5 text-sm rounded-md transition-colors text-center truncate ${value === option ? 'bg-[#FFD700] text-[#00223B] font-bold shadow-md shadow-black/50' : 'bg-[#003358]/50 text-gray-300 hover:bg-[#004475]'}`}
            >
            {option}
            </button>
        ))}
        </div>
    </div>
);

export const ControlConsole: React.FC<ControlConsoleProps> = ({
  stadiumConfig,
  setStadiumConfig,
  onGenerate,
  isGenerating,
  resetConfig,
  setActiveControl
}) => {
  const [activeTab, setActiveTab] = useState<Tab>('Structure');

  const handleConfigChange = <K extends keyof StadiumConfig>(key: K, value: StadiumConfig[K]) => {
    setStadiumConfig(prev => ({ ...prev, [key]: value }));
  };
  
  const handleSliderInteraction = (key: keyof StadiumConfig) => {
    return {
        onMouseDown: () => setActiveControl(key),
        onTouchStart: () => setActiveControl(key),
        onMouseUp: () => setActiveControl(null),
        onTouchEnd: () => setActiveControl(null),
        onMouseLeave: () => setActiveControl(null),
    }
  }

  const tabs: { name: Tab; icon: React.FC<any> }[] = [
    { name: 'Structure', icon: StructureIcon },
    { name: 'Roof & Fixtures', icon: RoofIcon },
    { name: 'Aesthetics & Details', icon: AestheticsIcon },
    { name: 'Environment', icon: EnvironmentIcon },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'Structure':
        return (
          <>
            <SelectorButton label="Bowl Shape" options={Object.values(BowlShape)} value={stadiumConfig.bowlShape} onChange={v => handleConfigChange('bowlShape', v)} />
            <Slider label="Tiers" min={1} max={4} step={1} value={stadiumConfig.tiers} onChange={v => handleConfigChange('tiers', v)} {...handleSliderInteraction('tiers')} />
            <Slider label="Rake Angle" min={15} max={40} step={1} value={stadiumConfig.rakeAngle} onChange={v => handleConfigChange('rakeAngle', v)} unit="°" {...handleSliderInteraction('rakeAngle')} />
            <Slider label="Concourse Width" min={10} max={30} step={1} value={stadiumConfig.concourseWidth} onChange={v => handleConfigChange('concourseWidth', v)} unit="m" {...handleSliderInteraction('concourseWidth')} />
            <Slider label="Tier Separation" min={0} max={10} step={0.5} value={stadiumConfig.tierSeparation} onChange={v => handleConfigChange('tierSeparation', v)} unit="m" {...handleSliderInteraction('tierSeparation')} />
          </>
        );
      case 'Roof & Fixtures':
        return (
          <>
            <SelectorButton label="Roof Type" options={Object.values(RoofType)} value={stadiumConfig.roofType} onChange={v => handleConfigChange('roofType', v)} />
            {stadiumConfig.roofType === RoofType.Oculus && (
                <Slider label="Oculus Size" min={20} max={80} step={5} value={stadiumConfig.oculusSize} onChange={v => handleConfigChange('oculusSize', v)} unit="%" {...handleSliderInteraction('oculusSize')} />
            )}
            <SelectorButton label="Scoreboard" options={Object.values(ScoreboardPosition)} value={stadiumConfig.scoreboardPosition} onChange={v => handleConfigChange('scoreboardPosition', v)} />
            <Slider label="Light Rigs" min={0} max={8} step={1} value={stadiumConfig.lightRigs} onChange={v => handleConfigChange('lightRigs', v)} {...handleSliderInteraction('lightRigs')} />
            <Slider label="Roof Height" min={30} max={80} step={1} value={stadiumConfig.roofHeight} onChange={v => handleConfigChange('roofHeight', v)} unit="m" {...handleSliderInteraction('roofHeight')} />
          </>
        );
      case 'Aesthetics & Details':
        return (
            <>
                <SelectorButton label="Exterior Façade" options={Object.values(ExteriorFacade)} value={stadiumConfig.exteriorFacade} onChange={v => handleConfigChange('exteriorFacade', v)} />
                <SelectorButton label="Field Surface" options={Object.values(FieldSurface)} value={stadiumConfig.fieldSurface} onChange={v => handleConfigChange('fieldSurface', v)} />
                <Slider label="Seat Pitch" min={0.8} max={1.2} step={0.05} value={stadiumConfig.seatPitch} onChange={v => handleConfigChange('seatPitch', v)} unit="m" {...handleSliderInteraction('seatPitch')} />
            </>
        );
      case 'Environment':
        return (
            <>
                <Slider label="Time of Day" min={0} max={1} step={0.01} value={stadiumConfig.timeOfDay} onChange={v => handleConfigChange('timeOfDay', v)} displayValue={v => v < 0.5 ? 'Day' : 'Night'} {...handleSliderInteraction('timeOfDay')} />
                <SelectorButton label="Weather" options={Object.values(Weather)} value={stadiumConfig.weather} onChange={v => handleConfigChange('weather', v)} />
            </>
        );
      default: return null;
    }
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-[#001A2D]/80 backdrop-blur-md border-t-2 border-[#FFD700]/30 shadow-2xl z-20">
        <div className="max-w-[100rem] mx-auto flex flex-col md:flex-row">
            <div className="p-2 md:p-4 md:border-r border-[#FFD700]/30 flex md:flex-col justify-center items-center gap-2">
                {tabs.map(({name, icon: Icon}) => (
                    <button key={name} onClick={() => setActiveTab(name)}
                        className={`w-full flex items-center gap-2 p-2 rounded-md transition-colors ${activeTab === name ? 'bg-[#FFD700] text-[#00223B]' : 'text-gray-300 hover:bg-white/10'}`}
                    >
                        <Icon className="w-5 h-5"/>
                        <span className="hidden lg:inline text-sm font-bold">{name.split(' ')[0]}</span>
                    </button>
                ))}
            </div>

            <div className="flex-grow p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-4 items-start">
                {renderContent()}
            </div>
            
            <div className="p-4 border-t md:border-t-0 md:border-l border-[#FFD700]/30 flex flex-col justify-center items-center gap-4">
                 <button
                    onClick={onGenerate}
                    disabled={isGenerating}
                    className="w-full bg-[#FFD700] text-[#00223B] font-bold py-3 px-4 rounded-lg hover:bg-[#FFED8A] transition-all duration-300 disabled:bg-gray-600/50 disabled:text-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg font-orbitron transform hover:scale-105"
                >
                    {isGenerating ? (
                        <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#00223B]"></div>
                        Generating
                        </>
                    ) : (
                        <>
                        <GenerateIcon />
                        GENERATE
                        </>
                    )}
                </button>
                 <button onClick={resetConfig} className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 text-xs" title="Reset to default">
                    <ResetIcon />
                    Reset
                </button>
            </div>
        </div>
    </div>
  );
};