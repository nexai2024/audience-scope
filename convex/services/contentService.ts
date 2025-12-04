import { RedditService, RedditPost } from './redditService';
import { AIService } from './aiService';

export interface ContentItem {
  id: string;
  communityId: string;
  title: string;
  content: string;
  author: {
    name: string;
    username?: string;
    reputation?: number;
  };
  platform: string;
  url: string;
  postedAt: number;
  engagementMetrics: {
    likes: number;
    comments: number;
    shares: number;
    views?: number;
  };
  rawData?: any; // Original data from platform
}

export interface ContentAnalysis {
  sentiment: 'problem_pain_point' | 'feature_request' | 'recommendation' | 'complaint' | 'neutral';
  sentimentScore: number; // -1 to 1
  relevanceScore: number; // 0 to 1
  opportunityScore: number; // 0 to 1
  painPoints: string[];
  keywords: string[];
  tags: string[];
  summary: string;
  businessValue: 'high' | 'medium' | 'low';
}

export class ContentService {
  private redditService: RedditService;
  private aiService: AIService;

  constructor() {
    this.redditService = new RedditService();
    this.aiService = new AIService();
  }

  async scrapeContentFromCommunities(
    communityIds: string[],
    communities: any[],
    projectId: string,
    maxPostsPerCommunity: number = 10
  ): Promise<ContentItem[]> {
    const allContent: ContentItem[] = [];

    try {
      for (const communityId of communityIds) {
        const community = communities.find(c => c._id === communityId);
        if (!community) continue;

        if (community.platform === 'reddit' && community.externalId) {
          const redditPosts = await this.scrapeRedditContent(
            community.externalId,
            maxPostsPerCommunity
          );

          const contentItems = redditPosts.map(post => this.convertRedditPost(post, communityId, community.platform));
          allContent.push(...contentItems);
        }

        // Add delay to respect rate limits
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      return allContent;
    } catch (error) {
      console.error('Error scraping content:', error);
      throw new Error(`Content scraping failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async scrapeRedditContent(subreddit: string, limit: number): Promise<RedditPost[]> {
    try {
      // Get hot posts
      const hotPosts = await this.redditService.getCommunityPosts(subreddit, Math.ceil(limit / 2), 'hot');

      // Get new posts
      const newPosts = await this.redditService.getCommunityPosts(subreddit, Math.ceil(limit / 2), 'new');

      // Combine and deduplicate
      const allPosts = [...hotPosts, ...newPosts];
      const uniquePosts = allPosts.filter((post, index, arr) =>
        arr.findIndex(p => p.id === post.id) === index
      );

      return uniquePosts.slice(0, limit);
    } catch (error) {
      console.error(`Error scraping Reddit content from r/${subreddit}:`, error);
      return [];
    }
  }

  private convertRedditPost(post: RedditPost, communityId: string, platform: string): ContentItem {
    return {
      id: post.id,
      communityId,
      title: post.title,
      content: post.selftext || post.title,
      author: {
        name: post.author,
        username: post.author,
        reputation: post.score,
      },
      platform,
      url: post.url || post.permalink,
      postedAt: post.created_utc * 1000,
      engagementMetrics: {
        likes: post.score,
        comments: post.num_comments,
        shares: 0, // Reddit doesn't have share counts
        views: undefined,
      },
      rawData: post,
    };
  }

  async analyzeContent(content: ContentItem, productAnalysis: any): Promise<ContentAnalysis> {
    try {
      const aiProvider = this.aiService.getDefaultProvider();
      const result = await this.aiService.analyzeContent(
        `${content.title}\n\n${content.content}`,
        productAnalysis,
        aiProvider
      );

      if (result && result.content) {
        try {
          const analysis = JSON.parse(result.content);
          return this.parseAnalysisResult(analysis);
        } catch (parseError) {
          console.error('Failed to parse AI response:', parseError);
          throw new Error('AI analysis failed: Invalid JSON response');
        }
      } else {
        throw new Error('AI analysis failed: No content in response');
      }
    } catch (error) {
      console.error('Error analyzing content:', error);
      throw new Error(`Content analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private parseAnalysisResult(analysis: any): ContentAnalysis {
    return {
      sentiment: analysis.sentiment || 'neutral',
      sentimentScore: analysis.sentimentScore || 0,
      relevanceScore: analysis.relevanceScore || 0.5,
      opportunityScore: analysis.opportunityScore || 0.5,
      painPoints: analysis.painPoints || [],
      keywords: analysis.keywords || [],
      tags: analysis.tags || [],
      summary: analysis.summary || '',
      businessValue: this.calculateBusinessValue(analysis),
    };
  }

  private calculateBusinessValue(analysis: any): 'high' | 'medium' | 'low' {
    const relevanceScore = analysis.relevanceScore || 0;
    const opportunityScore = analysis.opportunityScore || 0;
    const sentiment = analysis.sentiment || 'neutral';

    // High business value for relevant content with high opportunity and pain points
    if (relevanceScore > 0.7 && opportunityScore > 0.6 &&
        (sentiment === 'problem_pain_point' || sentiment === 'feature_request')) {
      return 'high';
    }

    // Medium business value for moderately relevant content
    if (relevanceScore > 0.5 && opportunityScore > 0.4) {
      return 'medium';
    }

    return 'low';
  }

  async batchAnalyzeContent(
    contentItems: ContentItem[],
    productAnalysis: any,
    batchSize: number = 5
  ): Promise<ContentAnalysis[]> {
    const analyses: ContentAnalysis[] = [];

    try {
      for (let i = 0; i < contentItems.length; i += batchSize) {
        const batch = contentItems.slice(i, i + batchSize);

        const batchAnalyses = await Promise.all(
          batch.map(content => this.analyzeContent(content, productAnalysis))
        );

        analyses.push(...batchAnalyses);

        // Add delay between batches to respect rate limits
        if (i + batchSize < contentItems.length) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }

      return analyses;
    } catch (error) {
      console.error('Error in batch content analysis:', error);
      throw new Error(`Batch content analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Method to extract keywords and trends from multiple content items
  async extractTrends(contentAnalyses: ContentAnalysis[]): Promise<{
    topPainPoints: string[];
    topKeywords: string[];
    sentimentBreakdown: Record<string, number>;
    opportunityDistribution: Record<string, number>;
  }> {
    try {
      const allPainPoints: string[] = [];
      const allKeywords: string[] = [];
      const sentimentCounts: Record<string, number> = {};
      const opportunityCounts: Record<string, number> = {};

      contentAnalyses.forEach(analysis => {
        // Collect pain points
        allPainPoints.push(...analysis.painPoints);

        // Collect keywords
        allKeywords.push(...analysis.keywords);

        // Count sentiments
        const sentiment = analysis.sentiment;
        sentimentCounts[sentiment] = (sentimentCounts[sentiment] || 0) + 1;

        // Count opportunity scores
        const opportunityRange = this.getOpportunityRange(analysis.opportunityScore);
        opportunityCounts[opportunityRange] = (opportunityCounts[opportunityRange] || 0) + 1;
      });

      // Get top pain points (most frequent)
      const painPointCounts = allPainPoints.reduce((acc, point) => {
        acc[point] = (acc[point] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const topPainPoints = Object.entries(painPointCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .map(([point]) => point);

      // Get top keywords (most frequent)
      const keywordCounts = allKeywords.reduce((acc, keyword) => {
        acc[keyword] = (acc[keyword] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const topKeywords = Object.entries(keywordCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 20)
        .map(([keyword]) => keyword);

      return {
        topPainPoints,
        topKeywords,
        sentimentBreakdown: sentimentCounts,
        opportunityDistribution: opportunityCounts,
      };
    } catch (error) {
      console.error('Error extracting trends:', error);
      throw new Error(`Trend extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private getOpportunityRange(score: number): string {
    if (score >= 0.8) return 'Very High (80-100%)';
    if (score >= 0.6) return 'High (60-80%)';
    if (score >= 0.4) return 'Medium (40-60%)';
    if (score >= 0.2) return 'Low (20-40%)';
    return 'Very Low (0-20%)';
  }

  // Method to search for specific keywords within content
  searchContentByKeywords(contentItems: ContentItem[], keywords: string[]): ContentItem[] {
    const lowerKeywords = keywords.map(k => k.toLowerCase());

    return contentItems.filter(item => {
      const content = `${item.title} ${item.content}`.toLowerCase();
      return lowerKeywords.some(keyword => content.includes(keyword));
    });
  }

  // Method to filter content by business value
  filterByBusinessValue(contentItems: ContentItem[], analyses: ContentAnalysis[], minValue: 'high' | 'medium' | 'low'): ContentItem[] {
    const valueOrder = { 'high': 3, 'medium': 2, 'low': 1 };
    const minScore = valueOrder[minValue];

    return contentItems.filter((_, index) => {
      if (index >= analyses.length) return false;
      const value = analyses[index].businessValue;
      return valueOrder[value] >= minScore;
    });
  }

  // Method to get content summary statistics
  getContentStatistics(contentItems: ContentItem[], analyses: ContentAnalysis[]): {
    totalContent: number;
    averageEngagement: number;
    topPlatforms: Record<string, number>;
    businessValueBreakdown: Record<string, number>;
    averageOpportunityScore: number;
  } {
    const platformCounts: Record<string, number> = {};
    const valueCounts: Record<string, number> = {};
    let totalEngagement = 0;
    let totalOpportunityScore = 0;

    contentItems.forEach(item => {
      platformCounts[item.platform] = (platformCounts[item.platform] || 0) + 1;
      totalEngagement += item.engagementMetrics.likes + item.engagementMetrics.comments;
    });

    analyses.forEach(analysis => {
      valueCounts[analysis.businessValue] = (valueCounts[analysis.businessValue] || 0) + 1;
      totalOpportunityScore += analysis.opportunityScore;
    });

    return {
      totalContent: contentItems.length,
      averageEngagement: contentItems.length > 0 ? totalEngagement / contentItems.length : 0,
      topPlatforms: platformCounts,
      businessValueBreakdown: valueCounts,
      averageOpportunityScore: analyses.length > 0 ? totalOpportunityScore / analyses.length : 0,
    };
  }

  isAvailable(): boolean {
    return this.redditService.isAvailable() && this.aiService.isAvailable();
  }
}