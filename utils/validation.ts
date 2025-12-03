// Comprehensive validation utilities for form inputs and API responses

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
}

export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: string) => boolean;
  message?: string;
}

// Common validation patterns
export const PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  url: /^https?:\/\/.+/,
  projectName: /^[a-zA-Z0-9\s\-_().]+$/,
  description: /^[\s\S]*$/,
  redditCommunity: /^[a-zA-Z0-9_-]+$/,
  keyword: /^[a-zA-Z0-9\s\-_]+$/,
  price: /^\d+(\.\d{1,2})?$/,
  percentage: /^(100|[1-9]?\d)$/,
};

// Product description validation
export const validateProductDescription = (description: string): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!description || description.trim().length === 0) {
    errors.push('Product description is required');
    return { isValid: false, errors };
  }

  const trimmedDescription = description.trim();

  if (trimmedDescription.length < 20) {
    errors.push('Product description must be at least 20 characters long');
  } else if (trimmedDescription.length > 2000) {
    errors.push('Product description must be less than 2000 characters');
  }

  if (trimmedDescription.length < 50) {
    warnings.push('Product descriptions under 50 characters may not provide enough context for AI analysis');
  }

  // Check for meaningful content (not just placeholders)
  const placeholderPatterns = [
    /enter.*description/i,
    /describe.*product/i,
    /lorem ipsum/i,
    /test.*description/i,
    /example.*product/i,
  ];

  if (placeholderPatterns.some(pattern => pattern.test(trimmedDescription))) {
    errors.push('Please provide a real product description, not placeholder text');
  }

  // Check for sufficient detail
  const detailIndicators = [
    /\b(what|how|why|when|where)\b/i,
    /\b(solves|helps|provides|offers|enables)\b/i,
    /\b(users|customers|people)\b/i,
    /\b(problem|solution|benefit|feature)\b/i,
  ];

  const hasSufficientDetail = detailIndicators.some(pattern => pattern.test(trimmedDescription));
  if (!hasSufficientDetail) {
    warnings.push('Consider adding more detail about what problem your product solves and who it helps');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
};

// Project validation
export const validateProject = (project: {
  name: string;
  description: string;
  targetAudience?: string;
}): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Name validation
  if (!project.name || project.name.trim().length === 0) {
    errors.push('Project name is required');
  } else {
    const trimmedName = project.name.trim();

    if (trimmedName.length < 2) {
      errors.push('Project name must be at least 2 characters long');
    } else if (trimmedName.length > 100) {
      errors.push('Project name must be less than 100 characters');
    }

    if (!PATTERNS.projectName.test(trimmedName)) {
      errors.push('Project name contains invalid characters');
    }
  }

  // Description validation
  if (!project.description || project.description.trim().length === 0) {
    errors.push('Project description is required');
  } else {
    const trimmedDescription = project.description.trim();

    if (trimmedDescription.length < 10) {
      errors.push('Project description must be at least 10 characters long');
    } else if (trimmedDescription.length > 1000) {
      errors.push('Project description must be less than 1000 characters');
    }
  }

  // Target audience validation (optional)
  if (project.targetAudience && project.targetAudience.trim().length > 0) {
    const trimmedAudience = project.targetAudience.trim();

    if (trimmedAudience.length < 5) {
      warnings.push('Target audience description is quite short');
    } else if (trimmedAudience.length > 500) {
      errors.push('Target audience description must be less than 500 characters');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
};

// Community search validation
export const validateCommunitySearch = (params: {
  query?: string;
  platform?: string;
  category?: string;
}): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Query validation
  if (params.query && params.query.trim().length > 0) {
    const trimmedQuery = params.query.trim();

    if (trimmedQuery.length < 2) {
      errors.push('Search query must be at least 2 characters long');
    } else if (trimmedQuery.length > 100) {
      errors.push('Search query must be less than 100 characters');
    }

    // Check for meaningful search terms
    const meaningfulTerms = /\b[a-zA-Z]{2,}\b/g;
    const matches = trimmedQuery.match(meaningfulTerms);
    if (!matches || matches.length < 1) {
      warnings.push('Search query should contain meaningful keywords');
    }
  }

  // Platform validation
  const validPlatforms = ['reddit', 'discord', 'twitter', 'linkedin', 'facebook'];
  if (params.platform && !validPlatforms.includes(params.platform.toLowerCase())) {
    errors.push(`Platform must be one of: ${validPlatforms.join(', ')}`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
};

// Keywords validation
export const validateKeywords = (keywords: string[]): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!keywords || keywords.length === 0) {
    errors.push('At least one keyword is required');
    return { isValid: false, errors };
  }

  if (keywords.length > 50) {
    errors.push('Cannot have more than 50 keywords');
  }

  keywords.forEach((keyword, index) => {
    const trimmedKeyword = keyword.trim();

    if (trimmedKeyword.length === 0) {
      errors.push(`Keyword ${index + 1} cannot be empty`);
      return;
    }

    if (trimmedKeyword.length < 2) {
      errors.push(`Keyword "${trimmedKeyword}" must be at least 2 characters long`);
    }

    if (trimmedKeyword.length > 50) {
      errors.push(`Keyword "${trimmedKeyword}" must be less than 50 characters`);
    }

    if (!PATTERNS.keyword.test(trimmedKeyword)) {
      errors.push(`Keyword "${trimmedKeyword}" contains invalid characters`);
    }
  });

  // Check for duplicates
  const uniqueKeywords = keywords.map(k => k.toLowerCase().trim());
  const duplicateKeywords = uniqueKeywords.filter((keyword, index) =>
    uniqueKeywords.indexOf(keyword) !== index
  );

  if (duplicateKeywords.length > 0) {
    warnings.push(`Duplicate keywords found: ${duplicateKeywords.join(', ')}`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
};

// API response validation
export const validateApiResponse = (response: any, expectedFields: string[]): ValidationResult => {
  const errors: string[] = [];

  if (!response || typeof response !== 'object') {
    errors.push('Invalid API response: Expected an object');
    return { isValid: false, errors };
  }

  expectedFields.forEach(field => {
    if (!(field in response)) {
      errors.push(`Missing required field: ${field}`);
    }
  });

  // Check for common success/error patterns
  if ('success' in response && response.success === false) {
    if ('error' in response) {
      errors.push(`API error: ${response.error}`);
    } else {
      errors.push('API operation failed');
    }
  }

  if ('error' in response && response.error) {
    errors.push(`API error: ${response.error}`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Persona validation
export const validatePersona = (persona: {
  name: string;
  description: string;
  demographics?: any;
  painPoints?: string[];
  goals?: string[];
}): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Name validation
  if (!persona.name || persona.name.trim().length === 0) {
    errors.push('Persona name is required');
  } else if (persona.name.trim().length < 2) {
    errors.push('Persona name must be at least 2 characters long');
  } else if (persona.name.trim().length > 50) {
    errors.push('Persona name must be less than 50 characters');
  }

  // Description validation
  if (!persona.description || persona.description.trim().length === 0) {
    errors.push('Persona description is required');
  } else if (persona.description.trim().length < 20) {
    errors.push('Persona description must be at least 20 characters long');
  } else if (persona.description.trim().length > 1000) {
    errors.push('Persona description must be less than 1000 characters');
  }

  // Pain points validation
  if (persona.painPoints) {
    if (!Array.isArray(persona.painPoints)) {
      errors.push('Pain points must be an array');
    } else if (persona.painPoints.length > 10) {
      errors.push('Cannot have more than 10 pain points');
    } else {
      persona.painPoints.forEach((point, index) => {
        if (typeof point !== 'string' || point.trim().length < 5) {
          errors.push(`Pain point ${index + 1} must be at least 5 characters long`);
        }
      });
    }
  }

  // Goals validation
  if (persona.goals) {
    if (!Array.isArray(persona.goals)) {
      errors.push('Goals must be an array');
    } else if (persona.goals.length > 10) {
      errors.push('Cannot have more than 10 goals');
    } else {
      persona.goals.forEach((goal, index) => {
        if (typeof goal !== 'string' || goal.trim().length < 5) {
          errors.push(`Goal ${index + 1} must be at least 5 characters long`);
        }
      });
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
};

// Form field validation helper
export const validateField = (value: string, rules: ValidationRule): ValidationResult => {
  const errors: string[] = [];

  if (rules.required && (!value || value.trim().length === 0)) {
    errors.push(rules.message || 'This field is required');
    return { isValid: false, errors };
  }

  if (!value) return { isValid: true, errors };

  const trimmedValue = value.trim();

  if (rules.minLength && trimmedValue.length < rules.minLength) {
    errors.push(rules.message || `Must be at least ${rules.minLength} characters long`);
  }

  if (rules.maxLength && trimmedValue.length > rules.maxLength) {
    errors.push(rules.message || `Must be less than ${rules.maxLength} characters long`);
  }

  if (rules.pattern && !rules.pattern.test(trimmedValue)) {
    errors.push(rules.message || 'Invalid format');
  }

  if (rules.custom && !rules.custom(trimmedValue)) {
    errors.push(rules.message || 'Invalid value');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Batch validation for multiple fields
export const validateForm = (formData: Record<string, any>, validationSchema: Record<string, ValidationRule>): ValidationResult => {
  const allErrors: string[] = [];
  const allWarnings: string[] = [];

  Object.entries(validationSchema).forEach(([field, rules]) => {
    const result = validateField(formData[field] || '', rules);
    if (!result.isValid) {
      allErrors.push(...result.errors);
    }
    if (result.warnings) {
      allWarnings.push(...result.warnings);
    }
  });

  return {
    isValid: allErrors.length === 0,
    errors: allErrors,
    warnings: allWarnings,
  };
};

// Sanitization utilities
export const sanitizeInput = (input: string): string => {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove HTML tags
    .replace(/javascript:/gi, '') // Remove JavaScript protocol
    .replace(/on\w+=/gi, ''); // Remove event handlers
};

export const sanitizeKeywords = (keywords: string[]): string[] => {
  return keywords
    .map(keyword => sanitizeInput(keyword))
    .filter(keyword => keyword.length >= 2) // Remove very short keywords
    .filter((keyword, index, arr) => arr.indexOf(keyword.toLowerCase()) === index) // Remove duplicates
    .slice(0, 50); // Limit to 50 keywords
};