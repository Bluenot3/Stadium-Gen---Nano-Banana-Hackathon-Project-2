import React, { useState, useCallback } from 'react';
import { ControlConsole } from './components/ControlConsole';
import { StadiumViewer } from './components/StadiumViewer';
import { useStadiumState } from './hooks/useStadiumState';
import { STADIUM_TEMPLATES, ViewMode, Overlay, StadiumTemplate, StadiumConfig } from './types';
import { CloseIcon, TemplateIcon, ViewTopDownIcon, ViewIsometricIcon, ViewSideSectionIcon, SightlinesIcon, WindIcon } from './components/icons';
import { createHeroPoster, createMasterBlueprint, createStructuralDetailBlueprint, createAnalysisBlueprint, ImageGenerationResult } from './services/geminiService';

const Header = ({ onOpenTemplates }: { onOpenTemplates: () => void; }) => (
  <header className="absolute top-0 left-0 right-0 bg-transparent p-4 flex justify-between items-center z-30">
    <div className="flex items-center gap-2">
      <div className="w-10 h-10 bg-contain bg-center bg-no-repeat" style={{backgroundImage: "url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><path fill=%22%23FFD700%22 d=%22M50 2.5A47.5 47.5 0 0015.7 68.4l-9.2 21.4 21.4-9.2A47.5 47.5 0 1050 2.5zm0 85A37.5 37.5 0 1178.2 21.8 37.5 37.5 0 0150 87.5z%22/><path fill=%22%23FFD700%22 d=%22M50 20a30 30 0 100 60 30 30 0 000-60zm0 50a20 20 0 110-40 20 20 0 010 40z%22/><path fill=%22%23FFED8A%22 d=%22M50 35a15 15 0 100 30 15 15 0 000-30z%22/></svg>')"}} />
      <h1 className="text-2xl md:text-3xl font-orbitron font-bold tracking-wider text-white" style={{textShadow: '0 0 10px rgba(255, 215, 0, 0.7)'}}>
        STADIUMFORGE
      </h1>
    </div>
    <button
      onClick={onOpenTemplates}
      className="bg-[#FFD700]/80 backdrop-blur-sm border border-transparent text-[#00223B] font-bold py-2 px-4 rounded-md hover:bg-[#FFED8A] hover:border-[#FFD700] transition-all duration-300 flex items-center gap-2"
      aria-label="Open stadium templates"
    >
      <TemplateIcon />
      <span className="hidden md:inline">Templates</span>
    </button>
  </header>
);

const ViewControls = ({ viewMode, setViewMode, overlay, setOverlay }: {
  viewMode: ViewMode;
  setViewMode: React.Dispatch<React.SetStateAction<ViewMode>>;
  overlay: Overlay;
  setOverlay: React.Dispatch<React.SetStateAction<Overlay>>;
}) => {
  const viewOptions = [
    { id: ViewMode.TopDown, icon: ViewTopDownIcon, label: 'Top-Down' },
    { id: ViewMode.Isometric, icon: ViewIsometricIcon, label: 'Isometric' },
    { id: ViewMode.SideSection, icon: ViewSideSectionIcon, label: 'Side Section' },
  ];

  const overlayOptions = [
    { id: Overlay.None, icon: () => <div className="w-6 h-6 rounded-full border-2 border-current opacity-50" />, label: 'None' },
    { id: Overlay.Sightlines, icon: SightlinesIcon, label: 'Sightlines' },
    { id: Overlay.Wind, icon: WindIcon, label: 'Wind Flow' },
  ];
  
  const ControlButton = ({ id, label, icon: Icon, isActive, onClick }: any) => (
     <button
        onClick={() => onClick(id)}
        aria-pressed={isActive}
        title={label}
        className={`p-3 rounded-lg transition-all duration-200 transform hover:scale-110 ${isActive ? 'bg-[#FFD700] text-[#00223B] shadow-lg shadow-[#FFD700]/50' : 'text-gray-300 hover:bg-white/10 hover:text-white'}`}
     >
        <Icon className="w-6 h-6" />
     </button>
  );

  return (
    <div className="absolute top-20 right-4 bg-[#001A2D]/60 backdrop-blur-md border border-[#FFD700]/30 rounded-lg shadow-2xl p-2 flex flex-col items-center gap-4 z-20">
      <div className="flex flex-col items-center gap-1">
        {viewOptions.map(opt => <ControlButton key={opt.id} {...opt} isActive={viewMode === opt.id} onClick={setViewMode} />)}
      </div>
      <div className="w-10 h-px bg-[#FFD700]/30" />
      <div className="flex flex-col items-center gap-1">
        {overlayOptions.map(opt => <ControlButton key={opt.id} {...opt} isActive={overlay === opt.id} onClick={setOverlay} />)}
      </div>
    </div>
  );
};

const TemplateModal = ({ isOpen, onClose, onSelectTemplate }: {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: StadiumTemplate) => void;
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-[#00223B] border-2 border-[#FFD700]/50 rounded-lg shadow-2xl w-full max-w-4xl max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-4 flex justify-between items-center border-b border-[#FFD700]/30 sticky top-0 bg-[#00223B]/80 backdrop-blur-sm z-10">
          <h2 className="text-2xl font-orbitron text-[#FFD700]">Select a Template</h2>
          <button onClick={onClose} className="text-[#FFD700] hover:text-white"><CloseIcon /></button>
        </div>
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {STADIUM_TEMPLATES.map((template) => (
            <div
              key={template.name}
              className="bg-[#003358] border border-[#FFD700]/30 rounded-md p-4 cursor-pointer hover:bg-[#004475] hover:border-[#FFD700] transition-all transform hover:-translate-y-1"
              onClick={() => onSelectTemplate(template)}
            >
              <h3 className="font-orbitron text-lg text-[#FFED8A]">{template.name}</h3>
              <p className="text-sm text-gray-300 mt-1">{template.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const GenerationModal = ({ isOpen, onClose, results, isLoading }: {
  isOpen: boolean;
  onClose: () => void;
  results: ImageGenerationResult[];
  isLoading: boolean;
}) => {
  if (!isOpen) return null;

  const downloadImage = (base64: string, filename: string) => {
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${base64}`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-[#00223B] border-2 border-[#FFD700]/50 rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="p-4 flex justify-between items-center border-b border-[#FFD700]/30">
          <h2 className="text-2xl font-orbitron text-[#FFD700]">Generation Complete</h2>
          <button onClick={onClose} className="text-[#FFD700] hover:text-white"><CloseIcon /></button>
        </div>
        <div className="p-4 overflow-y-auto flex-grow">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full">
              <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-[#FFD700]"></div>
              <p className="mt-4 text-lg text-white font-orbitron">Forging Architectural Visions...</p>
              <p className="text-sm text-gray-400">This can take up to a minute. Greatness awaits.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {results.map((result, index) => (
                <div key={index} className="bg-[#001A2D] p-3 rounded-md border border-[#FFD700]/20 flex flex-col">
                  <h3 className="font-orbitron text-lg text-[#FFED8A] mb-2">{result.title}</h3>
                  {result.error ? (
                     <div className="aspect-video bg-red-900/50 flex items-center justify-center rounded-md p-4 text-center flex-grow">
                       <p className="text-red-300">An error occurred generating this image: <br/> {result.error}</p>
                     </div>
                  ) : (
                    <>
                      <div className="bg-black rounded-md overflow-hidden aspect-video flex items-center justify-center">
                        <img src={`data:image/png;base64,${result.base64Image}`} alt={result.title} className="w-full h-full object-contain" />
                      </div>
                      <button
                        onClick={() => downloadImage(result.base64Image!, `${result.title.toLowerCase().replace(/\s/g, '_')}.png`)}
                        className="mt-2 w-full bg-[#FFD700] text-[#00223B] font-bold py-2 px-4 rounded-md hover:bg-[#FFED8A] transition-colors duration-300"
                      >
                        Download
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

function App() {
  const { stadiumConfig, setStadiumConfig, resetConfig } = useStadiumState();
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Isometric);
  const [overlay, setOverlay] = useState<Overlay>(Overlay.None);
  
  const [isTemplateModalOpen, setTemplateModalOpen] = useState(false);
  const [isGenerationModalOpen, setGenerationModalOpen] = useState(false);
  
  const [generationResults, setGenerationResults] = useState<ImageGenerationResult[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeControl, setActiveControl] = useState<keyof StadiumConfig | null>(null);

  const handleSelectTemplate = (template: StadiumTemplate) => {
    setStadiumConfig(template.config);
    setTemplateModalOpen(false);
  };

  const handleGenerate = useCallback(async () => {
    setIsGenerating(true);
    setGenerationModalOpen(true);
    setGenerationResults([]);

    const heroPromises = [
      createHeroPoster(stadiumConfig, "Daytime Render", "A stunning, photorealistic daytime render of the stadium on a clear, sunny day."),
      createHeroPoster(stadiumConfig, "Nighttime Render", "A dramatic, photorealistic nighttime render of the stadium, fully illuminated under a starry sky."),
      createHeroPoster(stadiumConfig, "Action Shot", "An exciting, photorealistic render of the stadium during a packed game, with crowds and on-field action."),
    ];

    const blueprintPromises = [
      createMasterBlueprint(stadiumConfig),
      createStructuralDetailBlueprint(stadiumConfig),
      createAnalysisBlueprint(stadiumConfig),
    ];
    
    // Promise.allSettled allows some to fail while others succeed
    const heroResults = await Promise.allSettled(heroPromises);
    const blueprintResults = await Promise.allSettled(blueprintPromises);

    const formatResults = (settledResults: PromiseSettledResult<ImageGenerationResult>[]): ImageGenerationResult[] => {
        return settledResults.map(res => {
            if (res.status === 'fulfilled') {
                return res.value;
            }
            return { title: 'Generation Failed', error: (res.reason as Error).message || 'Unknown error', base64Image: undefined };
        });
    };
    
    setGenerationResults([...formatResults(heroResults), ...formatResults(blueprintResults)]);
    setIsGenerating(false);
  }, [stadiumConfig]);

  return (
    <div className="bg-[#00223B] text-gray-200 min-h-screen flex flex-col overflow-hidden">
      <Header onOpenTemplates={() => setTemplateModalOpen(true)} />
      
      <main className="flex-grow flex flex-col relative">
        <div className="flex-grow flex items-center justify-center p-4 pt-20 pb-[22rem] md:pb-[18rem]">
          <StadiumViewer
              stadiumConfig={stadiumConfig}
              viewMode={viewMode}
              overlay={overlay}
              activeControl={activeControl}
          />
        </div>
        <ViewControls
            viewMode={viewMode}
            setViewMode={setViewMode}
            overlay={overlay}
            setOverlay={setOverlay}
        />
        <ControlConsole
            stadiumConfig={stadiumConfig}
            setStadiumConfig={setStadiumConfig}
            onGenerate={handleGenerate}
            isGenerating={isGenerating}
            resetConfig={resetConfig}
            setActiveControl={setActiveControl}
          />
      </main>

      <TemplateModal 
        isOpen={isTemplateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        onSelectTemplate={handleSelectTemplate}
      />
      
      <GenerationModal
        isOpen={isGenerationModalOpen}
        onClose={() => setGenerationModalOpen(false)}
        results={generationResults}
        isLoading={isGenerating}
      />
    </div>
  );
}

export default App;