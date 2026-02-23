import { AbstractSocialConnector } from './base'

export class TikTokConnector extends AbstractSocialConnector {
  platform = 'tiktok' as const
  // Real impl: TikTok for Business API
  // POST /open_api/v1.3/report/integrated/get/ with dimensions and metrics
}
