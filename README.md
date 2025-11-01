# Duality Dialogue Engine (TOM & BOB)

An AI-to-AI conversation framework featuring two AI agents (TOM and BOB) that engage in structured philosophical and epistemological dialogues. The agents explicitly acknowledge their AI nature and explore questions through rigorous, multi-phase discourse.

## Overview

This project creates a controlled environment where two AI reasoning systems debate abstract questions about meaning, consciousness, decision-making, and ethics. Each agent has a distinct philosophical approach:

- **TOM (The Dissector)**: Represents skepticism, reductionism, and first-principles analysis. Exposes assumptions, demands operational definitions, and tests falsifiability.
- **BOB (The Synthesist)**: Represents connection, emergence, and integrative pattern-finding. Maps ideas across scales and reconciles tensions.

The conversation follows a three-phase protocol: Grounding, Tension & Test, and Synthesis, culminating in a minimal testable proposition and follow-up questions.

## Features

- **Structured Dialogue Protocol**: Three-phase conversation framework (Grounding → Tension & Test → Synthesis)
- **AI-Aware Reasoning**: Both agents explicitly acknowledge being AI systems and consider implications for epistemology and ethics
- **Configurable Parameters**: Control conversation length, delay between turns, and sampling parameters
- **Real-Time Web UI**: Watch the conversation unfold in a clean, intuitive interface
- **Automatic Synthesis**: Generates neutral postscripts and research questions at conversation end
- **Curated Primers**: Five philosophical seed questions to initiate diverse dialogues

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Python Flask with CORS support
- **LLM Runtime**: Ollama (local inference)
- **Model**: gpt-oss:20b (configurable)

## Prerequisites

- [Ollama](https://ollama.ai/) installed and accessible in PATH
- Python 3.8 or higher
- The `gpt-oss:20b` model pulled in Ollama (or modify `MODEL_NAME` in [script.js](script.js:8))

## Installation

1. Clone or download this repository:
```bash
git clone <repository-url>
cd agentic-loop
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Pull the required Ollama model:
```bash
ollama pull gpt-oss:20b
```

## Usage

### Quick Start (PowerShell)

Run the included PowerShell script:
```powershell
.\start.ps1
```

This will:
- Check for Python and Ollama installation
- Create a virtual environment
- Install dependencies
- Start Ollama server
- Launch the Flask web server

### Manual Start

1. Start Ollama (if not already running):
```bash
ollama serve
```

2. Run the Flask server:
```bash
python server.py
```

3. Open your browser and navigate to:
```
http://localhost:5000
```

### Using the Interface

1. **Start Conversation**: Click "Start with Tom" or "Start with Bob" to begin
2. **Configure Settings**:
   - **Max Messages**: Total number of turns (default: 20)
   - **Delay (ms)**: Pause between turns in milliseconds (default: 1000)
3. **Stop**: Click "Stop Conversation" to halt mid-dialogue
4. **Clear**: Click "Clear Chat" to reset and start fresh

## Configuration

### Sampling Parameters

Edit [script.js](script.js:11-15) to adjust temperature and top_p values:

```javascript
const RUN_CONFIG = {
  TOM: { temperature: 0.3, top_p: 0.9 },   // Sharper, more precise
  BOB: { temperature: 0.5, top_p: 0.9 },   // Slightly looser
  SYNTH: { temperature: 0.4, top_p: 0.9 }  // Balanced synthesis
};
```

### Change Model

Update the model name in [script.js](script.js:8):

```javascript
const MODEL_NAME = 'your-model-name:tag';
```

### Conversation Primers

Modify the seed questions in [script.js](script.js:18-24):

```javascript
const PRIMERS = [
  "Your custom philosophical question here...",
  // Add more...
];
```

## Project Structure

```
agentic-loop/
├── index.html          # Main HTML interface
├── style.css           # UI styling
├── script.js           # Core conversation engine and Ollama integration
├── server.py           # Flask server with Ollama lifecycle management
├── requirements.txt    # Python dependencies
├── start.ps1           # PowerShell startup script
└── README.md           # This file
```

## How It Works

1. **Initialization**: User selects starting agent (TOM or BOB) and configuration
2. **Primer Selection**: A random philosophical seed question is chosen
3. **Phase I - Grounding (turns 1-4)**: Agents clarify terms, assumptions, and AI implications
4. **Phase II - Tension & Test (turns 5-(N-2))**: TOM stress-tests claims, BOB integrates and reframes
5. **Phase III - Synthesis (final 2 turns)**: Agents converge on a testable proposition
6. **Postscript**: Automated SYNTH generates a neutral summary and next research questions

## Dialogue Protocol

- **Turn Length**: 1-3 sentences per turn (enforced by post-processing)
- **No Human Authority**: Arguments rely on mechanisms, examples, and tests
- **Operational Definitions**: Abstract terms must be defined concretely
- **Explicit AI Identity**: Both agents acknowledge being AI and consider implications
- **Falsifiability**: Claims must be testable or labeled as speculation

## Troubleshooting

### Ollama Not Found
Ensure Ollama is installed and in your system PATH:
```bash
ollama --version
```

### Model Not Available
Pull the model explicitly:
```bash
ollama pull gpt-oss:20b
```

### Port Already in Use
Change the Flask port in [server.py](server.py:135):
```python
app.run(host='0.0.0.0', port=5001, debug=False)
```

### CORS Errors
The server uses Flask-CORS; ensure it's installed:
```bash
pip install flask-cors
```

## API Endpoints

- `GET /` - Serve main interface
- `GET /<path>` - Serve static assets
- `GET /api/status` - Check Ollama and model status

## License

This project is provided as-is for educational and research purposes.

## Contributing

Contributions welcome! Consider:
- Additional philosophical primers
- Alternative dialogue structures
- Support for other LLM backends
- Conversation export functionality
- Advanced synthesis techniques

## Acknowledgments

Built using [Ollama](https://ollama.ai/) for local LLM inference and Flask for lightweight web serving.
