import { AbstractSocialConnector } from './base'

export class PinterestConnector extends AbstractSocialConnector {
  platform = 'pinterest' as const
  // Real impl: Pinterest API v5
  // GET /v5/user_account/analytics?start_date=...&end_date=...&metric_types=IMPRESSION
}
