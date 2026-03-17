import { createFileRoute } from '@tanstack/react-router'

import {LinkedinIntegrationPage} from '../pages/LinkedinIntegrationPage.tsx'

export const Route = createFileRoute('/linkedin')({
  component: LinkedinIntegrationPage,
})
