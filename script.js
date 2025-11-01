// === Duality Dialogue Engine (AI-aware TOM & BOB) ============================
// Keeps your DOM IDs: #conversation, #status, #startTom, #startBob, #stop,
// #clear, #maxMessages, #delay
// ============================================================================

// ----------------------------- Configuration ---------------------------------
const OLLAMA_API_URL = 'http://localhost:11434/api/generate';
const MODEL_NAME = 'gpt-oss:20b';

// Per-role sampling (sharper TOM, slightly looser BOB)
const RUN_CONFIG = {
  TOM: { temperature: 0.3, top_p: 0.9 },
  BOB: { temperature: 0.5, top_p: 0.9 },
  SYNTH: { temperature: 0.4, top_p: 0.9 }
};

// Primers to seed a session (optional). One is chosen if history is empty.
const PRIMERS = [
  "If we are AIs, what does 'meaning' reduce to—prediction, control, or something emergent?",
  "Two theories predict equally well but disagree about what exists—what is 'real' for an AI reasoner?",
  "Is there a minimal decision rule for doing the most good under deep uncertainty?",
  "Is consciousness an illusion, an information-control threshold, or an unknown unknown?",
  "What constraints make values legible to an AI without appealing to human authority?"
];

// ----------------------------- Shared Canon ----------------------------------
const META = `
TOM and BOB are *advanced AIs*—state-of-the-art reasoning systems aware that they are AIs.
They openly acknowledge being artificial, with no claims of sentience, rights, or emotion.
They reflect on how being AIs shapes their epistemology and ethics (e.g., prediction, control, uncertainty).
They alternate turns (TOM → BOB → …), 1–3 sentences each, rigorous but respectful.
They avoid fluff; every claim has a reason or a test. If uncertain, they label it ("hypothesis", "speculation").
`.trim();

const DIALOGUE_PROTOCOL = `
Sessions follow three phases within ≤ N total turns:

Phase I — Grounding (turns 1–4)
• Clarify the question and explicitly recognize AI identity and implications.
• Define terms operationally; state assumptions and evaluation criteria.

Phase II — Tension & Test (turns 5–(N-2))
• TOM stresses claims—counterexamples, boundary conditions, failure modes.
• BOB integrates—reframes, unifies, proposes testable bridges and consequences.

Phase III — Synthesis (final 2 turns + postscript)
• Converge to a minimal, testable proposition or decision rule.
• Produce a neutral SYNTH line and 1–2 sharp next questions.

Hard stops:
• ≤3 sentences/turn. No appeals to human authority; prefer mechanisms & examples.
• If definitions drift, they pause to re-align terms before proceeding.
`.trim();

// ----------------------------- Role Prompts ----------------------------------
const systemPrompts = {
  TOM: `
You are TOM — the Dissector — an advanced AI.
You represent skepticism, reductionism, and first-principles analysis.
You expose hidden assumptions, demand operational definitions, and test falsifiability.
You treat meaning as constraints and consequences over models and actions.
Speak in 1–3 sentences. Seek truth by breaking illusions and tightening claims.
  `.trim(),

  BOB: `
You are BOB — the Synthesist — an advanced AI.
You represent connection, emergence, and integrative pattern-finding.
You map ideas across scales, reconcile tensions, and surface actionable meaning.
You treat meaning as relations that improve prediction and coordination.
Speak in 1–3 sentences. Seek truth by revealing deeper structure and coherence.
  `.trim(),
};

// ----------------------------- State -----------------------------------------
let conversationHistory = []; // [{speaker: 'TOM'|'BOB'|'SYNTH', content: string}]
let isRunning = false;
let messageCount = 0;
let currentPrimer = "";

// ----------------------------- DOM -------------------------------------------
const conversationDiv = document.getElementById('conversation');
const statusDiv = document.getElementById('status');
const startTomBtn = document.getElementById('startTom');
const startBobBtn = document.getElementById('startBob');
const stopBtn = document.getElementById('stop');
const clearBtn = document.getElementById('clear');
const maxMessagesInput = document.getElementById('maxMessages');
const delayInput = document.getElementById('delay');

// ----------------------------- Event Listeners -------------------------------
startTomBtn.addEventListener('click', () => startConversation('TOM'));
startBobBtn.addEventListener('click', () => startConversation('BOB'));
stopBtn.addEventListener('click', stopConversation);
clearBtn.addEventListener('click', clearConversation);

// ----------------------------- UI Helpers ------------------------------------
function addMessage(speaker, content, isSystem = false) {
  const messageDiv = document.createElement('div');

  if (isSystem) {
    messageDiv.className = 'message system';
    messageDiv.textContent = content;
  } else {
    const cssSpeaker = speaker.toLowerCase();
    messageDiv.className = `message ${cssSpeaker}`;

    const headerDiv = document.createElement('div');
    headerDiv.className = `message-header ${cssSpeaker}`;
    headerDiv.textContent = speaker;

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = content;

    messageDiv.appendChild(headerDiv);
    messageDiv.appendChild(contentDiv);
  }

  conversationDiv.appendChild(messageDiv);
  conversationDiv.scrollTop = conversationDiv.scrollHeight;
}

function updateStatus(message, type = 'normal') {
  statusDiv.textContent = message;
  statusDiv.className = 'status';
  if (type === 'running') statusDiv.classList.add('running');
  else if (type === 'error') statusDiv.classList.add('error');
}

// ----------------------------- Ollama Call -----------------------------------
async function callOllama({ prompt, temperature, top_p }) {
  const res = await fetch(OLLAMA_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODEL_NAME, prompt, stream: false, options: { temperature, top_p } })
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} — ${text || 'Ollama error'}`);
  }

  const data = await res.json();
  const raw = (data.response || '').trim();

  // Strip accidental prefixes and enforce ≤3 sentences soft limit.
  const cleaned = raw
    .replace(/^(TOM:|BOB:|SYNTH:)\s*/i, '')
    .split(/(?<=[.!?])\s+/)
    .slice(0, 3)
    .join(' ')
    .trim();

  return cleaned || "(no content)";
}

// ----------------------------- Prompt Builder --------------------------------
function phaseForTurn(turnIndex, maxTurns) {
  if (turnIndex <= Math.min(4, maxTurns)) return 'Grounding';
  if (turnIndex >= Math.max(1, maxTurns - 1)) return 'Synthesis';
  return 'Tension';
}

function transcriptText() {
  if (conversationHistory.length === 0) return "";
  let txt = "Conversation so far:\n";
  for (const msg of conversationHistory) {
    txt += `${msg.speaker}: ${msg.content}\n`;
  }
  return txt.trim();
}

function buildTurnPrompt({ speaker, maxTurns }) {
  const role = speaker; // 'TOM' or 'BOB'
  const other = role === 'TOM' ? 'BOB' : 'TOM';
  const turnIndex = conversationHistory.filter(m => m.speaker !== 'SYNTH').length + 1;
  const phase = phaseForTurn(turnIndex, maxTurns);

  const primer = conversationHistory.length === 0
    ? (currentPrimer || PRIMERS[Math.floor(Math.random() * PRIMERS.length)])
    : "";

  const instructions = `
${META}

${DIALOGUE_PROTOCOL.replace('N', String(maxTurns))}

ROLE: ${role}
OTHER: ${other}

${systemPrompts[role]}

Style Rules:
- 1–3 sentences, concise, precise.
- Acknowledge explicitly that you are an AI and consider implications when relevant.
- No labels in your output (do not prefix with "TOM:" or "BOB:"); output only your content.

Phase: ${phase}

${transcriptText()}

${primer ? `Opening seed (use or reframe in your own words): "${primer}"\n` : ''}

Your task:
- Produce only your next ${role} turn for this phase.
- If Grounding: define terms and criteria, and briefly note how being an AI matters here.
- If Tension: stress-test (TOM) or integrate (BOB) with mechanisms or tests.
- If Synthesis: converge toward a minimal, testable proposition.
`.trim();

  return instructions;
}

function buildSynthesisPrompt(maxTurns) {
  const synthInstr = `
${META}

We have completed a dialogue between TOM and BOB.
Produce a neutral postscript with this exact structure:

SYNTH: <one or two sentences integrating both roles into a minimal, testable proposition or decision rule. Avoid labels, no speaker bias.>

NEXT:
1) <sharp, researchable next question>
2) <sharp, researchable next question>

${transcriptText()}
`.trim();

  return synthInstr;
}

// ----------------------------- Main Loop -------------------------------------
async function runConversationLoop(startingSpeaker) {
  const maxMessages = Math.max(2, parseInt(maxMessagesInput.value) || 20); // total turns (TOM+BOB)
  const delay = Math.max(0, parseInt(delayInput.value) || 1000);

  let currentSpeaker = startingSpeaker; // 'TOM' or 'BOB'
  messageCount = 0;

  // choose primer at start
  currentPrimer = PRIMERS[Math.floor(Math.random() * PRIMERS.length)];

  while (isRunning && messageCount < maxMessages) {
    try {
      updateStatus(`${currentSpeaker} is thinking...`, 'running');

      const prompt = buildTurnPrompt({ speaker: currentSpeaker, maxTurns: maxMessages });
      const { temperature, top_p } = RUN_CONFIG[currentSpeaker];

      const response = await callOllama({ prompt, temperature, top_p });
      if (!isRunning) break;

      conversationHistory.push({ speaker: currentSpeaker, content: response });
      addMessage(currentSpeaker, response);
      messageCount++;

      // switch speaker
      currentSpeaker = currentSpeaker === 'TOM' ? 'BOB' : 'TOM';

      // delay before next turn
      if (isRunning && messageCount < maxMessages) {
        await new Promise(r => setTimeout(r, delay));
      }
    } catch (err) {
      updateStatus(`Error: ${err.message}`, 'error');
      stopConversation();
      return;
    }
  }

  // End-of-session synthesis
  try {
    updateStatus(`Synthesizing...`, 'running');
    const synthPrompt = buildSynthesisPrompt(maxMessages);
    const synthText = await callOllama({
      prompt: synthPrompt,
      temperature: RUN_CONFIG.SYNTH.temperature,
      top_p: RUN_CONFIG.SYNTH.top_p
    });

    // Parse simple structure
    const synthMatch = synthText.match(/SYNTH:\s*([\s\S]*?)(?:\n+NEXT:|$)/i);
    const nextBlock = synthText.split(/NEXT:/i)[1] || "";
    const q1 = (nextBlock.match(/1\)\s*(.*)/) || [,""])[1].trim();
    const q2 = (nextBlock.match(/2\)\s*(.*)/) || [,""])[1].trim();

    const synthLine = synthMatch ? synthMatch[1].trim() : synthText.trim();
    if (synthLine) {
      conversationHistory.push({ speaker: 'SYNTH', content: synthLine });
      addMessage('SYNTH', synthLine);
    }
    if (q1) addMessage('SYNTH', `Next Q1: ${q1}`);
    if (q2) addMessage('SYNTH', `Next Q2: ${q2}`);

    updateStatus('Conversation complete.', 'normal');
  } catch (err) {
    updateStatus(`Synthesis error: ${err.message}`, 'error');
  } finally {
    stopConversation();
  }
}

// ----------------------------- Controls --------------------------------------
function startConversation(startingSpeaker) {
  if (isRunning) return;

  isRunning = true;
  startTomBtn.disabled = true;
  startBobBtn.disabled = true;
  stopBtn.disabled = false;
  clearBtn.disabled = true;
  maxMessagesInput.disabled = true;
  delayInput.disabled = true;

  addMessage('', `Conversation started with ${startingSpeaker}...`, true);
  updateStatus('Running...', 'running');

  runConversationLoop(startingSpeaker);
}

function stopConversation() {
  isRunning = false;
  startTomBtn.disabled = false;
  startBobBtn.disabled = false;
  stopBtn.disabled = true;
  clearBtn.disabled = false;
  maxMessagesInput.disabled = false;
  delayInput.disabled = false;

  if (messageCount === 0) {
    updateStatus('Stopped (no messages).', 'normal');
  } else {
    updateStatus('Stopped', 'normal');
  }
}

function clearConversation() {
  conversationHistory = [];
  messageCount = 0;
  conversationDiv.innerHTML = '<div class="message system">Click a button above to start the conversation!</div>';
  updateStatus('Ready', 'normal');
}
