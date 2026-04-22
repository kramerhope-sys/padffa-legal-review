# ZoomInfo MicroApp

Welcome to your new ZoomInfo MicroApp! This template provides everything you need to build focused, AI-powered mini-applications that integrate seamlessly with ZI Chat.

## What are MicroApps?

MicroApps are focused mini-applications that offer users a more streamlined interface than traditional chat boxes for completing targeted tasks. By design, MicroApps maintain a very limited scope, concentrating on solving specific problems rather than attempting broad functionality. They're built to be easily implementable through intuitive development approaches, enabling both technical and non-technical users to create AI-powered tools that enhance productivity and workflow efficiency.

## MicroApp Rules

Before you start building, ensure your MicroApp follows these rules:

- ✅ Can only call existing ZI Chat tools and execute prompts
- ✅ Only consist of front-end (UI) code
- ❌ Cannot access external URLs, local storage, or cookies

If your plan doesn't fit these rules, you may need to build something larger than a MicroApp.

## Getting Started

There are two ways to create a new MicroApp. Use whichever fits your setup.

### Option A — ZI Chat (no registry access required)

Ask ZI Chat to create a new MicroApp for you. It will scaffold the project automatically, including a vendored copy of `micro-app-core` so no private registry access is needed.

```
"Create a new MicroApp called my-app"
```

Then install and run:

```bash
cd my-app
npm install
npm run dev
```

### Option B — npx (requires JFrog access)

If you have JFrog/Artifactory access configured, you can scaffold directly from the CLI:

```bash
npx create-zoominfo-micro-app my-app
cd my-app
npm install
npm run dev
```

If you need JFrog access, put in a ticket to get set up.

### Open in ZI Chat

Once the dev server is running:

- Navigate to ZI Chat and open MicroApps
- Find the MicroApp named **"localhost dev"** and click on it

You should now see your MicroApp running locally.

---

## Prerequisites

**Option A (ZI Chat):** No setup required — ZI Chat includes everything you need.

**Option B (npx):**
- [Node.js](https://nodejs.org/) (recommend using [nvm](https://github.com/nvm-sh/nvm))
- [Git](https://git-scm.com/)
- JFrog access (put in a ticket to get set up)
- [VS Code](https://code.visualstudio.com/) with the [Cline extension](https://marketplace.visualstudio.com/items?itemName=saoudrizwan.claude-dev) — optional but recommended

---

## Sharing with Teammates

**Anyone can clone and run your MicroApp** — they do not need JFrog access or ZI Chat.

If you created your project via ZI Chat, `vendor/micro-app-core/` is committed to your repo alongside your source code. A teammate just needs to clone and install:

```bash
git clone <your-repo>
cd my-app
npm install   # resolves micro-app-core from vendor/, everything else from public npm
npm run dev
```

No private registry, no special tooling required.

---

## Project Structure

```
your-micro-app/
├── src/
│   ├── app.tsx              # Bootstrap file (don't modify)
│   ├── Main.tsx             # Main entry point — put your code here
│   ├── Agents.tsx           # Example agent API usage
│   ├── Prompts.tsx          # Example prompt API usage
│   ├── Tools.tsx            # Example tool API usage
│   ├── ZoomInfoApi.tsx      # Example ZI API usage
│   ├── Snowflake.tsx        # Example Snowflake integration
│   ├── PadffaCompliance.tsx # PADFFA Compliance Review microapp
│   └── ...
├── vendor/
│   └── micro-app-core/      # Vendored framework (commit this — do not gitignore)
├── .clinerules/             # Cline/agent instructions
├── .server/
│   ├── data-store.yaml      # Pre-defined Postgres queries (if using Data Storage)
│   └── snowflake.yaml       # Pre-defined Snowflake queries (if using Snowflake)
├── dist/                    # Build output (created after npm run build)
├── node_modules/            # Dependencies (created after npm install)
├── index.html               # Entry HTML file
├── package.json             # Project manifest
├── package-lock.json        # Dependency lock file
├── version.json             # Framework version — used by ZI Chat to detect updates
├── PADFAA_README.md         # PADFFA Compliance microapp documentation
└── README.md                # This file
```

### Key files

- **`src/Main.tsx`** — This is where you build your MicroApp. The initial template contains a simple tabbed interface.
- **`src/Prompts.tsx`** — Shows how to call prompt-related APIs (sync and streaming). Remove when you start building.
- **`src/Agents.tsx`** — Shows how to call agent-related APIs (sync and async). Remove when you start building.
- **`src/Tools.tsx`** — Demonstrates how to interact with ZI Chat tools. Remove when you start building.
- **`src/ZoomInfoApi.tsx`** — Demonstrates how to interact with ZI internal APIs. Remove when you start building.
- **`src/app.tsx`** — Bootstrap file. Don't modify this.
- **`vendor/micro-app-core/`** — The compiled framework. Commit this to git so teammates can `npm install` without any registry access.

---

## PADFFA Compliance Review Microapp

This project includes a complete PADFFA Compliance Review microapp that allows legal teams to review Salesforce accounts flagged with compliance risks.

### Features
- Review net new accounts flagged with PADFFA compliance risks (Red/Yellow/Black)
- View detailed account context from Snowflake screening results
- Confirm or override compliance flags with audit trail
- Sync changes to both Salesforce and Snowflake

### Setup
See `PADFAA_README.md` for detailed setup instructions and usage guide.

### Database Requirements
- Access to `PRD_SALES.DATA_ACTIVATION.PADFAA_SCREENING_RESULTS` table
- `legal_padffa_reviews` table (created via `.server/padffa-schema.sql`)

---

## Development Workflow

### 1. Remove example code (optional)

If you want to start fresh, delete the example files and replace `Main.tsx`:

```bash
rm src/Prompts.tsx src/Tools.tsx src/Agents.tsx src/ZoomInfoApi.tsx
```

```tsx
// src/Main.tsx
export default function Main() {
  return <div>Hello World!</div>;
}
```

### 2. Use AI-assisted development

We recommend using Cline (or ZI Chat itself) to help build your MicroApp:

1. **Tell Cline what you want to build:**

   ```
   I would like to create an application that allows me to query Salesforce in both
   free text and as SOQL. When the query runs successfully I'd like to see the results
   in a grid. I would also like to be able to export this grid to CSV.
   ```

2. **Provide available tools:**
   Include the specific ZI Chat tools your MicroApp should use (get these from the Tools tab in your running MicroApp).

3. **Iterate and refine** until it meets your needs.

### 3. Key development tips

- **Use the MicroApp context:**

  ```tsx
  import { useMicroAppContext } from "@zoominfo-chat/micro-app-core";

  function MyComponent() {
    const { apiClient } = useMicroAppContext();
    // Use apiClient to call ZI Chat tools
  }
  ```

- **Test thoroughly:** Make sure to test all functionality including edge cases.
- **Use proper tool names:** Ensure you're using the correct full tool names (e.g., `zoominfo-salesforce-service-querySalesforce`).

---

## Available APIs

### Tools

```tsx
const { apiClient } = useMicroAppContext();

const result = await apiClient.callTool("tool-name", {
  // tool parameters
});
```

### Prompts

```tsx
// Streaming (preferred)
const subscription = apiClient.executePromptStream({ userPrompt: "..." }).subscribe({ ... });

// Sync
const response = await apiClient.executePromptSync({ userPrompt: "..." });
```

### Agents, Data Storage, Snowflake

See the example files in `src/` and the full API reference in `.clinerules/01-coding.md`.

---

## Testing Your MicroApp

1. **Run locally:**

   ```bash
   npm run dev
   ```

2. **Test in ZI Chat:** Open the "localhost dev" MicroApp, test all features and edge cases, verify tool integrations work correctly.

3. **Debug issues:** Use browser developer tools to inspect network requests and check the console for errors.

---

## Deployment

When you're ready to deploy:

1. **Build:**

   ```bash
   npm run build
   ```

2. **Package for upload:**
   - Find the output in the `dist/` folder
   - Compress the contents so that `index.html` is at the root of the zip
   - Upload the zip to ZI Chat

---

## Updating the Framework

If ZI Chat detects a newer version of `micro-app-core` is available, it will offer to update your project automatically. The update replaces `vendor/micro-app-core/` only — your source code is never touched.

After an update, refresh your lockfile:

```bash
npm install
```

If you created your project via npx and want to update manually:

```bash
npm update @zoominfo-chat/micro-app-core
```

---

## Getting Help

- **Slack:** `#zi-chat-microapps`
- **AI assistance:** Use ZI Chat itself to help debug issues or brainstorm features
- **Docs:** `.clinerules/01-coding.md` has the full API reference

---

## Best Practices

1. **Keep it focused:** MicroApps should solve specific problems, not be general-purpose applications
2. **Handle errors gracefully:** Provide helpful error messages to users
3. **Test thoroughly:** Verify all functionality before deploying
4. **Commit `vendor/`:** Never gitignore `vendor/micro-app-core/` — it's what makes the project self-contained for teammates
