import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEcosystem } from '../context/EcosystemContext';
import { NeuralFlash } from '../components/ui/neural-flash';
import { SeoHead } from '../components/shared/SeoHead';

const MIDNIGHT_DISPLAY_FONT: React.CSSProperties = {
  fontFamily: "'Jost', 'Outfit', system-ui, -apple-system, sans-serif",
};

/**
 * Root landing view (/) showcasing solely the full-viewport 3D RHT Ventures
 * Hero front section crafted in the Midnight Fern brand palette & typography.
 * Corporate About content is served at /home.
 */
export const HomePage: React.FC = () => {
  const { founderProfile, corporateProfile, pages, siteSettings } = useEcosystem();
  const heroTextRef = useRef<HTMLDivElement | null>(null);

  const homePage = pages.find((p) => p.routePath === '/' || p.slug === 'home');
  const heroSection = homePage?.sections.find((s) => s.type === 'hero' && s.isVisible);
  const rawHeroHref = heroSection?.ctaHref || '/home';
  const heroCtaHref =
    rawHeroHref === '/ventures' || rawHeroHref === '/about' ? '/home' : rawHeroHref;

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !siteSettings.theme.animationsEnabled || !heroTextRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 18,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
      });
    }, heroTextRef);
    return () => ctx.revert();
  }, [siteSettings.theme.animationsEnabled]);

  return (
    <div>
      <SeoHead
        seo={homePage?.seo || siteSettings.seoDefaults}
        fallbackTitle="RHT Ventures Ltd. — Beyond Today, Into Tomorrow"
        fallbackDescription="Parent holding company and multi-brand entrepreneurial ecosystem of RHT Ventures Ltd."
        jsonLd={{
          '@type': 'Organization',
          name: corporateProfile.name,
          founder: { '@type': 'Person', name: founderProfile.name },
          description: corporateProfile.summary,
        }}
      />

      {/* Full-Viewport 3D RHT Ventures Hero Front Section — Midnight Fern */}
      <section className="relative min-h-[calc(100svh-65px)] flex items-center overflow-hidden bg-[#0A1412]">
        <div className="absolute inset-0 z-0">
          <NeuralFlash
            speed={0.52}
            intensity={1.12}
            backgroundColor="#0A1412"
            opacity={1}
            cursorInteraction={true}
            cursorStrength={0.62}
            centerOffsetX={0}
            showRhtLogo3D={true}
            atmosphere="midnight-fern"
          />
        </div>

        {/* Subtle Obsidian Fern radial framing vignette around the 3D centerpiece */}
        <div
          className="absolute inset-0 z-10 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_40%,rgba(6,14,12,0.62)_100%)]"
          aria-hidden="true"
        />

        {/* Diagonal Executive Framing: top-left Midnight Fern typography & bottom-right CTAs */}
        <div
          ref={heroTextRef}
          className="relative z-20 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 w-full min-h-[calc(100svh-65px)] flex flex-col justify-between pt-8 pb-10 sm:pt-10 sm:pb-12 lg:pt-12 lg:pb-14 pointer-events-none"
        >
          {/* Top-Left: Reference-matched light geometric Jost corporate tagline */}
          <div className="self-start max-w-[480px] pointer-events-auto">
            <div className="hero-reveal flex items-center gap-3 mb-3.5">
              <span className="h-px w-8 bg-[#8FB8AE]/85" aria-hidden="true" />
              <span
                className="text-[11px] font-normal uppercase tracking-[0.22em] text-[#8FB8AE]"
                style={MIDNIGHT_DISPLAY_FONT}
              >
                RHT Ventures Ltd.
              </span>
            </div>

            <h1
              className="hero-reveal font-light text-[38px] sm:text-[46px] lg:text-[52px] xl:text-[56px] leading-[1.04] tracking-[-0.02em] text-[#DCEBE6] drop-shadow-[0_6px_28px_rgba(4,12,10,0.82)]"
              style={MIDNIGHT_DISPLAY_FONT}
            >
              <span className="block whitespace-nowrap">Beyond Today,</span>
              <span className="block whitespace-nowrap text-[#8FB8AE]">Into Tomorrow</span>
            </h1>

            <div className="hero-reveal mt-5 space-y-2.5">
              <span className="mf-rule" aria-hidden="true" />
              <p
                className="text-[11px] uppercase tracking-[0.2em] text-[#8FB8AE]/85"
                style={MIDNIGHT_DISPLAY_FONT}
              >
                Multi-Brand Holding Ecosystem
              </p>
            </div>
          </div>

          {/* Mobile spacer giving the centered 3D RHT emblem generous room */}
          <div className="h-[34vh] md:hidden" aria-hidden="true" />

          {/* Bottom-Right: Crisp non-blurred executive CTA cluster (safe over WebGL) */}
          <div className="hero-reveal self-end mt-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto pointer-events-auto">
            <Link
              to={heroCtaHref}
              className="group inline-flex items-center justify-center gap-3 px-7 py-4 min-h-[54px] rounded-[14px] bg-[#DCEBE6] hover:bg-[#8FB8AE] text-[#0A1412] text-[15px] font-semibold tracking-[0.01em] shadow-[0_14px_34px_rgba(4,12,10,0.58)] transition-all duration-200 whitespace-nowrap shrink-0"
            >
              <span>{heroSection?.ctaLabel || 'Explore Ventures'}</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>

            <Link
              to="/Md.Rahat.Iqbal"
              className="group inline-flex items-center justify-center gap-2.5 px-7 py-4 min-h-[54px] rounded-[14px] bg-[#17322E]/95 hover:bg-[#27524B] text-[#DCEBE6] border border-[#8FB8AE]/45 hover:border-[#DCEBE6]/70 text-[15px] font-medium tracking-[0.01em] shadow-[0_14px_34px_rgba(4,12,10,0.48)] transition-all duration-200 whitespace-nowrap shrink-0"
            >
              <span>Meet the Founder</span>
              <ArrowUpRight className="w-4 h-4 text-[#8FB8AE] group-hover:text-[#DCEBE6] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* Bottom-center minimal horizon crosshair */}
        <div
          className="absolute bottom-6 inset-x-0 z-20 flex justify-center pointer-events-none select-none"
          aria-hidden="true"
        >
          <span className="text-[#8FB8AE]/70 text-sm leading-none font-light">+</span>
        </div>
      </section>
    </div>
  );
};
