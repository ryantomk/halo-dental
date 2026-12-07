"use client";

/**
 * Lightweight ambient background layer for midnight hero/CTA bands.
 * Uses only existing brand-gold and white opacities — zero external dependencies.
 */
export default function HeroAmbient() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Subtle noise grain for depth */}
      <div className="bg-noise-subtle absolute inset-0" />

      {/* Ambient floating gold orbs */}
      <div className="animate-float-slow absolute -top-36 right-[-4rem] h-96 w-96 rounded-full bg-brand-gold/12 blur-3xl" />
      <div className="animate-float-reverse absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-brand-gold/8 blur-3xl" />

      {/* Decorative rotating/drawn Halo ring accent */}
      <svg
        viewBox="0 0 400 400"
        className="absolute -right-24 top-1/2 hidden h-[460px] w-[460px] -translate-y-1/2 opacity-[0.07] lg:block"
      >
        <circle
          cx="200"
          cy="200"
          r="165"
          fill="none"
          stroke="#C9A96E"
          strokeWidth="1.5"
          strokeLinecap="round"
          className="animate-halo-draw"
        />
        <circle
          cx="200"
          cy="200"
          r="130"
          fill="none"
          stroke="#EAE6E0"
          strokeWidth="0.75"
          strokeDasharray="6 10"
        />
      </svg>

      {/* Minimalist floating gold particles (desktop only for lightweight mobile rendering) */}
      <span className="animate-gold-pulse absolute left-[12%] top-[22%] hidden h-1.5 w-1.5 rounded-full bg-brand-gold/60 md:block" />
      <span
        className="animate-gold-pulse absolute left-[42%] top-[14%] hidden h-1 w-1 rounded-full bg-brand-gold/50 md:block"
        style={{ animationDelay: "1.2s" }}
      />
      <span
        className="animate-gold-pulse absolute right-[24%] bottom-[18%] hidden h-1.5 w-1.5 rounded-full bg-brand-gold/50 md:block"
        style={{ animationDelay: "2.1s" }}
      />
    </div>
  );
}
