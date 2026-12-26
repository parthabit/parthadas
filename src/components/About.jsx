import { useState } from "react";
import portfolioConfig from "../data/portfolio";
import { education } from "../data/education";
import Reveal from "./Reveal";

export default function About() {
  const { about } = portfolioConfig;
  const primaryEducation = education[0];
  const [profileImageFailed, setProfileImageFailed] = useState(false);

  return (
    <section id="about" className="relative py-24 sm:py-28 border-t border-ink-800/60 scroll-mt-16 overflow-hidden">
      <img
        src="/images/idea-bulb.png"
        alt=""
        aria-hidden="true"
        className="about-bulb pointer-events-none absolute right-4 top-10 hidden w-16 opacity-75 sm:block sm:right-10 lg:right-[calc((100%-72rem)/2+1.5rem)] lg:w-20"
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.28em] text-fog-500">
            01 / About
          </p>
          <h2 className="font-display text-4xl sm:text-5xl leading-none tracking-tight text-paper-50">
            A bit <em className="font-serif font-normal text-signal-400">about me</em>
          </h2>
        </Reveal>

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.3fr_0.75fr] lg:gap-16">
          <Reveal delay={80} className="space-y-5 text-base text-fog-400 leading-[1.8]">
            <p className="text-lg text-paper-400">{about.summary}</p>
            <p>{about.focus}</p>
            <p>{about.philosophy}</p>

            <div className="grid grid-cols-2 gap-x-6 gap-y-5 pt-5 sm:grid-cols-3">
              {primaryEducation && (
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-fog-500">Studying</p>
                  <p className="mt-1 text-sm font-medium text-paper-50">B.Tech CSE, 2027</p>
                </div>
              )}
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-fog-500">Based</p>
                <p className="mt-1 text-sm font-medium text-paper-50">Kolkata, India</p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-fog-500">Open to</p>
                <p className="mt-1 text-sm font-medium text-paper-50">New-grad SWE roles</p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={160} className="mx-auto w-full max-w-sm lg:mx-0 lg:ml-auto">
            <div className="profile-passport relative overflow-hidden rounded-sm border border-ink-800/70 bg-ink-900 p-4 shadow-[0_24px_70px_rgba(0,0,0,0.12)]">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-fog-500">Known</p>
                  <p className="mt-1 font-mono text-xs text-paper-400">Partha Das</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-warn-500/70 font-serif text-sm italic text-warn-500">
                  PD
                </div>
              </div>

              <div className="mt-4 grid grid-cols-[0.72fr_1fr] gap-3 border-y border-ink-800/70 py-3">
                <div className="profile-monogram flex aspect-[4/5] items-center justify-center overflow-hidden rounded-sm">
                  {portfolioConfig.profileImage && !profileImageFailed ? (
                    <img
                      src={portfolioConfig.profileImage}
                      alt="Partha Das"
                      className="h-full w-full object-cover object-top"
                      onError={() => setProfileImageFailed(true)}
                    />
                  ) : (
                    <span className="font-display text-5xl font-semibold tracking-tight text-paper-50">
                      {portfolioConfig.initials}
                    </span>
                  )}
                </div>
                <div className="grid content-between py-1 font-mono text-[9px] text-fog-500">
                  <div>
                    <p className="uppercase">Name</p>
                    <p className="mt-1 text-[11px] text-paper-400">PARTHA DAS</p>
                  </div>
                  <div>
                    <p className="uppercase">Role</p>
                    <p className="mt-1 text-[11px] text-paper-400">CS STUDENT</p>
                  </div>
                  <div>
                    <p className="uppercase">Degree</p>
                    <p className="mt-1 text-[11px] text-paper-400">B.TECH CSE · 27</p>
                  </div>
                  <div>
                    <p className="uppercase">Location</p>
                    <p className="mt-1 text-[11px] text-paper-400">KOLKATA, IN</p>
                  </div>
                </div>
              </div>

              <p className="mt-3 overflow-hidden whitespace-nowrap font-mono text-[8px] tracking-[0.12em] text-fog-500">
                INDPD&lt;&lt;PARTHA&lt;&lt;&lt;&lt;&lt;&lt;CS&lt;&lt;STUDENT&lt;&lt;01
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
