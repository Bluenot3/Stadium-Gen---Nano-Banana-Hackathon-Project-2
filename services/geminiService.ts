import { GoogleGenAI } from "@google/genai";
import { StadiumConfig } from "../types";

// As per guidelines, initialize with apiKey from process.env
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface ImageGenerationResult {
    title: string;
    base64Image?: string;
    error?: string;
}

const createPromptFromConfig = (config: StadiumConfig, theme: string, context: string): string => {
    return `
    **Primary Subject**: An American football stadium.
    **Theme**: ${theme}.
    **Architectural Style**: A ${config.exteriorFacade.toLowerCase()} exterior, creating a ${config.bowlShape === 'Circle' ? 'perfectly circular' : 'sweeping elliptical'} silhouette.
    **Key Features**:
    - The stadium has ${config.tiers} distinct seating tiers, with a steep rake angle of ${config.rakeAngle} degrees for intimate sightlines.
    - The roof is a ${config.roofType.toLowerCase()} structure, sitting ${config.roofHeight} meters high.
    ${config.roofType === 'Oculus' ? `- The oculus opening is significant, covering ${config.oculusSize}% of the roof area.` : ''}
    ${config.roofType === 'Canopy' ? `- The canopy only covers the spectator seats, leaving the field open to the elements.` : ''}
    - The field is made of pristine ${config.fieldSurface.toLowerCase()}.
    - The concourses are spacious, approximately ${config.concourseWidth} meters wide.
    - There are ${config.lightRigs} prominent light rigs integrated into the design.
    - The scoreboard is a ${config.scoreboardPosition.toLowerCase()} fixture.
    
    **Lighting & Atmosphere**: ${context}. The time of day is ${config.timeOfDay < 0.5 ? 'daytime' : 'nighttime'}. The weather is ${config.weather.toLowerCase()}.
    
    **Art Style**: Photorealistic, cinematic, wide-angle architectural render, high-detail, epic scale.
    `;
};

const generateImageWithRetry = async (prompt: string, title: string, aspectRatio: '16:9' | '1:1' = '16:9'): Promise<ImageGenerationResult> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: aspectRatio,
            },
        });
        
        if (!response.generatedImages || response.generatedImages.length === 0) {
            throw new Error("API did not return any images.");
        }

        const base64Image = response.generatedImages[0].image.imageBytes;
        return { title, base64Image };
    } catch (error: any) {
        console.error(`Error generating ${title}:`, error);
        // Re-throw a cleaner error message for the UI
        throw new Error(error.message || `An unknown error occurred while generating ${title}.`);
    }
};

export const createHeroPoster = async (config: StadiumConfig, title: string, context: string): Promise<ImageGenerationResult> => {
    const prompt = createPromptFromConfig(config, title, context);
    return generateImageWithRetry(prompt, title, '16:9');
};

export const createMasterBlueprint = async (config: StadiumConfig): Promise<ImageGenerationResult> => {
    const title = "Master Blueprint";
    const prompt = `
    Create a clean, professional architectural blueprint plate for an American football stadium.
    **Style**: Prussian blue background with sharp, banana-gold linework. Orthographic projections only.
    **Content**:
    1.  **Top-Down Plan View**: Show the stadium's full ${config.bowlShape.toLowerCase()} shape, including all ${config.tiers} seating tiers, the ${config.roofType.toLowerCase()} roof outline, and the football field.
    2.  **Side Section Cutaway**: Show a cross-section of the seating bowl, clearly illustrating the ${config.tiers} tiers, the ${config.rakeAngle}-degree rake angle, and the ${config.roofHeight}m roof height.
    3.  **Parameter Block**: A classic blueprint info block detailing these key parameters:
        - BOWL SHAPE: ${config.bowlShape.toUpperCase()}
        - TIERS: ${config.tiers}
        - RAKE ANGLE: ${config.rakeAngle}°
        - ROOF TYPE: ${config.roofType.toUpperCase()}
        - FACADE: ${config.exteriorFacade.toUpperCase()}
    **Art Style**: Minimalist, technical drawing, precise, uncluttered, professional architectural blueprint.
    `;
    return generateImageWithRetry(prompt, title, '1:1');
};

export const createStructuralDetailBlueprint = async (config: StadiumConfig): Promise<ImageGenerationResult> => {
    const title = "Structural Detail";
    const prompt = `
    Create a highly detailed, close-up architectural blueprint of a key structural junction of a futuristic football stadium.
    **Style**: Prussian blue background, banana-gold linework. Use exploded-view or cutaway techniques.
    **Subject**: Focus on the connection point between the main ${config.roofType.toLowerCase()} roof structure and the primary support columns of the stadium bowl.
    **Details to Imagine**:
    - The facade is a ${config.exteriorFacade.toLowerCase()}, so the connection should be visible and iconic.
    - Illustrate high-tech materials, tensile cables, complex joinery, and integrated systems like lighting or drainage.
    - Add annotations and callouts with fictional technical labels (e.g., "Vibranium Damper," "T-34 Load Bearing Pin").
    **Art Style**: Hyper-detailed, focused, technical, complex, imaginative engineering diagram.
    `;
     return generateImageWithRetry(prompt, title, '1:1');
}

export const createAnalysisBlueprint = async (config: StadiumConfig): Promise<ImageGenerationResult> => {
    const title = "Environmental Analysis";
    const prompt = `
    Create a conceptual, blueprint-style environmental analysis diagram for a modern football stadium.
    **Style**: Prussian blue background, banana-gold linework. Use abstract lines, vectors, and heatmaps over a ghosted outline of the stadium.
    **Analysis Type**: Create an ACOUSTIC REFLECTION diagram.
    **Content**:
    - Show a semi-transparent isometric view of the stadium model.
    - Draw curved arrow vectors originating from the field to show how sound waves would travel and reflect off the ${config.tiers}-tiered seating bowl and the ${config.roofType.toLowerCase()} roof.
    - Use color intensity (from gold to a darker orange) on the seating areas to indicate zones of highest sound concentration.
    - Add a legend and annotations like "Primary Reflection Zone" and "Sound Attenuation Baffles."
    **Art Style**: Conceptual, analytical, infographic, dynamic, clean technical illustration.
    `;
     return generateImageWithRetry(prompt, title, '1:1');
}