"use client";

import {
  Authenticated,
  Unauthenticated,
} from "convex/react";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Authenticated>
          <AuthenticatedContent />
        </Authenticated>
        <Unauthenticated>
          <UnauthenticatedContent />
        </Unauthenticated>
      </main>
    </>
  );
}

function UnauthenticatedContent() {
  return (
    <section className="py-20 bg-gray-50">
      <div className="container">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">
            Ready to Transform Your Product Strategy?
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Join thousands of product teams using AudienceScope to discover their perfect audience and accelerate growth.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/sign-up">
              <button className="btn btn-primary btn-lg">
                Start Free Trial
              </button>
            </Link>
            <Link href="/project-input">
              <button className="btn btn-secondary btn-lg">
                Try Demo
              </button>
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mt-16">
            <div className="card card-compact">
              <div className="text-4xl font-bold gradient-text mb-2">14-day</div>
              <div className="text-lg font-semibold text-gray-900 mb-1">Free Trial</div>
              <p className="text-gray-600 text-sm">Full access to all features</p>
            </div>
            <div className="card card-compact">
              <div className="text-4xl font-bold gradient-text mb-2">No Credit Card</div>
              <div className="text-lg font-semibold text-gray-900 mb-1">Required</div>
              <p className="text-gray-600 text-sm">Start instantly, no strings attached</p>
            </div>
            <div className="card card-compact">
              <div className="text-4xl font-bold gradient-text mb-2">24/7</div>
              <div className="text-lg font-semibold text-gray-900 mb-1">Support</div>
              <p className="text-gray-600 text-sm">Expert help when you need it</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function AuthenticatedContent() {
  const { viewer, numbers } = { viewer: [], numbers: [] };
  // const { viewer, numbers } = useQuery(api.myFunctions.listNumbers, { count: 10 }) ?? {};

  // if (viewer === undefined || numbers === undefined) {
  //   return (
  //     <div className="flex items-center justify-center py-20">
  //       <div className="loading-spinner"></div>
  //     </div>
  //   );
  // }

  return (
    <section className="py-20">
      <div className="container">
        <div className="max-w-4xl mx-auto">
          {/* Welcome Section */}
          <div className="card card-elevated p-8 mb-12">
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold text-gray-900">
                Welcome back to AudienceScope!
              </h2>
              <p className="text-xl text-gray-600">
                Continue your journey to discover the perfect audience for your products.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/project-input">
                  <button className="btn btn-primary btn-lg">
                    Create New Project
                  </button>
                </Link>
                <Link href="/projects">
                  <button className="btn btn-secondary btn-lg">
                    View Projects
                  </button>
                </Link>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="card card-compact text-center">
              <div className="text-3xl font-bold gradient-text mb-2">
                {Array.isArray(numbers) ? numbers.length : 0}
              </div>
              <div className="text-gray-600 font-medium">Active Projects</div>
            </div>
            <div className="card card-compact text-center">
              <div className="text-3xl font-bold gradient-text mb-2">24</div>
              <div className="text-gray-600 font-medium">Personas Generated</div>
            </div>
            <div className="card card-compact text-center">
              <div className="text-3xl font-bold gradient-text mb-2">156</div>
              <div className="text-gray-600 font-medium">Communities Found</div>
            </div>
            <div className="card card-compact text-center">
              <div className="text-3xl font-bold gradient-text mb-2">89%</div>
              <div className="text-gray-600 font-medium">Match Accuracy</div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="card p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <Link href="/project-input" className="card card-interactive p-4 text-center group">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <span className="text-primary-600 text-xl">+</span>
                </div>
                <div className="font-semibold text-gray-900">New Project</div>
                <div className="text-sm text-gray-600 mt-1">Start analyzing a new product</div>
              </Link>

              <Link href="/personas" className="card card-interactive p-4 text-center group">
                <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <span className="text-secondary-600 text-xl">👥</span>
                </div>
                <div className="font-semibold text-gray-900">Generate Personas</div>
                <div className="text-sm text-gray-600 mt-1">Create AI-powered user profiles</div>
              </Link>

              <Link href="/communities" className="card card-interactive p-4 text-center group">
                <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <span className="text-success-600 text-xl">🔍</span>
                </div>
                <div className="font-semibold text-gray-900">Find Communities</div>
                <div className="text-sm text-gray-600 mt-1">Discover relevant user groups</div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ResourceCard({
  title,
  description,
  href,
}: {
  title: string;
  description: string;
  href: string;
}) {
  return (
    <div className="flex flex-col gap-2 bg-slate-200 dark:bg-slate-800 p-4 rounded-md h-28 overflow-auto">
      <a href={href} className="text-sm underline hover:no-underline">
        {title}
      </a>
      <p className="text-xs">{description}</p>
    </div>
  );
}
