# Student Learning Assistant

## Current State
New project with empty Motoko backend and no frontend implementation.

## Requested Changes (Diff)

### Add
- AI-powered chat interface for students to ask questions on any subject
- Subject selector (Math, Science, History, Language, Art, Geography, etc.)
- Conversation history with follow-up question support
- Backend HTTP outcall to AI API for generating responses
- Encouraging, age-appropriate language in AI responses
- Sample welcome message and subject-specific prompts

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Select `http-outcalls` component for AI API integration
2. Generate Motoko backend with:
   - `askQuestion(subject: Text, question: Text, conversationHistory: [Message]) -> async Text` - sends question + history to AI API
   - Message type with role and content fields
   - System prompt that encourages simple, age-appropriate explanations
3. Frontend:
   - Subject selector tabs/pills (Math, Science, History, Language, Art, Geography, Other)
   - Chat window showing conversation history
   - Input field with send button
   - Welcome screen with subject-based starter prompts
   - Loading indicator while AI responds
   - Colorful, friendly UI with encouraging tone
