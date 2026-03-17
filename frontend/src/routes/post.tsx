import { createFileRoute } from '@tanstack/react-router'

import {PostPage} from '../pages/PostPage.tsx'

export const Route = createFileRoute('/post')({
  component: PostPage,
})
