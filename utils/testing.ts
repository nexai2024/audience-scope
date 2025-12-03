// Testing utilities and mock data for comprehensive application testing

export interface TestUser {
  id: string;
  email: string;
  name: string;
  clerkId: string;
}

export interface TestProject {
  _id: string;
  name: string;
  description: string;
  userId: string;
  createdAt: number;
  status: string;
}

export interface TestPersona {
  _id: string;
  name: string;
  description: string;
  projectId: string;
  demographics: any;
  painPoints: string[];
  goals: string[];
}

// Mock test data
export const TEST_DATA = {
  users: [
    {
      id: 'test-user-1',
      email: 'test@example.com',
      name: 'Test User',
      clerkId: 'clerk-test-1',
    },
    {
      id: 'test-user-2',
      email: 'admin@example.com',
      name: 'Admin User',
      clerkId: 'clerk-test-2',
    },
  ] as TestUser[],

  projects: [
    {
      _id: 'test-project-1',
      name: 'Remote Team Collaboration Tool',
      description: 'A project management tool that helps remote teams collaborate effectively with real-time updates, task tracking, and integrated communication features. Designed for distributed teams working across different time zones.',
      userId: 'test-user-1',
      createdAt: Date.now() - 86400000, // 1 day ago
      status: 'active',
    },
    {
      _id: 'test-project-2',
      name: 'AI Fitness Coach',
      description: 'A fitness tracking app that uses AI to create personalized workout plans and nutrition recommendations based on user goals, preferences, and fitness level. Includes progress tracking and motivational features.',
      userId: 'test-user-1',
      createdAt: Date.now() - 172800000, // 2 days ago
      status: 'active',
    },
  ] as TestProject[],

  personas: [
    {
      _id: 'test-persona-1',
      name: 'Sarah Chen - Remote Team Manager',
      description: '35-year-old software development manager at a mid-sized tech company. Manages a team of 12 developers across 5 different time zones. Struggles with coordinating tasks and maintaining team cohesion.',
      projectId: 'test-project-1',
      demographics: {
        age: '30-40',
        location: 'San Francisco, CA',
        industry: 'Technology',
        role: 'Engineering Manager',
        experience: '8-10 years',
      },
      painPoints: [
        'Difficulty scheduling meetings across time zones',
        'Team members feel disconnected',
        'Hard to track project progress in real-time',
        'Communication delays causing missed deadlines',
      ],
      goals: [
        'Improve team productivity by 30%',
        'Reduce meeting overhead',
        'Better work-life balance for team members',
        'Increase project visibility for stakeholders',
      ],
    },
    {
      _id: 'test-persona-2',
      name: 'Michael Rodriguez - Freelance Developer',
      description: '28-year-old full-stack developer who works with multiple clients simultaneously. Needs better tools to manage projects, track time, and collaborate with different teams.',
      projectId: 'test-project-1',
      demographics: {
        age: '25-30',
        location: 'Austin, TX',
        industry: 'Technology/Freelance',
        role: 'Software Developer',
        experience: '4-6 years',
      },
      painPoints: [
        'Juggling multiple client projects is overwhelming',
        'Difficult to track billable hours accurately',
        'Clients want real-time progress updates',
        'Inconsistent communication across projects',
      ],
      goals: [
        'Streamline project management workflow',
        'Improve client satisfaction and retention',
        'Increase hourly billing rate',
        'Better work-life integration',
      ],
    },
  ] as TestPersona[],

  communities: [
    {
      _id: 'test-community-1',
      name: 'remote_work',
      displayName: 'r/remote_work',
      platform: 'reddit',
      subscriberCount: 250000,
      description: 'Discussion about remote work, telecommuting, and distributed teams',
      keywords: ['remote', 'telecommuting', 'distributed', 'work from home'],
      relevanceScore: 0.9,
      projectId: 'test-project-1',
    },
    {
      _id: 'test-community-2',
      name: 'projectmanagement',
      displayName: 'r/projectmanagement',
      platform: 'reddit',
      subscriberCount: 180000,
      description: 'Everything project management - tools, methodologies, and career advice',
      keywords: ['project management', 'agile', 'scrum', 'productivity'],
      relevanceScore: 0.85,
      projectId: 'test-project-1',
    },
  ],

  posts: [
    {
      _id: 'test-post-1',
      title: 'Looking for better tools to manage my remote team across 5 time zones',
      content: 'I manage a team of 12 developers spread across 5 time zones. Our current tools are not cutting it - scheduling is a nightmare, and I feel like the team is getting more disconnected. What tools do you use for remote team management?',
      author: { name: 'RemoteManager', username: 'remote_mgr_2024', reputation: 1250 },
      platform: 'reddit',
      url: 'https://reddit.com/r/remote_work/comments/abc123',
      sentiment: 'problem_pain_point',
      sentimentScore: 0.8,
      relevanceScore: 0.9,
      opportunityScore: 85,
      tags: ['management', 'tools', 'collaboration'],
      keywords: ['remote', 'team management', 'scheduling', 'collaboration'],
      engagementMetrics: { likes: 45, comments: 23, shares: 5 },
      postedAt: Date.now() - 3600000, // 1 hour ago
      scrapedAt: Date.now() - 1800000, // 30 minutes ago
      analyzedAt: Date.now() - 900000, // 15 minutes ago
      status: 'analyzed',
      communityId: 'test-community-1',
      projectId: 'test-project-1',
    },
    {
      _id: 'test-post-2',
      title: 'Freelancers: How do you manage multiple client projects efficiently?',
      content: 'I\'m currently juggling 4 different client projects and it\'s becoming overwhelming. I\'m looking for a better system to track tasks, deadlines, and communicate with each client. What\'s your workflow like?',
      author: { name: 'FreelanceDev', username: 'freelance_dev_99', reputation: 890 },
      platform: 'reddit',
      url: 'https://reddit.com/r/freelance/comments/def456',
      sentiment: 'problem_pain_point',
      sentimentScore: 0.7,
      relevanceScore: 0.85,
      opportunityScore: 78,
      tags: ['freelance', 'productivity', 'client management'],
      keywords: ['freelance', 'multiple projects', 'client management', 'productivity'],
      engagementMetrics: { likes: 32, comments: 18, shares: 3 },
      postedAt: Date.now() - 7200000, // 2 hours ago
      scrapedAt: Date.now() - 3600000, // 1 hour ago
      analyzedAt: Date.now() - 1800000, // 30 minutes ago
      status: 'analyzed',
      communityId: 'test-community-1',
      projectId: 'test-project-1',
    },
  ],
};

// Test scenarios
export const TEST_SCENARIOS = {
  // Happy path scenarios
  createProjectSuccess: {
    name: 'Project Collaboration Tool',
    description: 'A comprehensive project management platform for distributed teams with real-time collaboration features.',
    expectedOutcome: 'Project created successfully with AI analysis',
  },

  generatePersonasSuccess: {
    projectId: 'test-project-1',
    productDescription: 'AI-powered fitness coaching app with personalized workout plans',
    expectedOutcome: '3-5 detailed personas generated',
  },

  findCommunitiesSuccess: {
    projectId: 'test-project-1',
    keywords: ['project management', 'collaboration', 'remote work'],
    expectedOutcome: '10-15 relevant communities found',
  },

  analyzeContentSuccess: {
    communityIds: ['test-community-1', 'test-community-2'],
    expectedOutcome: 'Posts analyzed with sentiment and opportunity scores',
  },

  // Error scenarios
  createProjectFailure: {
    name: '', // Empty name should fail validation
    description: '', // Empty description should fail validation
    expectedError: 'Project name and description are required',
  },

  generatePersonasFailure: {
    projectId: 'invalid-project-id',
    expectedError: 'Project not found',
  },

  networkTimeoutFailure: {
    scenario: 'simulate network timeout',
    expectedError: 'Network timeout occurred',
  },

  aiServiceUnavailable: {
    scenario: 'simulate AI service down',
    expectedError: 'AI service temporarily unavailable',
  },

  // Edge cases
  veryLongDescription: {
    name: 'Test Project',
    description: 'A'.repeat(2500), // Exceeds 2000 character limit
    expectedError: 'Description must be less than 2000 characters',
  },

  specialCharactersInName: {
    name: 'Test <script>alert("xss")</script> Project',
    description: 'Valid description',
    expectedOutcome: 'Special characters sanitized',
  },
};

// Test utilities
export class TestUtils {
  static createMockUser(overrides: Partial<TestUser> = {}): TestUser {
    return {
      ...TEST_DATA.users[0],
      ...overrides,
    };
  }

  static createMockProject(overrides: Partial<TestProject> = {}): TestProject {
    return {
      ...TEST_DATA.projects[0],
      ...overrides,
    };
  }

  static createMockPersona(overrides: Partial<TestPersona> = {}): TestPersona {
    return {
      ...TEST_DATA.personas[0],
      ...overrides,
    };
  }

  static simulateNetworkError(): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error('Network timeout occurred'));
      }, 30000); // 30 second timeout
    });
  }

  static simulateAIServiceError(): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error('AI service temporarily unavailable'));
      }, 5000);
    });
  }

  static async measurePerformance<T>(
    fn: () => Promise<T>,
    label: string
  ): Promise<{ result: T; duration: number }> {
    const start = performance.now();
    const result = await fn();
    const duration = performance.now() - start;

    console.log(`${label}: ${duration.toFixed(2)}ms`);
    return { result, duration };
  }

  static generateRandomId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  static generateTestEmail(): string {
    return `test-${Math.random().toString(36).substr(2, 9)}@example.com`;
  }

  static waitForElement(selector: string, timeout: number = 5000): Promise<Element> {
    return new Promise((resolve, reject) => {
      const element = document.querySelector(selector);
      if (element) {
        resolve(element);
        return;
      }

      const observer = new MutationObserver(() => {
        const element = document.querySelector(selector);
        if (element) {
          observer.disconnect();
          resolve(element);
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });

      setTimeout(() => {
        observer.disconnect();
        reject(new Error(`Element ${selector} not found within ${timeout}ms`));
      }, timeout);
    });
  }

  static async clickButton(selector: string): Promise<void> {
    const button = await this.waitForElement(selector) as HTMLButtonElement;
    button.click();
  }

  static async fillInput(selector: string, value: string): Promise<void> {
    const input = await this.waitForElement(selector) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  static async waitForText(selector: string, text: string, timeout: number = 5000): Promise<void> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      const element = document.querySelector(selector);
      if (element && element.textContent?.includes(text)) {
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    throw new Error(`Text "${text}" not found in element ${selector} within ${timeout}ms`);
  }
}

// Integration test scenarios
export const INTEGRATION_TESTS = {
  completeUserJourney: {
    steps: [
      'Create new project with valid description',
      'Generate AI personas for the project',
      'Search for relevant communities',
      'Analyze content from communities',
      'View analytics dashboard',
      'Export project report',
    ],
    expectedOutcome: 'Complete workflow executed successfully',
  },

  personaGenerationFlow: {
    steps: [
      'Create project with detailed product description',
      'Navigate to persona generation',
      'Select AI model for persona creation',
      'Generate personas',
      'Review and refine generated personas',
    ],
    expectedOutcome: 'High-quality personas generated with detailed demographics',
  },

  communityDiscoveryFlow: {
    steps: [
      'Select existing project',
      'Input relevant keywords',
      'Search communities on multiple platforms',
      'Filter by relevance score',
      'Save selected communities',
    ],
    expectedOutcome: 'Relevant communities found and saved to project',
  },

  contentAnalysisFlow: {
    steps: [
      'Select project with communities',
      'Choose communities for content analysis',
      'Set analysis parameters',
      'Run content analysis',
      'Review high-value opportunities',
    ],
    expectedOutcome: 'Content analyzed with opportunity scores and sentiment analysis',
  },
};

// Performance benchmarks
export const PERFORMANCE_BENCHMARKS = {
  projectCreation: { maxDuration: 3000, label: 'Project Creation' },
  personaGeneration: { maxDuration: 15000, label: 'Persona Generation' },
  communitySearch: { maxDuration: 5000, label: 'Community Search' },
  contentAnalysis: { maxDuration: 10000, label: 'Content Analysis' },
  analyticsLoading: { maxDuration: 2000, label: 'Analytics Dashboard' },
};

export default {
  TEST_DATA,
  TEST_SCENARIOS,
  TestUtils,
  INTEGRATION_TESTS,
  PERFORMANCE_BENCHMARKS,
};