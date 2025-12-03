// Production monitoring and health check utilities

export interface HealthCheckResult {
  status: 'healthy' | 'degraded' | 'unhealthy';
  checks: {
    [key: string]: {
      status: 'pass' | 'warn' | 'fail';
      message?: string;
      duration?: number;
      metadata?: any;
    };
  };
  timestamp: string;
  duration: number;
}

export interface PerformanceMetrics {
  responseTime: number;
  errorRate: number;
  throughput: number;
  memoryUsage: number;
  cpuUsage: number;
}

export interface AlertConfig {
  enabled: boolean;
  threshold: number;
  window: number; // minutes
  channels: ('email' | 'slack' | 'webhook')[];
}

export class MonitoringService {
  private metrics: Map<string, number[]> = new Map();
  private alerts: Map<string, AlertConfig> = new Map();
  private healthChecks: Map<string, () => Promise<boolean>> = new Map();

  constructor() {
    this.setupDefaultAlerts();
    this.setupHealthChecks();
  }

  // Metric tracking
  trackMetric(name: string, value: number): void {
    if (!this.metrics.has(name)) {
      this.metrics.set(name, []);
    }

    const values = this.metrics.get(name)!;
    values.push(value);

    // Keep only last 1000 values to prevent memory leaks
    if (values.length > 1000) {
      values.shift();
    }

    // Check for alerts
    this.checkAlerts(name, value);
  }

  // Health check registration
  registerHealthCheck(name: string, checkFn: () => Promise<boolean>): void {
    this.healthChecks.set(name, checkFn);
  }

  // Comprehensive health check
  async performHealthCheck(): Promise<HealthCheckResult> {
    const startTime = performance.now();
    const checks: HealthCheckResult['checks'] = {};
    let overallStatus: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';

    // Check AI services
    checks.ai = await this.checkAIServices();

    // Check database connectivity
    checks.database = await this.checkDatabase();

    // Check external APIs
    checks.external_apis = await this.checkExternalAPIs();

    // Check system resources
    checks.system = this.checkSystemResources();

    // Calculate overall status
    const statuses = Object.values(checks).map(check => check.status);
    const hasFailures = statuses.some(status => status === 'fail');
    const hasWarnings = statuses.some(status => status === 'warn');

    if (hasFailures) {
      overallStatus = 'unhealthy';
    } else if (hasWarnings) {
      overallStatus = 'degraded';
    }

    const duration = performance.now() - startTime;

    return {
      status: overallStatus,
      checks,
      timestamp: new Date().toISOString(),
      duration,
    };
  }

  private async checkAIServices(): Promise<{ status: 'pass' | 'warn' | 'fail'; message?: string; duration?: number }> {
    const startTime = performance.now();

    try {
      const openaiAvailable = !!process.env.OPENAI_API_KEY;
      const anthropicAvailable = !!process.env.ANTHROPIC_API_KEY;

      if (!openaiAvailable && !anthropicAvailable) {
        return {
          status: 'fail',
          message: 'No AI services configured',
          duration: performance.now() - startTime,
        };
      }

      if (!openaiAvailable || !anthropicAvailable) {
        return {
          status: 'warn',
          message: 'Some AI services not configured',
          duration: performance.now() - startTime,
        };
      }

      return {
        status: 'pass',
        duration: performance.now() - startTime,
      };
    } catch (error) {
      return {
        status: 'fail',
        message: `AI service check failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        duration: performance.now() - startTime,
      };
    }
  }

  private async checkDatabase(): Promise<{ status: 'pass' | 'warn' | 'fail'; message?: string; duration?: number }> {
    const startTime = performance.now();

    try {
      // Check if Convex URL is configured
      const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
      if (!convexUrl) {
        return {
          status: 'fail',
          message: 'Convex URL not configured',
          duration: performance.now() - startTime,
        };
      }

      // In a real implementation, you'd ping the database here
      // For now, just check if the URL format looks correct
      if (convexUrl.includes('convex.cloud')) {
        return {
          status: 'pass',
          duration: performance.now() - startTime,
        };
      }

      return {
        status: 'warn',
        message: 'Unusual Convex URL format',
        duration: performance.now() - startTime,
      };
    } catch (error) {
      return {
        status: 'fail',
        message: `Database check failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        duration: performance.now() - startTime,
      };
    }
  }

  private async checkExternalAPIs(): Promise<{ status: 'pass' | 'warn' | 'fail'; message?: string; duration?: number }> {
    const startTime = performance.now();

    try {
      const redditConfigured = !!(process.env.REDDIT_CLIENT_ID && process.env.REDDIT_CLIENT_SECRET);

      if (!redditConfigured) {
        return {
          status: 'warn',
          message: 'Reddit API not configured - community discovery limited',
          duration: performance.now() - startTime,
        };
      }

      return {
        status: 'pass',
        duration: performance.now() - startTime,
      };
    } catch (error) {
      return {
        status: 'fail',
        message: `External API check failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        duration: performance.now() - startTime,
      };
    }
  }

  private checkSystemResources(): { status: 'pass' | 'warn' | 'fail'; message?: string; duration?: number; metadata?: any } {
    const startTime = performance.now();

    try {
      // Memory usage (simplified for browser environment)
      const memoryUsage = this.getMemoryUsage();

      // Performance timing
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const pageLoadTime = navigation ? navigation.loadEventEnd - navigation.loadEventStart : 0;

      const metadata = {
        memoryUsage,
        pageLoadTime,
        userAgent: navigator.userAgent,
        timestamp: Date.now(),
      };

      if (memoryUsage > 0.9) {
        return {
          status: 'fail',
          message: 'High memory usage detected',
          duration: performance.now() - startTime,
          metadata,
        };
      }

      if (memoryUsage > 0.7 || pageLoadTime > 5000) {
        return {
          status: 'warn',
          message: 'High memory or slow page load',
          duration: performance.now() - startTime,
          metadata,
        };
      }

      return {
        status: 'pass',
        duration: performance.now() - startTime,
        metadata,
      };
    } catch (error) {
      return {
        status: 'warn',
        message: `System resource check failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        duration: performance.now() - startTime,
      };
    }
  }

  private getMemoryUsage(): number {
    // Simplified memory usage calculation
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return memory.usedJSHeapSize / memory.jsHeapSizeLimit;
    }
    return 0;
  }

  // Performance metrics
  getMetrics(metricName: string, window: number = 100): { avg: number; min: number; max: number; count: number } {
    const values = this.metrics.get(metricName) || [];
    const recentValues = values.slice(-window);

    if (recentValues.length === 0) {
      return { avg: 0, min: 0, max: 0, count: 0 };
    }

    const sum = recentValues.reduce((a, b) => a + b, 0);
    return {
      avg: sum / recentValues.length,
      min: Math.min(...recentValues),
      max: Math.max(...recentValues),
      count: recentValues.length,
    };
  }

  // Alert management
  setupDefaultAlerts(): void {
    this.alerts.set('error_rate', {
      enabled: true,
      threshold: 0.05, // 5% error rate
      window: 5, // 5 minutes
      channels: ['email'],
    });

    this.alerts.set('response_time', {
      enabled: true,
      threshold: 5000, // 5 seconds
      window: 1, // 1 minute
      channels: ['email'],
    });

    this.alerts.set('memory_usage', {
      enabled: true,
      threshold: 0.8, // 80% memory usage
      window: 2, // 2 minutes
      channels: ['email'],
    });
  }

  setupHealthChecks(): void {
    this.registerHealthCheck('ai_services', async () => {
      const check = await this.checkAIServices();
      return check.status === 'pass';
    });

    this.registerHealthCheck('database', async () => {
      const check = await this.checkDatabase();
      return check.status === 'pass';
    });

    this.registerHealthCheck('external_apis', async () => {
      const check = await this.checkExternalAPIs();
      return check.status !== 'fail';
    });
  }

  private checkAlerts(metricName: string, value: number): void {
    const alert = this.alerts.get(metricName);
    if (!alert || !alert.enabled) return;

    const metrics = this.getMetrics(metricName, alert.window * 60); // Convert minutes to data points

    if (metrics.count > 0) {
      let shouldAlert = false;

      if (metricName === 'error_rate') {
        shouldAlert = metrics.avg > alert.threshold;
      } else if (metricName === 'response_time') {
        shouldAlert = metrics.avg > alert.threshold;
      } else if (metricName === 'memory_usage') {
        shouldAlert = metrics.max > alert.threshold;
      }

      if (shouldAlert) {
        this.sendAlert(metricName, metrics, alert);
      }
    }
  }

  private async sendAlert(metricName: string, metrics: any, config: AlertConfig): Promise<void> {
    const message = `Alert: ${metricName} exceeded threshold. Current: ${metrics.avg}, Threshold: ${config.threshold}`;

    console.warn('ALERT:', message);

    // In a production environment, you would send alerts to:
    // - Email services
    // - Slack channels
    // - Webhook endpoints
    // - Monitoring platforms like Sentry, DataDog, etc.
  }

  // Utility methods for common monitoring tasks
  trackAPICall(endpoint: string, duration: number, success: boolean): void {
    this.trackMetric(`api_${endpoint}_duration`, duration);
    this.trackMetric(`api_${endpoint}_success`, success ? 1 : 0);
    this.trackMetric(`api_${endpoint}_error`, success ? 0 : 1);
  }

  trackAIRequest(provider: string, model: string, duration: number, tokensUsed: number, success: boolean): void {
    this.trackMetric(`ai_${provider}_duration`, duration);
    this.trackMetric(`ai_${provider}_tokens`, tokensUsed);
    this.trackMetric(`ai_${provider}_success`, success ? 1 : 0);
  }

  trackUserAction(action: string): void {
    this.trackMetric(`user_action_${action}`, 1);
  }

  // Export metrics for external monitoring
  exportMetrics(): { [key: string]: any } {
    const exportData: { [key: string]: any } = {};

    for (const [metricName] of this.metrics) {
      const metrics = this.getMetrics(metricName);
      exportData[metricName] = metrics;
    }

    return exportData;
  }
}

// Global monitoring instance
export const monitoring = new MonitoringService();

// Performance monitoring wrapper
export function withMonitoring<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  name: string
): T {
  return (async (...args: Parameters<T>) => {
    const startTime = performance.now();
    let success = false;

    try {
      const result = await fn(...args);
      success = true;
      return result;
    } catch (error) {
      success = false;
      throw error;
    } finally {
      const duration = performance.now() - startTime;
      monitoring.trackMetric(`${name}_duration`, duration);
      monitoring.trackMetric(`${name}_success`, success ? 1 : 0);
    }
  }) as T;
}

// React hook for monitoring
export function useMonitoring() {
  const trackEvent = React.useCallback((name: string, value?: number) => {
    if (value !== undefined) {
      monitoring.trackMetric(name, value);
    } else {
      monitoring.trackMetric(name, 1);
    }
  }, []);

  const trackUserAction = React.useCallback((action: string) => {
    monitoring.trackUserAction(action);
  }, []);

  return {
    trackEvent,
    trackUserAction,
    healthCheck: monitoring.performHealthCheck.bind(monitoring),
    getMetrics: monitoring.getMetrics.bind(monitoring),
  };
}

export default monitoring;