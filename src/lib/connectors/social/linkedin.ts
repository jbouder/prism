import { AbstractSocialConnector } from './base'

export class LinkedInConnector extends AbstractSocialConnector {
  platform = 'linkedin' as const
  // Real impl: LinkedIn Marketing API
  // GET /v2/organizationalEntityShareStatistics?q=organizationalEntity&organizationalEntity=urn:li:organization:{id}
}
