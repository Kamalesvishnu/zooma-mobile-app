# Zooma: AI-Powered Visual Intelligence Platform

Zooma is an AI-powered Visual Intelligence Platform that converts user ideas, requirements, topics, business concepts, and project descriptions into professional, interactive diagrams and structured visual outputs.

Built with **Expo / React Native** on the frontend and **Fastify / Drizzle ORM / Better Auth** on the backend, Zooma enables users to login, generate structured diagrams using Gemini AI reasoning, drag and edit nodes dynamically, and export diagrams in multiple high-quality formats.

---

## 🚀 Key Features

* 🔐 **Authentication & Session Gate**: Secure login and registration powered by **Better Auth** with local credential encryption on mobile via SecureStore.
* 🤖 **AI Diagram Generation**: Instantly maps any prompt or idea into a visually structured representation utilizing backend Gemini AI layout algorithms.
* 🎨 **Interactive Diagram Editor**: Fully interactive canvas supporting real-time node dragging, custom label editing, and node deletion with dynamic SVG connector updates.
* 🗄️ **Database Persistence**: Automatic syncing of user projects to a PostgreSQL database (Neon), with a local fallback cache for offline usage.
* 📊 **Supported Diagram Types**:
  - **Mind Map**: Hierarchical radial layouts.
  - **ER Diagram**: Databases, relations, primary/foreign keys.
  - **Use Case Diagram**: Actors, boundaries, and use cases.
  - **Class Diagram**: Object-oriented structures with fields/methods.
  - **Flowchart**: Process paths and conditional branching.
  - **Test Case Diagram**: Structured tests, inputs, and expected outcomes.
  - **Business Process Diagram**: Workflows and swimlanes.
  - **Concept Map**: Multi-connected semantic networks.
* ⬇️ **Multi-Format Exports**: Export canvases instantly as high-resolution **PNG**, vector **SVG**, or shareable **PDF** documents.

---

## 🛠️ Technology Stack

### Frontend (Mobile App)
- **Framework**: Expo (React Native)
- **Navigation**: Expo Router (File-based routing)
- **UI Components**: Native CSS Interop, React Native Gesture Handler, Lucide Icons
- **Animation**: React Native Reanimated (version 4.1.0)
- **Storage**: Expo SecureStore
- **Drawing & SVG**: React Native SVG

### Backend (Server)
- **Runtime**: Node.js / Bun
- **Framework**: Fastify
- **Database ORM**: Drizzle ORM
- **Database Engine**: PostgreSQL (Neon Serverless / PGLite in-memory fallback)
- **Authentication**: Better Auth (with Expo redirect support)
- **AI Logic**: Gemini AI API

---

## 📦 Directory Structure

```
├── app/                  # Expo screen routes (auth, main tabs, diagram canvas)
├── assets/               # Static images, icons, and fonts
├── components/           # Reusable UI widgets (cards, floating tabs, list items)
├── constants/            # Zooma color tokens and layouts
├── contexts/             # Global state (DiagramContext for persistence)
├── utils/                # Custom helpers, polyfills, and clients
├── backend/              # Node.js Fastify server
│   ├── src/
│   │   ├── db/           # Drizzle schema definition and migrations
│   │   ├── routes/       # REST API endpoints (diagrams, auth, projects)
│   │   └── index.ts      # Server entrance point
│   ├── package.json      # Backend scripts and dependencies
│   └── tsconfig.json     # Backend compiler configuration
├── package.json          # Frontend dependencies
└── tsconfig.json         # Frontend compiler configuration
```

---

## 💻 Getting Started

### Prerequisites
- Node.js (v18+) or Bun
- Expo Go app on your mobile device (optional, for testing)

---

### Backend Setup

1. **Set your GitHub Package Registry Token**:
   Since the backend relies on `@specific-dev/framework` hosted on a private registry, export your `NPM_TOKEN`:
   ```bash
   # Windows PowerShell
   $env:NPM_TOKEN="your_github_read_packages_token"

   # macOS / Linux / Git Bash
   export NPM_TOKEN="your_github_read_packages_token"
   ```

2. **Install Dependencies**:
   ```bash
   cd backend
   npm install --legacy-peer-deps
   ```

3. **Configure Database**:
   Add a `DATABASE_URL` for PostgreSQL to your environment. (If not set, it defaults to an in-memory database).
   ```bash
   npm run db:push
   ```

4. **Start the Dev Server**:
   ```bash
   npm run dev
   ```

---

### Frontend Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start the Development Server**:
   ```bash
   npx expo start
   ```

3. **Run the Application**:
   - Press **a** to run on an Android Emulator.
   - Press **i** to run on an iOS Simulator.
   - Scan the QR code with the Expo Go app on iOS or Android to run on a physical device.

---

## 🖼️ Screenshots

| Login & Signup | Idea Generation Canvas | Mind Map & Dragging | Export Formats |
| :---: | :---: | :---: | :---: |
| Secure auth gating | Prompt to diagram layout | Interactive visual editing | SVG, PDF, PNG sharing |

---

## 📝 License
This project is licensed under the MIT License.
Made with 💙 for the Zooma platform.
