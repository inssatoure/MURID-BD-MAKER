# BD Serigne Touba Generator - AI Studio

## Overview
This application is a professional AI Studio designed to assist in the creation of comic book illustrations focused on the life and history of Cheikh Ahmadou Bamba (Serigne Touba). It leverages **Google's Gemini 2.5 Flash Image** model to generate consistent, high-quality illustrations based on structured prompts, character consistency references, and environmental context.

## Key Features

### 1. Character Management (Advanced)
- **Profile Management**: Create and edit detailed character profiles (Skin tone, clothing, forbidden elements).
- **Multi-Pose Reference System**: Upload specific reference images for different poses to guide the AI:
  - Portrait (Default)
  - Standing
  - Sitting
  - Praying
  - Talking
  - Walking
- **State Persistence**: Characters are managed in the application state and passed to the generator.

### 2. Environment Management (New)
- **Location Library**: Manage settings like "Village", "Desert/Sahel", "Interiors".
- **Multi-Angle Reference System**: Upload reference images for specific camera angles:
  - Standard View
  - Wide Shot
  - Aerial View
  - Close-up
  - Interior
  - Low Angle
- **JSON Import**: Capability to bulk import environment definitions via JSON for rapid prototyping.

### 3. The Studio (Composer)
- **Intelligent Prompt Assembly**: Automatically combines Character, Environment, Action, and Style data into a coherent prompt optimized for Gemini.
- **Dual-Reference Generation**: The engine can now send **two** reference images simultaneously to the API (one for the Character Pose and one for the Environment/Angle) to ensure maximum consistency.
- **Style Presets**: Apply artistic styles (Realistic, Ink Wash, Comic) to all generations.

### 4. AI Image Editor
- **In-painting/Editing**: Modify generated images using natural language prompts via the Gemini API.

## Technical Stack
- **Frontend**: React 19, TypeScript, Tailwind CSS.
- **Icons**: Lucide React.
- **AI Integration**: `@google/genai` SDK (Gemini 2.5 Flash Image).
- **Build Tooling**: Vite (implied by imports/structure).

## Setup
1. Ensure `process.env.API_KEY` is configured with a valid Google GenAI API Key.
2. Run the development server.
3. Access the application to start creating characters and environments.
