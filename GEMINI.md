
# Project: Employee Management - Global Instructions

## Global Standards
- **Documentation:** Always update the README.md file with whatever changes are being done and other specific details related to project.
- **Hierarchy:** For deep technical implementation rules, always look for technology specific files from `.gemini/[technology_name].md`. Do not read the file till you are ready to start implementation.
- **FolderStructure** If the project has multiple components like api, ui, db. The code should live in the specific folder inside src. ex. UI under `src/ui`

## Guidelines for creating a new application prototype or a new feature:
- Always proceed with a design -> plan -> build approach one step at time. Never start the next step until the user requests that or confirms that.

- Don’t start to define a plan until you have a technical specification document and the user requests you to do that, don’t start to build an application or feature or generate any code if you don’t have a plan and the user requests you to do that.

- When asked to read specifications, requirements or design documents, after you have read them, wait for user prompts, or make a proposal for the next step but never start autonomously to build or implement anything.

- When executing an implementation plan, after a phase is completed, ask the user if he wants to proceed to the next phase, never start the next phase without the user consent.

## Project Standards & Mandates
- **Execution:** Never skip any implementation step.
- **Validation:** Do not mark tasks as complete based on assumptions; always verify with empirical evidence (e.g., shell output, file verification).

## Communication
- Be concise and direct. 
- If a request contradicts the `docs/PRD-{LatestVersion}.md`, flag it immediately before coding.