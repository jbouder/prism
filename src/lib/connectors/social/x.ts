import { AbstractSocialConnector } from './base'

export class XConnector extends AbstractSocialConnector {
  platform = 'x' as const
  // Real impl: Twitter API v2 — https://developer.twitter.com/en/docs/twitter-api
  // GET /2/users/:id/tweets with tweet.fields=public_metrics
}
