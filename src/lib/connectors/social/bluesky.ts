import { AbstractSocialConnector } from './base'

export class BlueskyConnector extends AbstractSocialConnector {
  platform = 'bluesky' as const
  // Real impl: AT Protocol — https://atproto.com/lexicons/app-bsky
  // Uses app.bsky.feed.getAuthorFeed + engagement from like/repost counts
  // Note: No official ads/analytics API — engagement pulled from post-level data
}
