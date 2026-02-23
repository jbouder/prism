import { AbstractSocialConnector } from './base'

export class InstagramConnector extends AbstractSocialConnector {
  platform = 'instagram' as const
  // Real impl: Meta Graph API — same OAuth token as Facebook
  // GET /{ig-user-id}/insights?metric=reach,impressions&period=day
}
