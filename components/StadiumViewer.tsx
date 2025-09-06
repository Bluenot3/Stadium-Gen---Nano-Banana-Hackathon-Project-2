import React from 'react';
import { StadiumConfig, ViewMode, Overlay, Weather, BowlShape, RoofType, FieldSurface, ExteriorFacade, ScoreboardPosition } from '../types';

interface StadiumViewerProps {
    stadiumConfig: StadiumConfig;
    viewMode: ViewMode;
    overlay: Overlay;
    activeControl: keyof StadiumConfig | null;
}

const VIEWBOX_WIDTH = 500;
const VIEWBOX_HEIGHT = 300;

// #region ANNOTATIONS
const Annotation: React.FC<{x1: number; y1: number; x2: number; y2: number; label: string}> = ({ x1, y1, x2, y2, label }) => (
    <g className="text-xs fill-current text-[#FFED8A]" style={{ pointerEvents: 'none', opacity: 0.9 }}>
        <defs><filter x="-0.1" y="-0.2" width="1.2" height="1.4" id="ann-bg"><feFlood floodColor="#001A2D"/><feComposite in="SourceGraphic" operator="over"/></filter></defs>
        <path d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke="#FFED8A" strokeWidth="1" strokeDasharray="2 2" />
        <line x1={x1-3} y1={y1} x2={x1+3} y2={y1} stroke="#FFED8A" strokeWidth="1.5" />
        <line x1={x2-3} y1={y2} x2={x2+3} y2={y2} stroke="#FFED8A" strokeWidth="1.5" />
        <text x={(x1+x2)/2} y={(y1+y2)/2 - 4} textAnchor="middle" filter="url(#ann-bg)">{label}</text>
    </g>
);

const AngleAnnotation: React.FC<{cx: number; cy: number; radius: number; startAngle: number; endAngle: number; label: string}> = ({cx, cy, radius, startAngle, endAngle, label}) => {
    const start = { x: cx + radius * Math.cos(startAngle), y: cy + radius * Math.sin(startAngle) };
    const end = { x: cx + radius * Math.cos(endAngle), y: cy + radius * Math.sin(endAngle) };
    const largeArcFlag = endAngle - startAngle <= Math.PI ? '0' : '1';
    const d = `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
    const labelPosAngle = startAngle + (endAngle - startAngle)/2;
    const labelPos = { x: cx + (radius+10) * Math.cos(labelPosAngle), y: cy + (radius+10) * Math.sin(labelPosAngle) };
    return(
        <g className="text-xs fill-current text-[#FFED8A]">
            <path d={d} stroke="#FFED8A" strokeWidth="1" fill="none" />
            <line x1={cx} y1={cy} x2={start.x} y2={start.y} stroke="#FFED8A" strokeWidth="1" strokeDasharray="2 2"/>
            <line x1={cx} y1={cy} x2={end.x} y2={end.y} stroke="#FFED8A" strokeWidth="1" strokeDasharray="2 2"/>
            <text x={labelPos.x} y={labelPos.y} textAnchor="middle">{label}</text>
        </g>
    )
};


const Annotations: React.FC<{config: StadiumConfig, viewMode: ViewMode, activeControl: keyof StadiumConfig | null}> = ({ config, viewMode, activeControl }) => {
    if (!activeControl) return null;

    if (viewMode === ViewMode.SideSection) {
        const groundLevel = VIEWBOX_HEIGHT - 40;
        const seatingDepth = 12 * config.seatPitch * 10;
        const tierRise = Math.tan(config.rakeAngle * Math.PI/180) * seatingDepth;
        const roofY = groundLevel - tierRise * config.tiers - config.roofHeight;

        switch(activeControl) {
            case 'roofHeight': return <Annotation x1={50} y1={roofY} x2={50} y2={groundLevel} label={`${config.roofHeight.toFixed(0)}m`} />;
            case 'rakeAngle': return <AngleAnnotation cx={125} cy={groundLevel} radius={40} startAngle={-Math.PI} endAngle={-Math.PI + config.rakeAngle*Math.PI/180} label={`${config.rakeAngle.toFixed(0)}°`} />;
        }
    }
    
    if (viewMode === ViewMode.TopDown) {
        const { bowlShape, concourseWidth, oculusSize } = config;
        const isCircle = bowlShape === BowlShape.Circle;
        const stadiumWidth = 220;
        const totalWidth = stadiumWidth + concourseWidth * 2 + 20;

        switch(activeControl) {
            case 'concourseWidth': return <Annotation x1={0} y1={isCircle ? -stadiumWidth/2 : -130/2} x2={0} y2={isCircle ? -totalWidth/2 : -130/2-concourseWidth-10} label={`${concourseWidth.toFixed(0)}m`} />;
            case 'oculusSize': return <Annotation x1={0} y1={0} x2={totalWidth/2 * (oculusSize/100)} y2={0} label={`${oculusSize.toFixed(0)}%`} />
        }
    }

    return null;
}

// #endregion

// #region UTILITY & SHARED COMPONENTS
const WeatherEffect: React.FC<{ weather: Weather, width: number, height: number }> = React.memo(({ weather, width, height }) => {
    if (weather === Weather.Clear) return null;

    const particles = Array.from({ length: 100 }).map((_, i) => {
        const x = Math.random() * width;
        const y = Math.random() * height * 2 - height;
        const duration = (Math.random() * 0.5 + 0.5) * (weather === Weather.Snow ? 6 : 1.5);
        const delay = Math.random() * duration * -1;
        const isSnow = weather === Weather.Snow;
        return (
            <circle
                key={i}
                cx={x}
                cy={y}
                r={isSnow ? Math.random() * 1.5 + 1 : 0.8}
                fill={isSnow ? 'white' : 'rgba(180, 200, 220, 0.6)'}
                opacity="0.8"
            >
                <animateTransform
                    attributeName="transform"
                    type="translate"
                    from={`0 0`}
                    to={isSnow ? `0 ${height * 1.5}`: `-20 ${height * 2}`}
                    dur={`${duration}s`}
                    repeatCount="indefinite"
                    begin={`${delay}s`}
                />
                 {isSnow && <animate attributeName="opacity" values="0;1;0" dur={`${duration}s`} repeatCount="indefinite" begin={`${delay}s`} />}
            </circle>
        );
    });

    return <g style={{ isolation: 'isolate' }}>{particles}</g>;
});

const Field: React.FC<{ surface: FieldSurface; width: number; height: number; nightDim: number }> = React.memo(({ surface, width, height, nightDim }) => {
    const grassColorLight = "#6b8e23";
    const grassColorDark = "#556b2f";
    const turfColor = "#3a7d44";
    const lineColor = "rgba(255,255,255,0.6)";
    
    const lines = (
        <g stroke={lineColor} strokeWidth="0.5" fill="none" opacity={0.7}>
            <rect x={-width / 2 + 5} y={-height / 2 + 5} width={width-10} height={height-10} />
            <line x1="0" x2="0" y1={-height/2+5} y2={height/2-5} />
            {Array.from({ length: 10 }).map((_, i) => (
                <line key={i} x1={-width/2 + 5 + (width-10)/10 * i} x2={-width/2 + 5 + (width-10)/10 * i} y1={-height/2 + 5} y2={height/2 - 5}/>
            ))}
        </g>
    );

    if (surface === FieldSurface.Grass) {
        return (
            <g filter={`brightness(${nightDim})`}>
                <rect x={-width / 2} y={-height / 2} width={width} height={height} fill={grassColorLight} />
                {Array.from({ length: Math.floor(width/10) }).map((_, i) => (
                    (i % 2 === 0) && <rect key={i} x={-width / 2 + i * 10} y={-height / 2} width={10} height={height} fill={grassColorDark} />
                ))}
                {lines}
            </g>
        );
    }
    return <g filter={`brightness(${nightDim})`}>
        <rect x={-width / 2} y={-height / 2} width={width} height={height} fill={turfColor} />
        {lines}
    </g>;
});

const ExteriorFacadePattern: React.FC<{ facade: ExteriorFacade }> = React.memo(({ facade }) => {
    const patternId = `facade-${facade.replace(/\s/g, '')}`;
    let pattern;
    switch(facade) {
        case ExteriorFacade.GlassCurtain:
            pattern = <pattern id={patternId} width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#003358"/><path d="M0 0 L20 20 M20 0 L0 20" stroke="rgba(255,215,0,0.2)" strokeWidth="1"/></pattern>; break;
        case ExteriorFacade.BracedFrame:
            pattern = <pattern id={patternId} width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#003358"/><path d="M0 15 L30 15 M15 0 L15 30" stroke="rgba(255,215,0,0.2)" strokeWidth="2"/></pattern>; break;
        default:
             pattern = <pattern id={patternId} width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#002845"/><rect x="0" y="0" width="20" height="20" fill="#003358"/><rect x="20" y="20" width="20" height="20" fill="#003358"/></pattern>;
    }
    return <defs>{pattern}</defs>;
});

const getShapeProps = (isCircle: boolean, rx: number, ry: number) => ({
    d: isCircle ? `M ${-rx},0 A ${rx},${rx} 0 1,1 ${rx},0 A ${rx},${rx} 0 1,1 ${-rx},0 Z` : `M ${-rx},0 A ${rx},${ry} 0 1,1 ${rx},0 A ${rx},${ry} 0 1,1 ${-rx},0 Z`
});
// #endregion

// #region OVERLAYS
const SightlineOverlay: React.FC<{ config: StadiumConfig; view: ViewMode }> = ({ config, view }) => {
    const { rakeAngle, seatPitch, tiers } = config;
    const cValue = (rakeAngle - 15) / 25 * 0.5 + (seatPitch - 0.8) / 0.4 * 0.5; // Normalized 0-1
    const color = `hsl(${Math.max(0, cValue * 120)}, 100%, 50%)`;
    
    if (view !== ViewMode.Isometric) return null; // Only show on isometric for clarity

    const elements = [];
    const perspective = 0.5;
    const stadiumWidth = 220;
    const tierHeight = 5;
    const totalBowlWidth = stadiumWidth + config.concourseWidth * 2;

    for (let i = 0; i < tiers; i++) {
        const tierWidth = totalBowlWidth - i * 20;
        const tierInnerWidth = totalBowlWidth - i * 20 - 20;
        const tierZ = i * (tierHeight + config.tierSeparation);
        
        elements.push(
            <path key={i}
                d={`
                M ${-tierWidth/2}, ${tierZ * perspective}
                A ${tierWidth/2} ${tierWidth/2 * perspective} 0 1 1 ${tierWidth/2} ${tierZ * perspective}
                L ${tierInnerWidth/2} ${tierZ * perspective}
                A ${tierInnerWidth/2} ${tierInnerWidth/2 * perspective} 0 1 0 ${-tierInnerWidth/2} ${tierZ * perspective}
                Z
                `}
                fill={color}
                opacity="0.6"
                style={{ mixBlendMode: 'screen', pointerEvents: 'none' }}
            />
        );
    }

    return <g transform="translate(0, 20)">{elements}</g>;
};

const WindOverlay: React.FC<{ config: StadiumConfig }> = ({ config }) => {
    const { roofType, oculusSize } = config;
    if(roofType === RoofType.Closed) return null;

    const openingRadius = roofType === RoofType.Open ? 150 :
                          roofType === RoofType.Canopy ? 110 :
                          110 * (oculusSize/100);

    const particles = Array.from({ length: 50 }).map((_,i) => (
        <circle key={i} r="1" fill="white" opacity="0.5">
            <animateMotion
                dur={`${2 + Math.random() * 2}s`}
                begin={`${Math.random() * -4}s`}
                repeatCount="indefinite"
                path={`
                    M ${-openingRadius + Math.random() * openingRadius * 2}, -150
                    C ${Math.random()*100-50}, -50, ${Math.random()*100-50}, 50, ${Math.random()*200-100}, 150
                `}
            />
        </circle>
    ));

    return <g style={{ pointerEvents: 'none' }}>{particles}</g>;
};
// #endregion

// #region VIEW RENDERERS
const TopDownView: React.FC<{config: StadiumConfig, nightDim: number, lightGlowOpacity: number}> = ({ config, nightDim, lightGlowOpacity }) => {
    const { bowlShape, tiers, concourseWidth, roofType, exteriorFacade, oculusSize, lightRigs, scoreboardPosition } = config;
    const isCircle = bowlShape === BowlShape.Circle;
    const stadiumWidth = 220;
    const stadiumHeight = isCircle ? 220 : 130;
    const totalWidth = stadiumWidth + concourseWidth * 2 + 20;
    const totalHeight = stadiumHeight + concourseWidth * 2 + 20;
    
    const elements = [];

    // Exterior
    elements.push(<path key="exterior" {...getShapeProps(isCircle, totalWidth/2, totalHeight/2)} fill={`url(#facade-${exteriorFacade.replace(/\s/g, '')})`} />);
    
    // Tiers
    for(let i=0; i<tiers; i++) {
        const rx = (totalWidth / 2) - 10 - (i * 10);
        const ry = (totalHeight / 2) - 10 - (i * 10);
        elements.push(<path key={`tier-c-${i}`} {...getShapeProps(isCircle, rx, ry)} fill="#004475" stroke="#FFD700" strokeWidth="0.5" />);
    }

    // Field
    elements.push(<g key="field"><Field surface={config.fieldSurface} width={stadiumWidth} height={stadiumHeight} nightDim={nightDim}/></g>)

    // Roof
    if (roofType !== RoofType.Open) {
        let maskId = "roof-mask";
        let mask;
        if (roofType === RoofType.Canopy) {
             mask = <path {...getShapeProps(isCircle, stadiumWidth/2 + 5, stadiumHeight/2 + 5)} fill="white" />;
        } else if (roofType === RoofType.Oculus) {
             mask = <path {...getShapeProps(isCircle, totalWidth/2 * (oculusSize/100), totalHeight/2 * (oculusSize/100))} fill="white" />;
        }
        elements.push(
            <g key="roof">
                <mask id={maskId}>
                    <path {...getShapeProps(isCircle, totalWidth/2, totalHeight/2)} fill="white" />
                    {roofType !== RoofType.Closed && <path {...getShapeProps(isCircle, stadiumWidth/2 + 5, stadiumHeight/2 + 5)} fill="black" />}
                    {roofType === RoofType.Oculus && <path {...getShapeProps(isCircle, totalWidth/2 * (oculusSize/100), totalHeight/2 * (oculusSize/100))} fill="black" />}
                </mask>
                <path {...getShapeProps(isCircle, totalWidth/2, totalHeight/2)} fill="rgba(0,34,59,0.8)" mask={`url(#${maskId})`} />
            </g>
        );
    }
    
    // Light Rigs
    if (lightRigs > 0) {
        for(let i=0; i<lightRigs; i++) {
            const angle = (i/lightRigs) * 2 * Math.PI;
            const x = (totalWidth/2 + 5) * Math.cos(angle);
            const y = (totalHeight/2 + 5) * Math.sin(angle);
            elements.push(<circle key={`light-${i}`} cx={x} cy={y} r="3" fill="#FFD700" />);
            elements.push(<circle key={`light-glow-${i}`} cx={x} cy={y} r="15" fill="#FFED8A" opacity={lightGlowOpacity*0.5} filter="url(#glowBlur)" />);
        }
    }

    // Scoreboard
    if (scoreboardPosition === ScoreboardPosition.North || scoreboardPosition === ScoreboardPosition.South) {
        const y = scoreboardPosition === ScoreboardPosition.North ? -stadiumHeight/2 - 10 : stadiumHeight/2 + 10;
        elements.push(<rect key="scoreboard" x="-40" y={y-5} width="80" height="10" fill="#001A2D" stroke="#FFD700" strokeWidth="1" />);
    } else if (scoreboardPosition === ScoreboardPosition.CenterHung) {
        elements.push(<rect key="scoreboard" x="-20" y="-10" width="40" height="20" fill="#001A2D" stroke="#FFD700" strokeWidth="1" />);
    }

    return <g transform={`scale(${VIEWBOX_HEIGHT / totalHeight * 0.8})`}>{elements}</g>;
};

const IsometricView: React.FC<{config: StadiumConfig, timeOfDay: number, lightGlowOpacity: number}> = ({config, timeOfDay, lightGlowOpacity}) => {
    const { bowlShape, tiers, rakeAngle, concourseWidth, roofType, roofHeight, exteriorFacade, oculusSize, tierSeparation, scoreboardPosition } = config;
    const isCircle = bowlShape === BowlShape.Circle;
    const persp = 0.5;
    const fieldWidth = 220;
    const fieldHeight = isCircle ? 220 : 130;
    const seatingWidth = 30;
    const tierStep = 12;
    const totalWidth = fieldWidth + (tiers * 2 * (seatingWidth + tierStep)) + concourseWidth;
    const totalHeight = fieldHeight + (tiers * 2 * (seatingWidth + tierStep)) + concourseWidth;

    const tierRise = Math.tan(rakeAngle * Math.PI / 180) * seatingWidth;
    const baseTierHeight = tierRise;

    const shadowOpacity = 0.4 * Math.max(0, 1 - timeOfDay * 2);
    const nightDim = 1 - Math.max(0, (timeOfDay - 0.5) * 1.4);

    const renderTiers = () => {
        let elements = [];
        for (let i = tiers-1; i >= 0; i--) {
            const z = (tiers - 1 - i) * (baseTierHeight + tierSeparation) / 2;
            const rx = fieldWidth/2 + (i * (seatingWidth+tierStep)) + seatingWidth;
            const ry = fieldHeight/2 + (i * (seatingWidth+tierStep)) + seatingWidth;
            
            elements.push(
                <path key={`tier-top-${i}`} {...getShapeProps(isCircle, rx, ry)} transform={`translate(0, ${-z*persp})`} fill="#004475" />
            );
            elements.push(
                <path key={`tier-face-${i}`}
                 d={`M ${-rx},${-z*persp} A ${rx},${ry*persp} 0 0 1 ${rx},${-z*persp} L ${rx},${(-z+baseTierHeight)*persp} A ${rx},${ry*persp} 0 0 0 ${-rx},${(-z+baseTierHeight)*persp} Z`}
                 fill="#003358"
                />
            );
        }
        return elements;
    };
    
    const renderRoof = () => {
        if(roofType === RoofType.Open) return null;
        const roofZ = (tiers-1) * (baseTierHeight + tierSeparation)/2 + roofHeight;
        const rx = totalWidth/2;
        const ry = totalHeight/2;

        let shadowPath = <path {...getShapeProps(isCircle, rx, ry)} />;
        if (roofType === RoofType.Canopy) {
            shadowPath = <path d={`${getShapeProps(isCircle, rx, ry).d} ${getShapeProps(isCircle, fieldWidth/2 + concourseWidth, fieldHeight/2 + concourseWidth).d}`} />;
        } else if (roofType === RoofType.Oculus) {
             shadowPath = <path d={`${getShapeProps(isCircle, rx, ry).d} ${getShapeProps(isCircle, rx * (oculusSize/100), ry*(oculusSize/100)).d}`} />;
        }

        return (
            <g>
                <g transform={`translate(${20 * (1-timeOfDay*2)}, ${10 * (1-timeOfDay*2)})`} opacity={shadowOpacity}>
                    {React.cloneElement(shadowPath, { fill: 'black', filter:'url(#shadowBlur)'})}
                </g>
                <g transform={`translate(0, ${-roofZ*persp})`} fill="rgba(0,34,59,0.9)" stroke="#FFD700" strokeWidth="1" mask={roofType===RoofType.Canopy ? "url(#canopy-mask)" : (roofType===RoofType.Oculus ? "url(#oculus-mask)" : "")}>
                   <path {...getShapeProps(isCircle, rx, ry)} />
                </g>
            </g>
        )
    }
    
    return (
        <g transform={`scale(${VIEWBOX_HEIGHT/totalHeight * 0.9}) translate(0, 30)`}>
            <ExteriorFacadePattern facade={exteriorFacade}/>
            <path {...getShapeProps(isCircle, totalWidth/2, totalHeight/2)} fill={`url(#facade-${exteriorFacade.replace(/\s/g, '')})`} />
            {renderTiers()}
            <Field surface={config.fieldSurface} width={fieldWidth} height={fieldHeight} nightDim={nightDim}/>
            {scoreboardPosition === ScoreboardPosition.CenterHung && (
                 <rect x="-20" y={(-roofHeight*persp)-15} width="40" height="10" fill="#001A2D" stroke="#FFD700" strokeWidth="1" />
            )}
            {renderRoof()}
             {config.lightRigs > 0 && (
                <ellipse cx="0" cy="0" rx={fieldWidth/2} ry={fieldHeight/2} fill="#FFED8A" opacity={lightGlowOpacity} filter="url(#glowBlur)" style={{pointerEvents: 'none'}} />
            )}
        </g>
    );
};

const SideSectionView: React.FC<{config: StadiumConfig, nightDim: number}> = ({config, nightDim}) => {
    const { tiers, rakeAngle, concourseWidth, roofType, roofHeight, tierSeparation, seatPitch } = config;

    const groundLevel = VIEWBOX_HEIGHT - 40;
    const fieldWidth = 100;
    const seatingDepth = 12 * seatPitch * 10;
    const tierRise = Math.tan(rakeAngle * Math.PI/180) * seatingDepth;

    let tierElements = [];
    let currentX = (VIEWBOX_WIDTH - fieldWidth)/2;
    let currentY = groundLevel;
    
    for(let i=0; i<tiers; i++) {
        const path = `M ${currentX},${currentY} l -${seatingDepth},-${tierRise} l -${concourseWidth},0 l 0,${tierRise/3} l ${concourseWidth-5},0 l 0,${tierSeparation*2} Z`;
        
        tierElements.push(<path key={`left-${i}`} d={path} fill="#004475" stroke="#FFD700" strokeWidth="0.5" />);
        tierElements.push(<path key={`right-${i}`} d={path} transform={`translate(${VIEWBOX_WIDTH}, 0) scale(-1, 1)`} fill="#004475" stroke="#FFD700" strokeWidth="0.5" />);
        
        currentY -= tierSeparation*2 + tierRise/3;
    }
    
    const roofY = groundLevel - tierRise * tiers - roofHeight;
    const roof = roofType !== 'Open' ? (
        <path d={`M 10 ${roofY} L ${VIEWBOX_WIDTH-10} ${roofY} L ${VIEWBOX_WIDTH-20} ${roofY-5} L 20 ${roofY-5} Z`} stroke="#FFD700" fill="#00223B" strokeWidth="1" />
    ) : null;

    return (
        <g>
            <rect x="0" y={groundLevel} width={VIEWBOX_WIDTH} height="40" fill="#003358" />
            <rect x={(VIEWBOX_WIDTH-fieldWidth)/2} y={groundLevel-2} width={fieldWidth} height="2" fill="#556b2f" filter={`brightness(${nightDim})`} />
            {tierElements}
            {roof}
        </g>
    );
};

export const StadiumViewer: React.FC<StadiumViewerProps> = ({ stadiumConfig, viewMode, overlay, activeControl }) => {
    const { timeOfDay, weather, bowlShape, roofType, oculusSize, concourseWidth } = stadiumConfig;

    const timeKey = `${viewMode}-${Object.values(stadiumConfig).join('-')}`; // Key for re-rendering on config change
    
    const skyColorStart = `hsl(207, 100%, ${80 * (1-timeOfDay)}%)`;
    const skyColorEnd = `hsl(210, 100%, ${20 * (1-timeOfDay)}%)`;
    const nightDim = 1 - Math.max(0, (timeOfDay - 0.5) * 1.4);
    const lightGlowOpacity = Math.max(0, (timeOfDay - 0.6) * 2.5);

    const isCircle = bowlShape === BowlShape.Circle;
    const fieldWidth = 220;
    const fieldHeight = isCircle ? 220 : 130;
    const totalWidth = fieldWidth + (stadiumConfig.tiers * 2 * (30 + 12)) + concourseWidth;

    return (
        <div className="w-full h-full flex items-center justify-center overflow-hidden">
            <svg viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`} className="w-full h-full max-w-4xl max-h-[calc(100vh-20rem)]">
                <defs>
                    <radialGradient id="skyGradient" cx="50%" cy="50%" r="70%" fx="50%" fy="30%"><stop offset="0%" stopColor={skyColorStart} /><stop offset="100%" stopColor={skyColorEnd} /></radialGradient>
                    <filter id="shadowBlur"><feGaussianBlur in="SourceAlpha" stdDeviation="3" /><feOffset dx="2" dy="4" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
                    <filter id="glowBlur"><feGaussianBlur stdDeviation="10" /></filter>
                    <mask id="canopy-mask">
                         <path {...getShapeProps(isCircle, totalWidth/2, totalWidth/2 * (isCircle ? 1 : 0.6))} fill="white" />
                         <path {...getShapeProps(isCircle, fieldWidth/2 + concourseWidth, fieldHeight/2 + concourseWidth)} fill="black" />
                    </mask>
                    <mask id="oculus-mask">
                         <path {...getShapeProps(isCircle, totalWidth/2, totalWidth/2 * (isCircle ? 1 : 0.6))} fill="white" />
                         <path {...getShapeProps(isCircle, totalWidth/2 * (oculusSize/100), totalWidth/2 * (isCircle ? 1 : 0.6) * (oculusSize/100))} fill="black" />
                    </mask>
                    <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(0, 51, 88, 0.5)" strokeWidth="1"/>
                    </pattern>
                </defs>

                <rect width={VIEWBOX_WIDTH} height={VIEWBOX_HEIGHT} fill="url(#skyGradient)" />
                <rect width={VIEWBOX_WIDTH} height={VIEWBOX_HEIGHT} fill="url(#grid)" opacity="0.5"/>
                
                <g key={timeKey} transform={`translate(${VIEWBOX_WIDTH/2}, ${VIEWBOX_HEIGHT/2})`} style={{ transition: 'opacity 0.5s', opacity: 1 }}>
                    {viewMode === ViewMode.TopDown && <TopDownView config={stadiumConfig} nightDim={nightDim} lightGlowOpacity={lightGlowOpacity}/>}
                    {viewMode === ViewMode.Isometric && <IsometricView config={stadiumConfig} timeOfDay={timeOfDay} lightGlowOpacity={lightGlowOpacity}/>}
                    {viewMode === ViewMode.SideSection && <SideSectionView config={stadiumConfig} nightDim={nightDim}/>}
                </g>

                {overlay === Overlay.Sightlines && <g transform={`translate(${VIEWBOX_WIDTH/2}, ${VIEWBOX_HEIGHT/2})`}><SightlineOverlay config={stadiumConfig} view={viewMode} /></g>}
                {overlay === Overlay.Wind && <g transform={`translate(${VIEWBOX_WIDTH/2}, ${VIEWBOX_HEIGHT/2})`}><WindOverlay config={stadiumConfig} /></g>}

                <WeatherEffect weather={weather} width={VIEWBOX_WIDTH} height={VIEWBOX_HEIGHT} />
                
                <Annotations config={stadiumConfig} viewMode={viewMode} activeControl={activeControl} />
            </svg>
        </div>
    );
};