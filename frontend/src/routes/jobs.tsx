import { createFileRoute } from '@tanstack/react-router'

import { JobsPage } from '../pages/JobsPage.tsx'

export const Route = createFileRoute('/jobs')({
  component: JobsPage,
})
