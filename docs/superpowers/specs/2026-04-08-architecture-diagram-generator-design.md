# AI-Powered Architecture Diagram Generator — Design Spec

## Overview

A web app where users describe system architectures in plain text, and an AI (Grok) generates interactive draw.io diagrams. Deployed on Vercel.

## Architecture

```
User Browser (React + Vite + Tailwind)
  |
  POST /api/generate-diagram { text: "..." }
  |
Vercel Serverless Function
  |
  POST https://api.x.ai/v1/chat/completions (grok-3)
  |
  Returns mxGraph XML
  |
Browser renders XML in embedded draw.io viewer (iframe)
```

## Frontend

**Stack:** React 18, Vite, Tailwind CSS

**State management:** React useState/useContext (no external library needed)

**Components:**

- `App.jsx` — top-level routing between landing and viewer states
- `InputForm.jsx` — textarea with placeholder example, "Generate Diagram" button
- `DiagramCanvas.jsx` — iframe embedding draw.io viewer, receives XML via postMessage
- `ExportToolbar.jsx` — buttons for .drawio, .png, .svg, Gliffy JSON download
- `Loader.jsx` — spinner overlay during generation
- `ErrorState.jsx` — error message with retry button

**Pages/states (client-side, no router needed):**

1. Landing — InputForm centered on page
2. Loading — Loader overlay
3. Viewer — DiagramCanvas + ExportToolbar, with "New Diagram" button to return to landing
4. Error — ErrorState with retry

## Backend

**Single Vercel serverless function:** `api/generate-diagram.js`

- Accepts POST with `{ text: string }`
- Wraps user input in prompt template (from PRD section 4.2)
- Calls Grok API at `https://api.x.ai/v1/chat/completions` with model `grok-3`
- Extracts XML from response (strips markdown fences if present)
- Validates response contains `<mxGraphModel>`
- Returns `{ xml: string }` or `{ error: string }`

**Environment:** `GROK_API_KEY` set in Vercel dashboard.

## Diagram Rendering

Embed draw.io viewer in an iframe:
- URL: `https://viewer.diagrams.net/`
- Pass XML data via postMessage protocol
- Viewer provides zoom, pan, fit-to-screen, layers out of the box

## Export Features

1. **`.drawio`** — download raw XML as `.drawio` file (Blob + anchor click)
2. **`.png`** — use draw.io export endpoint or request PNG from the embedded viewer via postMessage
3. **`.svg`** — same approach as PNG but request SVG format
4. **Gliffy JSON** — client-side converter that maps mxGraph XML elements to Gliffy JSON format:
   - Parse XML DOM
   - Map `mxCell` elements to Gliffy `objects` (shapes, connectors)
   - Preserve positions, dimensions, labels, and connections
   - Download as `.gliffy` file

## Error Handling

| Scenario | Behavior |
|----------|----------|
| Grok returns non-XML | Show error: "Failed to generate diagram" + Retry button |
| Grok returns malformed XML | Same as above |
| Network error | Show error: "Network error" + Retry button |
| API key missing/invalid | 500 from serverless function, shown as error in UI |
| Loading state | Full-screen spinner with "Generating your diagram..." text |

## Project Structure

```
architecture-draw/
  api/
    generate-diagram.js        # Vercel serverless function
  src/
    main.jsx                   # Entry point
    App.jsx                    # App shell + state management
    components/
      InputForm.jsx
      DiagramCanvas.jsx
      ExportToolbar.jsx
      Loader.jsx
      ErrorState.jsx
    utils/
      gliffyConverter.js       # mxGraph XML -> Gliffy JSON
  index.html
  package.json
  vite.config.js
  tailwind.config.js
  postcss.config.js
  vercel.json
  .env.example                 # GROK_API_KEY=your_key_here
  .gitignore
```

## Environment Variables

| Variable | Purpose | Where |
|----------|---------|-------|
| `GROK_API_KEY` | Grok API authentication | Vercel env settings |

## Not In Scope (Future)

- Visual editing after generation
- Cloud icon sets (AWS/GCP/Azure)
- Save/share/collaboration
- Version history
- Drag-and-drop refinement
