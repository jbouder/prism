import { AbstractSocialConnector } from './base'

export class FacebookConnector extends AbstractSocialConnector {
  platform = 'facebook' as const
  // Real impl: Meta Graph API — https://developers.facebook.com/docs/graph-api
  // POST /v18.0/{page-id}/insights with metrics and period params
}
