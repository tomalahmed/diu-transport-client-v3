import React from 'react';
import { Hero } from '../components/Hero';
import { Features } from '../components/Features';
import { HowItWorks } from '../components/HowItWorks';
import { Stats } from '../components/Stats';
import { TripStatusBanner } from '../components/TripStatusBanner';
import { Link } from 'react-router';
import { Button } from '../components/ui/button';
import { ArrowRight } from 'lucide-react';

const logo = new URL('../../assets/logo.png', import.meta.url).href;

export function Home() {
  return (
    <>
      <TripStatusBanner className="container-page pt-6" />
      <Hero />
      <Features />
      <HowItWorks />
      <Stats />
      <section className="py-16">
        <div className="container-page">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm md:flex md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl text-slate-900">Ready to plan your next campus ride?</h2>
              <p className="mt-2 text-slate-600">
                Check route details and departure windows to avoid long waits at peak times.
              </p>
            </div>
            <Link to="/schedule" className="mt-5 inline-block md:mt-0">
              <Button className="bg-blue-700 text-white hover:bg-blue-800">
                Open Schedule
                <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
