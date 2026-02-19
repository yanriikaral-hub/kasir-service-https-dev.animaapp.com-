<instructions>
## 🚨 MANDATORY: CHANGELOG TRACKING 🚨

You MUST maintain this file to track your work across messages. This is NON-NEGOTIABLE.

---

## INSTRUCTIONS

- **MAX 5 lines** per entry - be concise but informative
- **Include file paths** of key files modified or discovered
- **Note patterns/conventions** found in the codebase
- **Sort entries by date** in DESCENDING order (most recent first)
- If this file gets corrupted, messy, or unsorted -> re-create it. 
- CRITICAL: Updating this file at the END of EVERY response is MANDATORY.
- CRITICAL: Keep this file under 300 lines. You are allowed to summarize, change the format, delete entries, etc., in order to keep it under the limit.

</instructions>

<changelog>
### [2026-02-19] — AI Config UI Implementation
- Created Textarea component (src/components/ui/textarea.tsx) for system prompt input
- Added AI Config section to Settings.tsx with provider selection (OpenAI/Gemini/Claude)
- Integrated AIConfig entity with useQuery/useMutation for database persistence
- Features: API key input with show/hide toggle, model name config, system prompt editor
- Next: Integrate real AI API calls in AIChat.tsx using stored AIConfig

### [2026-02-19] — Initial Project Audit
- Reviewed AIChat.tsx: AI feature currently uses mock responses, no real API integration
- Reviewed Settings.tsx: Store settings functional with database integration
- Identified missing: AI Config page for API key input, AI conversation persistence
- Status: Core features (Orders, Customers, Staff, Inventory, etc.) fully functional
</changelog>
