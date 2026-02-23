import type { DataConnector, Platform } from '@/lib/types'
import { FacebookConnector }  from './social/facebook'
import { InstagramConnector } from './social/instagram'
import { ThreadsConnector }   from './social/threads'
import { XConnector }         from './social/x'
import { LinkedInConnector }  from './social/linkedin'
import { TikTokConnector }    from './social/tiktok'
import { PinterestConnector } from './social/pinterest'
import { BlueskyConnector }   from './social/bluesky'
import { YouTubeConnector }   from './social/youtube'

const connectors: Record<Platform, DataConnector> = {
  facebook:  new FacebookConnector(),
  instagram: new InstagramConnector(),
  threads:   new ThreadsConnector(),
  x:         new XConnector(),
  linkedin:  new LinkedInConnector(),
  tiktok:    new TikTokConnector(),
  pinterest: new PinterestConnector(),
  bluesky:   new BlueskyConnector(),
  youtube:   new YouTubeConnector(),
}

export const ConnectorRegistry = {
  get(platform: Platform): DataConnector {
    return connectors[platform]
  },

  getAll(platforms: Platform[]): DataConnector[] {
    return platforms.map((p) => connectors[p])
  },
}
