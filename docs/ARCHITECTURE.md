# Technical Architecture

## Data Model (`types.ts`)

The application relies on strong typing to ensure data consistency across the UI and the AI Service.

### Character & Environment
The core innovation is the `referenceImages` record in both interfaces. Instead of a single image, entities now hold a dictionary of images mapping a specific **key** (pose or angle) to a **base64 string**.

```typescript
export interface Character {
  // ... basic props
  referenceImages: Record<string, string>; // e.g., { 'standing': 'data:image...', 'sitting': 'data:image...' }
}

export interface Environment {
  // ... basic props
  referenceImages: Record<string, string>; // e.g., { 'wide': 'data:image...', 'aerial': 'data:image...' }
}
```

## Component Structure

### `App.tsx`
The central state manager. It holds:
- `characters`: Array of Character objects.
- `environments`: Array of Environment objects.
- `styles`: Visual styles.
- `currentView`: Navigation state.

It passes handlers (`onUpdateCharacter`, `onAddEnvironment`, etc.) down to child components.

### `components/Composer.tsx` (The Brain)
This component bridges the user intent with the AI service.
1. **Selection**: User selects a Character, Environment, and Action.
2. **Context Resolution**: It checks if the selected Character has a reference image for the implied pose (e.g., if Action is "Prayer", it defaults to the 'praying' reference image).
3. **Prompt Compilation**: Constructs a text prompt using `basePrompt` from all selected entities.
4. **Execution**: Calls `geminiService.generateImage` with the compiled text AND an array of relevant reference images.

### `components/EnvironmentsList.tsx` & `CharactersList.tsx`
These are CRUD interfaces. They handle:
- File uploads (converting File -> Base64).
- State updates via parent callbacks.
- JSON parsing for bulk imports.
- Visual management of the multi-image grids.

## AI Service (`services/geminiService.ts`)

### `generateImage(prompt, referenceImages)`
This function has been upgraded to handle multiple reference inputs.

1. **Input**: Receives text prompt and an array of base64 strings.
2. **Payload Construction**: Iterates through `referenceImages` and creates a `part` for each, containing `inlineData` (mimeType + data).
3. **API Call**: Sends the multipart request to `gemini-2.5-flash-image`.
4. **Output Parsing**: Extracts the base64 image data from the candidate response.

**Note**: The service is agnostic to *what* the images are (poses vs backgrounds); it simply feeds context to the model. The `Composer` is responsible for selecting the *right* images to send.
