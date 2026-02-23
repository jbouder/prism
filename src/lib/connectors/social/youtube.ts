import { AbstractSocialConnector } from './base'

export class YouTubeConnector extends AbstractSocialConnector {
  platform = 'youtube' as const
  // Real impl: YouTube Analytics API v2
  // GET /v2/reports?ids=channel==MINE&startDate=...&endDate=...&metrics=views,estimatedMinutesWatched,likes
}
