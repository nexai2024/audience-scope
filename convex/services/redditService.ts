export interface RedditCommunity {
  name: string;
  displayName: string;
  description: string;
  subscribers: number;
  activeUsers: number;
  created: number;
  icon: string;
  banner: string;
  publicDescription: string;
  over18: boolean;
  url: string;
}

export interface RedditPost {
  id: string;
  title: string;
  author: string;
  subreddit: string;
  subreddit_subscribers: number;
  created_utc: number;
  score: number;
  num_comments: number;
  selftext: string;
  url: string;
  permalink: string;
  over_18: boolean;
}

export interface SearchOptions {
  query?: string;
  sort?: 'relevance' | 'activity' | 'size' | 'growth';
  limit?: number;
  includeOver18?: boolean;
}

export class RedditService {
  private baseUrl = 'https://www.reddit.com';
  private apiUrl = 'https://oauth.reddit.com';
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor() {
    // Initialize with app-only credentials if available
    this.initializeAuth();
  }

  private async initializeAuth() {
    const clientId = process.env.REDDIT_CLIENT_ID;
    const clientSecret = process.env.REDDIT_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      console.warn('Reddit API credentials not configured. Using public endpoints only.');
      return;
    }

    // Check if token is still valid
    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return;
    }

    try {
      const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

      const response = await fetch('https://www.reddit.com/api/v1/access_token', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${credentials}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'AudienceScope/1.0',
        },
        body: 'grant_type=client_credentials',
      });

      if (!response.ok) {
        throw new Error(`Reddit auth failed: ${response.status}`);
      }

      const data = await response.json();
      this.accessToken = data.access_token;
      // Set expiry to slightly before actual expiry to be safe
      this.tokenExpiry = Date.now() + (data.expires_in - 60) * 1000;
    } catch (error) {
      console.error('Reddit authentication failed:', error);
      // Continue with public endpoints only
    }
  }

  private async makeRequest(endpoint: string, useAuth: boolean = false): Promise<Response> {
    const url = useAuth && this.accessToken
      ? `${this.apiUrl}${endpoint}`
      : `${this.baseUrl}${endpoint}`;

    const headers: Record<string, string> = {
      'User-Agent': 'AudienceScope/1.0',
    };

    if (useAuth && this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    const response = await fetch(`${url}.json`, { headers });

    if (!response.ok) {
      throw new Error(`Reddit API error: ${response.status} ${response.statusText}`);
    }

    return response;
  }

  async searchCommunities(options: SearchOptions = {}): Promise<RedditCommunity[]> {
    await this.initializeAuth();

    const {
      query = '',
      sort = 'relevance',
      limit = 25,
      includeOver18 = false,
    } = options;

    try {
      // Use Reddit's subreddit search
      const searchParams = new URLSearchParams({
        q: query,
        sort,
        limit: limit.toString(),
        type: 'sr', // subreddit
      });

      const response = await this.makeRequest(`/search.json?${searchParams}`, false);
      const data = await response.json();

      const communities = data.data?.children || [];

      return communities
        .map((item: any) => {
          const community = item.data;
          return {
            name: community.display_name || community.name,
            displayName: community.title || community.display_name_prefixed,
            description: community.public_description || community.description,
            subscribers: community.subscribers || 0,
            activeUsers: community.active_user_count || community.accounts_active || 0,
            created: community.created_utc * 1000,
            icon: community.icon_img || community.community_icon || '',
            banner: community.banner_img || '',
            publicDescription: community.public_description || '',
            over18: community.over18 || false,
            url: `https://reddit.com${community.url}`,
          };
        })
        .filter((community: RedditCommunity) => includeOver18 || !community.over18)
        .map((community: RedditCommunity) => ({
          ...community,
          relevanceScore: this.calculateRelevanceScore(community, query),
        }));

    } catch (error) {
      console.error('Error searching Reddit communities:', error);
      throw new Error(`Failed to search Reddit communities: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getTopCommunities(limit: number = 50): Promise<RedditCommunity[]> {
    try {
      const response = await this.makeRequest(`/subreddits/default.json?limit=${limit}`, false);
      const data = await response.json();

      const communities = data.data?.children || [];

      return communities.map((item: any) => {
        const community = item.data;
        return {
          name: community.display_name || community.name,
          displayName: community.title || community.display_name_prefixed,
          description: community.public_description || community.description,
          subscribers: community.subscribers || 0,
          activeUsers: community.active_user_count || community.accounts_active || 0,
          created: community.created_utc * 1000,
          icon: community.icon_img || community.community_icon || '',
          banner: community.banner_img || '',
          publicDescription: community.public_description || '',
          over18: community.over18 || false,
          url: `https://reddit.com${community.url}`,
          relevanceScore: 1.0, // Default score for popular communities
        };
      });
    } catch (error) {
      console.error('Error getting top Reddit communities:', error);
      throw new Error(`Failed to get top Reddit communities: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getCommunityPosts(subreddit: string, limit: number = 25, sort: 'hot' | 'new' | 'top' = 'hot'): Promise<RedditPost[]> {
    try {
      const response = await this.makeRequest(`/r/${subreddit}/${sort}.json?limit=${limit}`, false);
      const data = await response.json();

      const posts = data.data?.children || [];

      return posts
        .map((item: any) => {
          const post = item.data;
          return {
            id: post.id,
            title: post.title,
            author: post.author,
            subreddit: post.subreddit,
            subreddit_subscribers: post.subreddit_subscribers || 0,
            created_utc: post.created_utc,
            score: post.score || 0,
            num_comments: post.num_comments || 0,
            selftext: post.selftext || '',
            url: post.url || '',
            permalink: `https://reddit.com${post.permalink}`,
            over_18: post.over_18 || false,
          };
        })
        .filter((post: RedditPost) => post.title && post.author !== '[deleted]');
    } catch (error) {
      console.error(`Error getting posts from r/${subreddit}:`, error);
      throw new Error(`Failed to get posts from r/${subreddit}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private calculateRelevanceScore(community: RedditCommunity, query: string): number {
    if (!query) return 0.5; // Default score for browsing

    const lowerQuery = query.toLowerCase();
    const lowerName = community.name.toLowerCase();
    const lowerDescription = community.description.toLowerCase();

    let score = 0;

    // Exact name match
    if (lowerName === lowerQuery) score += 1.0;
    // Name starts with query
    else if (lowerName.startsWith(lowerQuery)) score += 0.8;
    // Name contains query
    else if (lowerName.includes(lowerQuery)) score += 0.6;
    // Description contains query
    else if (lowerDescription.includes(lowerQuery)) score += 0.4;

    // Activity bonus
    const activityScore = Math.min(community.activeUsers / 10000, 1) * 0.2;
    score += activityScore;

    // Size bonus (diminishing returns)
    const sizeScore = Math.min(Math.log10(community.subscribers + 1) / 7, 1) * 0.3;
    score += sizeScore;

    return Math.min(score, 1.0);
  }

  async searchPosts(query: string, limit: number = 25): Promise<RedditPost[]> {
    try {
      const searchParams = new URLSearchParams({
        q: query,
        sort: 'relevance',
        t: 'month', // Search within last month
        limit: limit.toString(),
        type: 'link', // Both link and text posts
      });

      const response = await this.makeRequest(`/search.json?${searchParams}`, false);
      const data = await response.json();

      const posts = data.data?.children || [];

      return posts
        .map((item: any) => {
          const post = item.data;
          return {
            id: post.id,
            title: post.title,
            author: post.author,
            subreddit: post.subreddit,
            subreddit_subscribers: post.subreddit_subscribers || 0,
            created_utc: post.created_utc,
            score: post.score || 0,
            num_comments: post.num_comments || 0,
            selftext: post.selftext || '',
            url: post.url || '',
            permalink: `https://reddit.com${post.permalink}`,
            over_18: post.over_18 || false,
          };
        })
        .filter((post: RedditPost) => post.title && post.author !== '[deleted]');
    } catch (error) {
      console.error('Error searching Reddit posts:', error);
      throw new Error(`Failed to search Reddit posts: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Method to get community info by name
  async getCommunityInfo(subreddit: string): Promise<RedditCommunity | null> {
    try {
      const response = await this.makeRequest(`/r/${subreddit}/about.json`, false);
      const data = await response.json();

      if (data.kind !== 't5') return null; // Not a community

      const community = data.data;
      return {
        name: community.display_name || community.name,
        displayName: community.title || community.display_name_prefixed,
        description: community.public_description || community.description,
        subscribers: community.subscribers || 0,
        activeUsers: community.active_user_count || community.accounts_active || 0,
        created: community.created_utc * 1000,
        icon: community.icon_img || community.community_icon || '',
        banner: community.banner_img || '',
        publicDescription: community.public_description || '',
        over18: community.over18 || false,
        url: `https://reddit.com/r/${subreddit}`,
      };
    } catch (error) {
      console.error(`Error getting info for r/${subreddit}:`, error);
      return null;
    }
  }

  // Check if service is available
  isAvailable(): boolean {
    return true; // Reddit's public endpoints are always available
  }

  // Get rate limit info if authenticated
  getRateLimitInfo() {
    return {
      authenticated: !!this.accessToken,
      tokenExpires: this.tokenExpiry,
      publicOnly: !this.accessToken,
    };
  }
}