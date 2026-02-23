import type {
  DataConnector,
  InsightSummary,
  MetricParams,
  Platform,
  PlatformMetric,
} from '@/lib/types'
import { generateMockTimeSeries, generateMockInsights } from '@/lib/utils/mock-data'

/**
 * AbstractSocialConnector provides shared logic for all social platform connectors.
 * Concrete connectors override fetchFromApi() with platform-specific API calls.
 * In development / unauthenticated state, mock data is returned automatically.
 */
export abstract class AbstractSocialConnector implements DataConnector {
  abstract platform: Platform

  async isAuthenticated(): Promise<boolean> {
    // Real implementation would check stored OAuth tokens
    return false
  }

  protected async fetchFromApi(_params: MetricParams): Promise<PlatformMetric[]> {
    // Concrete connectors override this with real API calls
    return []
  }

  async fetchMetrics(params: MetricParams): Promise<PlatformMetric[]> {
    const authed = await this.isAuthenticated()
    if (!authed) return generateMockTimeSeries(this.platform, params)
    return this.fetchFromApi(params)
  }

  async fetchHistorical(params: MetricParams): Promise<PlatformMetric[]> {
    return this.fetchMetrics(params)
  }

  async fetchInsights(): Promise<InsightSummary> {
    return generateMockInsights(this.platform)
  }
}
