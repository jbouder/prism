import { AbstractSocialConnector } from './base'

export class ThreadsConnector extends AbstractSocialConnector {
  platform = 'threads' as const
  // Real impl: Meta Threads API — limited metrics (basic insights only)
  // GET /v1.0/{threads-user-id}/threads_insights
}
