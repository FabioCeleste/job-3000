# Backend NestJS - Development Guidelines

## Project Overview

Backend API for LinkedIn Job Scraper & Analyzer. Built with **NestJS + Prisma**, using **SQLite** as database. API layer and integrates with:
- **puppeteer-core** (scraping via CDP)
- **Ollama** (AI analysis - `qwen3.5:9b` model)
- **Gmail API** (email drafts & sending)
- **whatsapp-web.js** (WhatsApp messaging)

---

## 🚀 Tech Stack

### Backend
- NestJS 10+ with TypeScript
- Prisma ORM (SQLite database)
- puppeteer-core (browser automation via CDP - connects to existing Chrome)
- Ollama API (local LLM via `qwen3.5:9b`)
- Gmail SDK (OAuth2 authentication)
- whatsapp-web.js (WhatsApp automation)

### Patterns
- Dependency Injection (@nestjs/common)
- Modular architecture
- DTOs with class-validator
- Guards & interceptors for auth
- Repository pattern with Prisma

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── scraper/          # Puppeteer scraping logic
│   │   ├── scraper.module.ts
│   │   ├── scraper.controller.ts
│   │   ├── scraper.service.ts
│   │   └── types/        # Scraped data interfaces
│   ├── analyzer/         # AI analysis service
│   │   ├── analyzer.module.ts
│   │   ├── analyzer.controller.ts
│   │   ├── analyzer.service.ts
│   │   └── prompts/      # Analysis prompts
│   ├── api/              # NestJS API routes
│   │   ├── jobs/         # Job links, emails, phones
│   │   └── scraping/     # Scraping status/endpoints
│   ├── emails/           # Email handling service
│   ├── whatsapp/         # WhatsApp messaging
│   ├── dto/              # Data Transfer Objects
│   ├── guards/           # Auth guards
│   └── main.ts           # Entry point
├── prisma/               # Shared database (if separate)
├── .env.example
├── .env.development
├── tsconfig.json
├── package.json
└── README.md
```

---

## 🗄️ Database Schema

### POST Entity
| Field      | Type           | Description                                                                                          |
|-----       |--              |-------------------------------------------------------------|
| id         | int            | Primary key (UUID or auto-increment)                                                                |
| author     | string         | Post author name                                                                                    |
| created_at | datetime       | Post creation timestamp                                                                             |
| content    | text           | Full post content                                                                                   |
| status     | enum           | `APPROVED` / `REJECTED` / `AWAITING_ANALYSIS`                                                      |
| decision_reason | string?   | IA's explanation for APPROVED (criteria met) or REJECTED (which criteria failed)                    |

### JOB Entity
| Field   | Type     | Description                                              |
|---------|----------|----------------------------------------------------------|
| id      | int/UUID | Primary key                                               |
| postId  | int/UUID | FK to POST                                                |
| type    | enum     | `EMAIL` / `LINK` / `PHONE`                                |
| stage   | enum     | `DRAFT` / `SENT` / `INTERVIEW_SCHEDULED` / `APPROVED`    |
| email   | string?  | Email address (if applicable)                             |
| link    | string?  | Application link (if applicable)                          |
| number  | string?  | Phone number (if applicable)                              |

---

## 🎯 Status Workflow

```
SCRAPING → AWAITING_ANALYSIS → (AI analyzes each post)
                                ↓
                    [APPROVED] | [REJECTED]
                                ↓ (if approved)
                        EMAIL/LINK/PHONE extraction
                                ↓
                            DRAFT → SENT → ... → APPROVED
```

**Endpoint references:**
- `POST /scraping/trigger` - Start scraping LinkedIn
- `GET /scraping/status` - Check scraping progress
- `POST /analyzer/analyze` - Manually trigger analysis
- `GET /analyzer/results/{postId}` - Get analysis results
- `POST /jobs/create-link` - Create job link record
- `POST /jobs/create-email` - Create email draft
- `POST /jobs/create-phone` - Create phone record
- `GET /jobs/:id` - Get job details
- `PATCH /jobs/:id/stage` - Update stage (draft → sent → approved)

---

## 🎨 AI Analysis Guidelines

### Context Isolation (CRITICAL)
- Each post MUST be analyzed in its **own isolated context**
- Never share context between analyses to prevent token accumulation
- Each analysis request should include only:
  - The post content
  - The approval criteria (reiterated each time)
  - No data from other posts

### Approval Criteria
A post is **APPROVED** if it meets ALL of the following:
1. The post announces a React or Fullstack (React + Node.js) job opening
2. The position is **remote**

If any criterion is not met, the post should be **REJECTED**.

### AI Response Format
```typescript
interface AiAnalysisResult {
  status: 'APPROVED' | 'REJECTED';
  decision_reason?: string; // Explanation stored in Post.decision_reason field
    - For APPROVED: "Meets all criteria: React position, Remote work"
    - For REJECTED: "Failed criteria: [specific criteria not met]"
  contactInfo?: {
    email?: string;
    link?: string;
    phone?: string;
    type?: 'EMAIL' | 'LINK' | 'PHONE';
  };
}
```

---

## 🔐 Security Requirements

### Never hardcode credentials
- All credentials must be in `.env` file
- Follow exact schema in `.env.example`:
```env
# LinkedIn Scraper
LINKEDIN_EMAIL=your_email
LINKEDIN_PASSWORD=your_password

# Ollama AI
OLLAMA_BASE_URL=http://localhost:11434

# Gmail API (OAuth2)
GMAIL_CLIENT_ID=your_client_id.apps.googleusercontent.com
GMAIL_CLIENT_SECRET=your_client_secret
GMAIL_REDIRECT_URI=http://localhost:3000/oauth/callback

# WhatsApp
WHATSAPP_SESSION_PATH=./sessions/my-session.json

# Database
DATABASE_URL=file:./prisma/data.db
```

### Environment Variables (.env)
- Use `.env.development` for local development
- Never commit `.env` to git (add to `.gitignore`)
- Use environment-specific files (`.env.development`, `.env.production`)
- Validate required env vars at startup with `config` package or custom validation

---

## 🧪 Common Patterns

### NestJS Service Pattern
```typescript
@Injectable()
export class AiAnalyzerService {
  constructor(
    private readonly ollamaClient: OllamaClient,
    @Inject('CONFIG') private config: ConfigService,
  ) {}

  async analyzePost(postContent: string): Promise<AiAnalysisResult> {
    // Each call is independent - no shared context
    const prompt = this.buildApprovalPrompt(postContent);

    const response = await this.ollamaClient.generate({
      model: 'qwen3.5:9b',
      prompt: prompt,
      temperature: 0.7,
      max_tokens: 1024,
    });

    return parseAiResponse(response.response);
  }

  private buildApprovalPrompt(content: string): string {
    return `Analyze this LinkedIn post for job opportunities:

${content.trim()}

Approval Criteria (ALL must be met):
1. React or Fullstack (React + Node.js) position
2. Remote work location

Respond with JSON:
{
  "status": "APPROVED" or "REJECTED",
  "reason": "explanation if rejected",
  "contactInfo": {
    "email": "...",
    "link": "...",
    "phone": "..."
  }
}`;
  }
}
```

### Prisma Service Setup

O `PrismaModule` é um módulo global (`@Global()`) que exporta o `PrismaService` para todos os módulos do NestJS.

**Importação automática:** O módulo é importado automaticamente via `app.module.ts` ou pode ser importado manualmente onde necessário:

```typescript
// Em AppModule ou modules específicos
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [PrismaModule], // opcional se já estiver como @Global()
})
export class AppModule {}

// Ou automaticamente (se @Global)
// Basta injetar onde precisar
```

**Injeção em qualquer service:**
```typescript
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SomeService {
  constructor(private readonly prisma: PrismaService) {}

  async findPosts() {
    const posts = await this.prisma.post.findMany();
    return posts;
  }
}
```

**Nota:** Como o módulo é `@Global()`, a injeção funciona em qualquer parte da aplicação sem necessidade de imports explícitos adicionais.

---

### Prisma Repository Pattern

## 🌐 Browser Strategy (CDP Mode)

### Why CDP instead of puppeteer.launch()
LinkedIn and other platforms detect headless browsers by fingerprint, missing APIs, and suspicious login patterns. Instead of automating login inside the script, we connect to an **already-running Chrome instance** where the user is manually logged in.

### How it works
1. User starts Chrome with `--remote-debugging-port=9222` flag using a dedicated shortcut or `.bat` script
2. User logs into LinkedIn manually (cookies persist across sessions via `--user-data-dir`)
3. NestJS connects to the running browser via `puppeteer.connect({ browserURL })`
4. Scraping runs in a new tab that inherits the authenticated session

### Windows Setup
- Chrome shortcut target:
  `"C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --user-data-dir="C:\ChromeDebugProfile"`
- Verify debug is active: `http://127.0.0.1:9222/json/version`
- Helper script: `start-debug-chrome.bat` at project root

### Critical Rules
- **NEVER use `browser.close()`** — use `browser.disconnect()` to avoid killing the user's Chrome
- **Always use `browser.newPage()`** to open a new tab, keeping existing tabs untouched
- **Always close the page after scraping** with `page.close()`
- The browser connection is managed as a singleton via `getBrowser()` private method

---

### Scraping Service Pattern
```typescript
@Injectable()
export class LinkedInScraperService implements OnModuleDestroy {
  private browser: Browser | null = null;

  constructor(private config: ConfigService) {}

  private async getBrowser(): Promise<Browser> {
    if (this.browser) return this.browser;

    this.browser = await puppeteer.connect({
      browserURL: this.config.get('CHROME_CDP_URL'),
      defaultViewport: null,
    });

    return this.browser;
  }

  async scrapePosts(): Promise<Post[]> {
    const browser = await this.getBrowser();
    const page = await browser.newPage();

    try {
      await page.goto('https://www.linkedin.com/feed/', {
        waitUntil: 'networkidle2',
        timeout: 30000,
      });

      // ... scraping logic
    } finally {
      await page.close(); // close tab only, never the browser
    }
  }

  async onModuleDestroy() {
    if (this.browser) {
      await this.browser.disconnect();
    }
  }
}
```

---

## 📋 DTOs & Validation

### Example DTOs
```typescript
// src/dto/CreateJobLinkDto.ts
import { IsString, IsOptional, IsUrl, IsEnum } from 'class-validator';

export class CreateJobLinkDto {
  @IsString()
  @IsOptional()
  postId: string;

  @IsOptional()
  @IsUrl()
  link?: string;

  @IsOptional()
  @IsEnum(Stage)
  stage?: Stage = 'DRAFT';
}

// src/dto/AnalyzePostDto.ts
export class AnalyzePostDto {
  @IsString()
  content: string;
}
```

### Guards
```typescript
@Injectable()
export class JwtAuthGuard extends BaseJwtAuthGuard {}

export class AdminGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const user = await this.verifyAdminToken();
    return !!user;
  }
}
```

---

## 🧪 Testing Guidelines

- Test each scraper iteration in isolation
- Mock Ollama calls for integration tests (use a test prompt/response)
- Validate AI analysis matches the approval criteria exactly
- Test edge cases: missing contact info, mixed job types, etc.
- Use Jest with ts-jest for TypeScript testing
- Coverage target: >80%

### Example Test
```typescript
describe('AiAnalyzerService', () => {
  let service: AiAnalyzerService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [AiAnalyzerService],
    }).compile();

    service = module.get<AiAnalyzerService>(AiAnalyzerService);
  });

  it('should reject non-React jobs', async () => {
    const postContent = 'Hiring Java Backend Engineer, Remote';
    const result = await service.analyzePost(postContent);
    expect(result.status).toBe('REJECTED');
  });
});
```

---

## 📝 Notes for Contributors

1. **Read the approval criteria carefully** - they are strict and must be checked for every post
2. **Never share AI context** between analyses - this is critical for performance (token limits)
3. **All variable names in English** - even if documentation/codebase has Portuguese examples
4. **Use TypeScript** - no JavaScript allowed in this project
5. **Follow NestJS conventions** - dependency injection, services, controllers, modules
6. **Keep database migrations in sync** with schema changes
7. **Handle puppeteer-core connection errors gracefully** - implement proper timeout, retry logic, and cleanup with `disconnect()`
8. **Monitor Ollama token usage** - cache frequent prompts if needed
9. **Register new modules in `@../app.module.ts`** - Always import any new module you create in the root `AppModule` imports array
10. **Always add Swagger documentation decorators to every new route** — when creating new controllers or endpoints, you MUST include:
    - `@ApiTags()` - group endpoints by feature/module
    - `@ApiOperation({ summary })` - describe the endpoint's purpose
    - `@ApiResponse({ status, description })` - document all possible responses (200, 400, 500, etc.)
    - `@ApiProperty()` on DTO fields — document input parameters with descriptions and examples
    - `@ApiBearerAuth()` if the endpoint requires authentication

---

## 🚀 Running the Backend

### Development
```bash
# Install dependencies
npm install

# Create environment file (copy from .env.example)
cp .env.example .env

# Start development server with hot-reload
npm run start:dev
```

### Production
```bash
# Build the project
npm run build

# Run production build
npm run start:prod
```

### Database
```bash
# Initialize Prisma
npx prisma generate

# Apply migrations
npx prisma migrate dev

# Reset database (testing)
npx prisma migrate reset
```

---

## 🔗 Frontend API Integration

The `service/` directory contains client-side fetch wrappers that frontend uses to communicate with this backend. These should follow RESTful conventions and handle error states properly.

---

## 📚 External Dependencies

| Package | Purpose | Notes |
|---------|---------|-------|
| `@nestjs/core` | NestJS runtime | Required for DI, modules |
| `prisma` | Type-safe ORM | SQLite database access |
| `puppeteer-core` | Browser automation | Connects to existing Chrome via CDP — does NOT bundle Chromium |
| `ollama` | AI client wrapper | Local LLM calls |
| `google-auth-library` | Gmail OAuth2 | Email drafts/sending |
| `whatsapp-web.js` | WhatsApp bot | Messaging contacts |

---

## 🛠️ Troubleshooting

### puppeteer-core issues (CDP mode)
- Connect to Chrome running with `--remote-debugging-port=9222`
- Verify browser is accessible at `http://127.0.0.1:9222/json/version`
- Handle connection timeouts with proper retries
- Check browser version compatibility
- Handle connection timeouts with proper retries

### Ollama not responding
- Verify Ollama is running: `ollama list`
- Check model is loaded: `ollama pull qwen3.5:9b`
- Increase timeout in client config

### Gmail OAuth errors
- Refresh tokens are short-lived - implement refresh logic
- Handle scope permissions carefully
- Use service account for server-side if needed

Aqui está a seção focada só no Swagger com padrões atuais:

text
---

## 📖 Swagger Documentation Standards

> Every controller and endpoint **must** be documented with Swagger decorators.  
> This project uses `@nestjs/swagger` **v7+** — follow the patterns below exactly.

---

### Controller setup

```typescript
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Jobs')           // groups endpoints in Swagger UI
@Controller('jobs')
export class JobController {}
```

---

### Endpoint decorators

Every route must have:

```typescript
@Get(':id')
@ApiOperation({ summary: 'Get job by ID' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiOkResponse({ type: JobResponseDto })
@ApiNotFoundResponse({ description: 'Job not found' })
async findOne(@Param('id') id: string): Promise<JobResponseDto> {}

@Post()
@ApiOperation({ summary: 'Create job' })
@ApiBody({ type: CreateJobDto })           // always use type:, never $ref manually
@ApiCreatedResponse({ type: JobResponseDto })
async create(@Body() dto: CreateJobDto): Promise<JobResponseDto> {}

@Put(':id')
@ApiOperation({ summary: 'Update job' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiBody({ type: CreateJobDto })
@ApiOkResponse({ type: JobResponseDto })
async update(@Param('id') id: string, @Body() dto: CreateJobDto): Promise<JobResponseDto> {}

@Delete(':id')
@ApiOperation({ summary: 'Delete job' })
@ApiParam({ name: 'id', type: Number, example: 1 })
@ApiOkResponse({ description: 'Job deleted' })
async remove(@Param('id') id: string) {}
```

---

### Query parameters

```typescript
@Get()
@ApiQuery({ name: 'stage', required: false, enum: JobStage })
@ApiQuery({ name: 'type',  required: false, enum: JobType })
@ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
@ApiQuery({ name: 'page',  required: false, type: Number, example: 0 })
async findAll(
  @Query('stage') stage?: string,
  @Query('limit') limit?: string,
) {}
```

---

### Response aliases (use these, not `@ApiResponse` generic)

| Decorator | Status |
|---|---|
| `@ApiOkResponse()` | 200 |
| `@ApiCreatedResponse()` | 201 |
| `@ApiBadRequestResponse()` | 400 |
| `@ApiNotFoundResponse()` | 404 |
| `@ApiUnauthorizedResponse()` | 401 |

---

### DTO documentation

Every DTO field must have `@ApiProperty()` or `@ApiPropertyOptional()`:

```typescript
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateJobDto {
  @ApiProperty({ example: 1, description: 'Post ID' })
  postId: number;

  @ApiProperty({ example: 'EMAIL', enum: ['EMAIL', 'LINK', 'PHONE'] })
  type: string;

  @ApiPropertyOptional({ example: 'contact@company.com' })
  email?: string;

  @ApiPropertyOptional({ example: 'https://apply.link.com' })
  link?: string;
}
```

---

### ❌ Anti-patterns (never use)

```typescript
// ❌ $ref manual — breaks schema, shows "string" in Swagger UI
@ApiBody({ schema: { $ref: '#/components/schemas/CreateJobDto' } })

// ❌ Generic @ApiResponse without type — no schema generated
@ApiResponse({ status: 200, description: 'OK' })

// ❌ @ApiProperty missing — fields show as "string" or don't appear
export class CreateJobDto {
  postId: number;   // ← invisible in Swagger
}
```

---

*Last updated: 2026-03-10*
