# Agent Guidelines for Jobs Search 3000 Frontend

This is a React + TypeScript + Vite frontend for a job search application.

## Project Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS v4
- **Routing**: TanStack Router
- **State**: React Query (TanStack Query)

## Build/Lint Commands

```bash
# Development server
npm run dev

# Production build (includes TypeScript check)
npm run build

# Lint with ESLint
npm run lint

# Preview production build
npm run preview
```

**Note**: No test runner is currently configured. Tests should be added using Vitest or Jest.

## Code Style Guidelines

### File Organization

```
src/
├── components/     # Reusable UI components (PascalCase.tsx)
├── pages/          # Route components (PascalCase.tsx)
├── lib/            # Utility functions (camelCase.ts)
└── assets/         # Static assets
```

### Naming Conventions

- **Components**: PascalCase (e.g., `Navigation.tsx`, `JobsPage.tsx`)
- **Functions/Variables**: camelCase (e.g., `useLocation`, `currentRoute`)
- **Files**: Match default export name
- **Props Interfaces**: Define inline or use type annotations

### Imports

- Group imports: React/libs first, then internal
- Use named exports for all components
- Import React hooks explicitly from 'react'

### Component Patterns

```tsx
// Use function declarations for components
export function ComponentName() {
  return <div>...</div>
}

// Destructure props in parameter
function NavButton({ children, to, isActive }: Props) { }

// Use TanStack Router hooks
import { useLocation, Link } from '@tanstack/react-router'
```

### Styling with Tailwind

- Use the `cn()` utility from `src/lib/cn.ts` for conditional classes:
  ```tsx
  import { cn } from '../lib/cn'
  className={cn('base-class', condition && 'conditional-class')}
  ```
- Follow mobile-first approach
- Use Tailwind's utility classes exclusively

### TypeScript

- Strict mode enabled
- Use explicit return types when not inferrable
- Prefer `type` over `interface` for prop definitions
- Use non-null assertion (`!`) sparingly and only when safe

### Error Handling

- Handle null/undefined with optional chaining (`?.`)
- Use early returns for guard clauses
- Throw descriptive errors for invariant violations

### Git

- Never commit secrets or credentials
- Don't commit unless explicitly asked
- Follow existing commit message patterns

## Common Tasks

- **Add new page**: Create in `src/pages/`, add to router config
- **Add component**: Create in `src/components/`, use named export
- **Add utility**: Create in `src/lib/`, use named export

## Dependencies

Key libraries to be aware of:
- `@tanstack/react-router` - File-based routing
- `@tanstack/react-query` - Server state management
- `clsx` - Class name utilities


## Design System & Color Scheme

### Theme
Dark theme only. Base: `slate-900` / `zinc-900` / `slate-950` gradients.

### Color Palette

| Role         | Colors Used                                      |
|--------------|--------------------------------------------------|
| Background   | `slate-900`, `zinc-900`, `slate-950` (gradient)  |
| Surface      | `slate-800/50`, `slate-900/70`, `slate-800/30`   |
| Border       | `slate-700/60`, `slate-700/40`                   |
| Text primary | `white`                                          |
| Text muted   | `slate-400`, `slate-500`                         |
| Primary      | `blue-500` → `cyan-500` (gradient)               |
| Success      | `emerald-400`, `emerald-600` → `teal-600`        |
| Action blue  | `blue-600` → `cyan-600` (gradient)               |
| Status active| `emerald-400` with `emerald-400/10` bg           |

### Component Conventions
- Cards: `rounded-2xl`, `backdrop-blur-xl`, `border border-slate-700/60`
- Buttons: `rounded-xl`, hover changes `border` color + faint bg tint matching accent
- Icon containers: `rounded-xl` or `rounded-2xl` with colored gradient bg + matching shadow (e.g. `shadow-blue-500/20`)
- Badges/pills: `rounded-full`, colored text + `color/10` bg + `color/20` border
- Section labels: `text-xs font-semibold uppercase tracking-widest text-slate-500`
- Font mono used for paths/technical values
- Hover icons: `group-hover:scale-110 transition-transform duration-200`

## Services Layer (Axios + React Query)

This section defines the standard pattern for creating data-fetching services
using Axios and TanStack Query.

### File Organization

```
src/
├── services/        # API service functions (camelCase.ts)
│   ├── api.ts       # Axios instance (singleton)
│   ├── jobsService.ts
│   └── authService.ts
├── hooks/           # React Query custom hooks (camelCase.ts)
│   ├── useJobs.ts
│   └── useAuth.ts
└── types/           # Shared TypeScript types (camelCase.ts)
    └── job.ts
```

### Axios Instance

Create a single shared Axios instance in `src/services/api.ts`:

```ts
// src/services/api.ts
import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Centralized error handling (e.g. 401 redirect)
    if (error.response?.status === 401) {
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)
```

### Service Functions

Service files contain **pure async functions** — no React, no hooks. They
receive parameters and return typed data.

```ts
// src/services/jobsService.ts
import { api } from './api'
import type { Job, JobFilters, PaginatedResponse } from '../types/job'

export async function fetchJobs(filters: JobFilters): Promise<PaginatedResponse<Job>> {
  const { data } = await api.get('/jobs', { params: filters })
  return data
}

export async function fetchJobById(id: string): Promise<Job> {
  const { data } = await api.get(`/jobs/${id}`)
  return data
}

export async function createJob(payload: Omit<Job, 'id'>): Promise<Job> {
  const { data } = await api.post('/jobs', payload)
  return data
}

export async function updateJob(id: string, payload: Partial<Job>): Promise<Job> {
  const { data } = await api.patch(`/jobs/${id}`, payload)
  return data
}

export async function deleteJob(id: string): Promise<void> {
  await api.delete(`/jobs/${id}`)
}
```

### Query Key Factory

Define query keys in a centralized factory alongside the service to avoid
string duplication and enable precise cache invalidation.

```ts
// src/services/jobsService.ts (continued)
export const jobKeys = {
  all: ['jobs'] as const,
  lists: () => [...jobKeys.all, 'list'] as const,
  list: (filters: JobFilters) => [...jobKeys.lists(), filters] as const,
  details: () => [...jobKeys.all, 'detail'] as const,
  detail: (id: string) => [...jobKeys.details(), id] as const,
}
```

### React Query Hooks

Wrap service calls in custom hooks inside `src/hooks/`. Each hook covers one
responsibility: query, mutation, or infinite scroll.

```ts
// src/hooks/useJobs.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchJobs,
  fetchJobById,
  createJob,
  deleteJob,
  jobKeys,
} from '../services/jobsService'
import type { JobFilters } from '../types/job'

// --- Queries ---

export function useJobs(filters: JobFilters) {
  return useQuery({
    queryKey: jobKeys.list(filters),
    queryFn: () => fetchJobs(filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

export function useJob(id: string) {
  return useQuery({
    queryKey: jobKeys.detail(id),
    queryFn: () => fetchJobById(id),
    enabled: !!id,
  })
}

// --- Mutations ---

export function useCreateJob() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createJob,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jobKeys.lists() })
    },
  })
}

export function useDeleteJob() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteJob,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jobKeys.lists() })
    },
  })
}
```

### Usage in Components

Consume hooks directly in page/component files. Never call service functions
directly from components.

```tsx
// src/pages/JobsPage.tsx
import { useJobs, useDeleteJob } from '../hooks/useJobs'

export function JobsPage() {
  const { data, isLoading, isError } = useJobs({ status: 'open' })
  const deleteJob = useDeleteJob()

  if (isLoading) return <Spinner />
  if (isError) return <ErrorMessage />

  return (
    <ul>
      {data?.items.map((job) => (
        <li key={job.id}>
          {job.title}
          <button
            onClick={() => deleteJob.mutate(job.id)}
            disabled={deleteJob.isPending}
          >
            Delete
          </button>
        </li>
      ))}
    </ul>
  )
}
```

### Rules & Best Practices

- **Never** import `api.ts` directly inside components — always go through a service hook
- **Always** type the return of service functions explicitly
- **Always** define query keys using the factory pattern — never inline strings
- **Prefer** `invalidateQueries` over manual cache updates unless optimistic UI is required
- Use `staleTime` to avoid unnecessary refetches on navigation
- Use `enabled: !!param` to prevent queries from firing before required data is available
- Mutations should live in the same hook file as their related queries for cohesion


### PRISMA SCHEMA
```
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client"
  output   = "../src/generated"
  moduleFormat = "cjs"
}

datasource db {
  provider = "sqlite"
}

enum PostStatus {
  AWAITING_ANALYSIS
  APPROVED
  REJECTED
}

enum JobType {
  EMAIL
  LINK
  PHONE
}

enum JobStage {
  DRAFT
  SENT
  INTERVIEW_SCHEDULED
  APPROVED
}

model Post {
  id             Int      @id @default(autoincrement())
  author         String
  createdAt      DateTime @default(now())
  content        String
  status         PostStatus @default(AWAITING_ANALYSIS)
  decisionReason String? 
  postId         String
  postUrl        String

  jobs           Job[]
}

model Job {
  id       Int      @id @default(autoincrement())
  postId   Int
  type     JobType
  stage    JobStage @default(DRAFT)
  email    String?
  link     String?
  number   String?

  post Post @relation(fields: [postId], references: [id])
}

```