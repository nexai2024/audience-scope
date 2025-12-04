/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as functions_aiFunctions from "../functions/aiFunctions.js";
import type * as functions_analyses from "../functions/analyses.js";
import type * as functions_apiUsage from "../functions/apiUsage.js";
import type * as functions_communities from "../functions/communities.js";
import type * as functions_communitySearch from "../functions/communitySearch.js";
import type * as functions_contentAnalysis from "../functions/contentAnalysis.js";
import type * as functions_migrations from "../functions/migrations.js";
import type * as functions_personas from "../functions/personas.js";
import type * as functions_posts from "../functions/posts.js";
import type * as functions_projects from "../functions/projects.js";
import type * as myFunctions from "../myFunctions.js";
import type * as services_aiService from "../services/aiService.js";
import type * as services_contentService from "../services/contentService.js";
import type * as services_redditService from "../services/redditService.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "functions/aiFunctions": typeof functions_aiFunctions;
  "functions/analyses": typeof functions_analyses;
  "functions/apiUsage": typeof functions_apiUsage;
  "functions/communities": typeof functions_communities;
  "functions/communitySearch": typeof functions_communitySearch;
  "functions/contentAnalysis": typeof functions_contentAnalysis;
  "functions/migrations": typeof functions_migrations;
  "functions/personas": typeof functions_personas;
  "functions/posts": typeof functions_posts;
  "functions/projects": typeof functions_projects;
  myFunctions: typeof myFunctions;
  "services/aiService": typeof services_aiService;
  "services/contentService": typeof services_contentService;
  "services/redditService": typeof services_redditService;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
