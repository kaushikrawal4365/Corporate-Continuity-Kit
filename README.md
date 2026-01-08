# Corporate Continuity Kit

**Your Personal Corporate Operating System**

A local-first, AI-powered web application that helps corporate professionals capture meetings, preserve work context, generate proof of work, and reduce communication risk.

## Features

### 📝 Meeting Mode (Flagship)
- Create meetings with titles, agendas, and stakeholders
- Capture notes via typing or voice input (Web Speech API)
- AI-powered processing to extract:
  - Decisions
  - Action Items (with owner assignments)
  - Open Questions
  - Risks / Follow-ups
  - Speaker Blocks (auto-grouped and editable)

### 🧠 Context Vault
- Daily log entries for preserving work context
- Weekly grouping and organization
- AI-generated weekly summaries with:
  - What progressed
  - What changed
  - What remains blocked
  - What matters next week

### 📊 Proof of Work Generator
- Transform meetings and logs into manager-ready status updates
- Impact-focused, professional phrasing
- Resume-safe toggle for achievement documentation
- Email-ready formatting

### 🛡️ Message Risk Guard
- Draft message analysis before sending
- AI identifies:
  - Tone risks (aggressive, passive-aggressive)
  - Ambiguity
  - Over-commitment
  - Political risks
- Safer rewritten versions maintaining original intent

## Tech Stack

- React 19 + TypeScript
- Vite 7
- Tailwind CSS 4
- React Router
- Lucide Icons
- Web Speech API
- OpenAI / Gemini AI (swappable)

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Configuration

### AI API Setup

1. Navigate to Settings in the app
2. Choose your AI provider (OpenAI or Gemini)
3. Enter your API key (stored locally only)
4. Save settings

Alternatively, create a `.env.local` file:
```env
VITE_AI_PROVIDER=openai
VITE_OPENAI_API_KEY=your_key_here
```

## Core Principles

- **Single-user only** - No collaboration features
- **Local-first** - All data in localStorage
- **No authentication** - No backend required
- **Fast & minimal** - Distraction-free UI
- **AI for thinking** - Not gimmicks

## Data Management

- **Export**: Download all data as JSON for backup
- **Import**: Restore from exported JSON file
- **Clear**: Delete all data (with confirmation)

## Browser Compatibility

- **Voice Input**: Chrome and Edge (Web Speech API)
- **All Features**: Modern browsers with localStorage support

## Privacy

- All data stored locally in your browser
- API keys never sent to our servers
- No tracking or analytics
- No account required

## Development

```bash
# Run development server
npm run dev

# Type checking
npm run build

# Lint
npm run lint
```

## Project Structure

```
src/
  ├── components/     # Reusable UI components
  │   ├── meeting/    # Meeting Mode components
  │   └── ui/         # Shared components (Button, Card, etc.)
  ├── pages/          # Main application pages
  ├── services/       # Business logic & APIs
  │   ├── ai.service.ts       # AI abstraction layer
  │   ├── storage.service.ts  # localStorage persistence
  │   └── speech.service.ts   # Web Speech API
  └── types/          # TypeScript type definitions
```

## AI Prompts

The application uses four specialized AI personas:

1. **Meeting Analyst** - Senior program manager analyzing meetings
2. **Context Synthesizer** - Delivery manager creating weekly summaries  
3. **Performance Narrator** - Communications specialist framing impact
4. **Risk Reviewer** - HR-aware advisor analyzing message safety

## License

MIT
