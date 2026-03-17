# LinkedIn Job Scraper & Analyzer - Development Guidelines

## Project Overview

This is a React/Fullstack job scraper built with **React + Vite (frontend)** and **NestJS + Prisma (backend)**, using Puppeteer for scraping and Ollama (`qwen3.5:9b`) for local AI analysis.

---

## 🚀 Tech Stack

### Frontend
- React + Vite
- TanStack Query (server state)
- TanStack Router (routing)
- TanStack Store (client state)

### Backend
- NestJS + Prisma
- Puppeteer (scraping)
- Ollama — local AI via `qwen3.5:9b`

### Database
- SQLite

### Integrations
- Gmail API (email drafts & sending)
- whatsapp-web.js (WhatsApp messaging)
- Ollama (local LLM inference)

### Frontend Services (/service/)
- API integration layer for backend communication
- Fetch wrappers for NestJS endpoints
- Service modules organized by feature (jobs, emails, phones, links)

---

## ⚠️ Development Rules

### Code Language
- **All code must be written in English** (variable names, function names, comments, error messages)
- No exceptions to this rule

### Security Requirements
- **NEVER hardcode credentials** — always use `.env` file
- Credentials must follow the exact schema in `.env.example`:
  ```env
  LINKEDIN_EMAIL=your_email
  LINKEDIN_PASSWORD=your_password
  OLLAMA_BASE_URL=http://localhost:11434
  GMAIL_CLIENT_ID=
  GMAIL_CLIENT_SECRET=
  GMAIL_REDIRECT_URI=
  ```

### AI Analysis Guidelines

#### Context Isolation (CRITICAL)
- Each post MUST be analyzed in its **own isolated context**
- Never share context between analyses to prevent token accumulation
- Each analysis request should include only:
  - The post content
  - The approval criteria (reiterated each time)
  - No data from other posts

#### Approval Criteria
A post is **APPROVED** if it meets ALL of the following:
1. The post announces a React or Fullstack (React + Node.js) job opening
2. The position is **remote**
3. The required experience is **6 years or less**

If any criterion is not met, the post should be **REJECTED**.

---

## 📁 Project Structure

```
jobs-search-3000/
├── backend/
│   ├── src/
│   │   ├── scraper/          # Puppeteer scraping logic
│   │   ├── analyzer/         # AI analysis service
│   │   ├── api/              # NestJS API routes
│   │   └── prisma/           # Database schema & migrations
│   └── .env.example
├── frontend/
│   └── src/
│       ├── components/       # React components
│       ├── pages/            # Routes
│       └── store/            # TanStack Store state
├── prisma/                   # Shared database schema
└── README.md
```

---

## 🗄️ Database Schema

### POST
| Field      | Type    | Description                          |
|-----------|---------|--------------------------------------|
| id        | int     | Primary key                          |
| author    | string  | Post author                          |
| created_at | datetime| Post creation date                   |
| content   | text    | Full post content                    |
| status    | enum    | `APPROVED` / `REJECTED` / `AWAITING_ANALYSIS` |

### JOB
| Field   | Type     | Description                                              |
|---------|----------|----------------------------------------------------------|
| id      | int      | Primary key                                               |
| postId  | int      | FK to POST                                                |
| type    | enum     | `EMAIL` / `LINK` / `PHONE`                                |
| stage   | enum     | `DRAFT` / `SENT` / `INTERVIEW_SCHEDULED` / `APPROVED`    |
| email   | string?  | Email address (if applicable)                             |
| link    | string?  | Application link (if applicable)                          |
| number  | string?  | Phone number (if applicable)                              |

---

## 🎨 Screens/Features

1. **Dashboard** - Trigger scraping & AI analysis
2. **Phone Numbers** - List, WhatsApp QR code, message sender
3. **Links** - Direct application links
4. **Emails** - Gmail draft management + OAuth connection
5. **Jobs List** - Full post details with stage updater
6. **Jobs Kanban** - Visual kanban by application stage

---

## 🔧 Common Patterns

### NestJS Service Pattern
```typescript
// Example: Analyzer service
@Injectable()
export class AiAnalyzerService {
  async analyzePost(postContent: string): Promise<AnalysisResult> {
    // Each call is independent - no shared context
    const prompt = `Analyze this LinkedIn post for job opportunities:
${postContent}

Approval Criteria:
1. React or Fullstack (React + Node.js) position
2. Remote work
3. 6 years experience or less

Return: APPROVED or REJECTED with contact info extraction.`;

    const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen3.5:9b',
        prompt: prompt,
        stream: false,
      }),
    });

    const data = await response.json();
    return parseAiResponse(data.response);
  }
}
```

### Prisma Schema Usage
```typescript
// Always use enums for status/stage/type
const post = await prisma.post.upsert({
  where: { id: postId },
  update: { status: 'APPROVED' },
  create: {
    author: '...',
    content: '...',
    status: 'AWAITING_ANALYSIS',
  },
});
```

---

## 🧪 Testing Guidelines

- Test each scraper iteration in isolation
- Mock Ollama calls for integration tests (use a test prompt/response)
- Validate AI analysis matches the approval criteria exactly
- Test edge cases: missing contact info, mixed job types, etc.

---

## 🚦 Status Workflow

```
SCRAPING → AWAITING_ANALYSIS → (AI analyzes each post)
                                ↓
                    [APPROVED] | [REJECTED]
                                ↓ (if approved)
                        EMAIL/LINK/PHONE extraction
                                ↓
                            DRAFT → SENT → ... → APPROVED
```

---

## 📝 Notes for New Contributors

1. **Read the approval criteria carefully** - they are strict and must be checked for every post
2. **Never share AI context** between analyses - this is critical for performance
3. **All variable names in English** - even though documentation/variables may show Portuguese examples, implement everything in English
4. **Use TypeScript** - no JavaScript allowed in this project
5. **Follow NestJS conventions** - dependency injection, services, controllers, modules
6. **Register new modules in `@../app.module.ts`** - Always import any new module you create in the backend's root `AppModule` imports array
