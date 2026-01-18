# User Guide

## 1. Setting up Characters
Navigate to the **Personnages** tab.
1. Click `+ Nouveau Personnage` or edit an existing one.
2. **Reference Images**: You will see a grid of poses (Portrait, Debout, Assis, Prière, etc.).
   - Click a tile to upload an image specific to that pose.
   - *Tip*: Uploading a "Sitting" reference ensures the AI knows exactly how this character looks when sitting, maintaining consistency.
3. Fill in the text details (Name, Skin Tone, Clothing).

## 2. Setting up Environments
Navigate to the **Environments** tab.
1. **Adding**: Click `+ Nouveau Lieu` or use the `JSON` button to import.
2. **Reference Images**: Similar to characters, upload images for specific camera angles:
   - **Vue Standard**: The default look.
   - **Plan Large (Wide)**: Good for establishing shots.
   - **Vue Aérienne**: For bird's-eye views.
   - **Intérieur**: If the scene takes place inside this location.
3. **JSON Import**: You can paste a JSON array to create environments quickly. Example:
   ```json
   [
     {
       "name": "Grand Mosque",
       "category": "village",
       "description": "The central place of worship...",
       "basePrompt": " majestic minarets, sandy courtyard"
     }
   ]
   ```

## 3. Generating a Scene (The Studio)
Navigate to the **Studio (Création)** tab.

1. **Select Context**:
   - Choose a **Style** (e.g., Realistic, Ink).
   - Choose a **Character**.
   - Choose an **Environment**.
   - Choose an **Action**.

2. **Configure References**:
   - Once a character is selected, a blue box appears. You can check "Référence Personnage" and select the specific pose (e.g., "En Prière") you want the AI to use.
   - Once an environment is selected, a green box appears. You can check "Référence Lieu" and select the angle (e.g., "Plan Large").

3. **Generate**:
   - The AI will combine the text description of the scene with the visual pixels of the specific Character Pose and Environment Angle you selected.

## 4. Editing Images
If a generated image is *almost* perfect:
1. Click **"Éditer avec IA"** on the result.
2. You will be taken to the Editor.
3. Type a change request, e.g., "Make the sky darker" or "Add a prayer mat".
4. The AI will regenerate the image incorporating your change.
