import React, { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  COLLABORATORS,
  type Collaborator,
  type CollaboratorPortfolioPreview,
} from '../data/collaborators';
import {
  useFloatingPreview,
  type WebPreviewPayload,
} from '../context/FloatingPreviewContext';
import { ScrollFocusBlock } from './ScrollFocusBlock';
import { WatercolorImage } from './WatercolorImage';

interface CollaboratorsBlockProps {
  onInquireCollaborator: (collaborator: Collaborator) => void;
}

function toWebPayload(
  member: Collaborator,
  preview: CollaboratorPortfolioPreview
): WebPreviewPayload {
  return {
    kind: 'web',
    id: `collab-${member.id}`,
    domainLabel: preview.domainLabel,
    slides: preview.slides,
    footerHint: 'CLICK TO VISIT ↗',
  };
}

export const CollaboratorsBlock: React.FC<CollaboratorsBlockProps> = ({
  onInquireCollaborator,
}) => {
  const isSingle = COLLABORATORS.length === 1;
  const { showPreview, movePreview, hidePreview } = useFloatingPreview();
  const [hoveredMemberId, setHoveredMemberId] = useState<string | null>(null);

  // Preload portfolio preview plates on desktop fine-pointer devices
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(pointer: fine)').matches || window.innerWidth < 768) return;
    const preloaded: HTMLImageElement[] = [];
    for (const member of COLLABORATORS) {
      if (!member.portfolioPreview) continue;
      for (const slide of member.portfolioPreview.slides) {
        const img = new Image();
        img.decoding = 'async';
        img.src = slide.imageUrl;
        preloaded.push(img);
      }
    }
    return () => {
      preloaded.length = 0;
    };
  }, []);

  const handleCardEnter = (
    e: React.PointerEvent<HTMLElement>,
    member: Collaborator
  ) => {
    if (e.pointerType !== 'mouse') return;
    setHoveredMemberId(member.id);
    if (!member.portfolioPreview) return;
    showPreview(
      toWebPayload(member, member.portfolioPreview),
      e.clientX,
      e.clientY
    );
  };

  const handleCardMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    movePreview(e.clientX, e.clientY);
  };

  const handleCardLeave = (member: Collaborator) => {
    setHoveredMemberId(null);
    if (member.portfolioPreview) {
      hidePreview(`collab-${member.id}`);
    }
  };

  const headingLabel = isSingle
    ? 'MIGHTIEST COLLECTIVE // COLLABORATOR'
    : 'MIGHTIEST COLLECTIVE // COLLABORATORS';
  const countLabel = `${String(COLLABORATORS.length).padStart(2, '0')} ${
    isSingle ? 'SPECIALIST' : 'SPECIALISTS'
  }`;

  return (
    <div className="mt-4 w-full">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-1.5 font-mono text-[9px] tracking-[0.24em] text-[#7B7B82] uppercase">
        <span>{headingLabel}</span>
        <span>{countLabel}</span>
      </div>

      <div className={isSingle ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-1 gap-3 xl:grid-cols-2'}>
        {COLLABORATORS.map((member) => {
          const hasPreview = Boolean(member.portfolioPreview);
          return (
            <ScrollFocusBlock key={member.id} strength="subtle">
              <article
                data-cursor={hasPreview ? 'PREVIEW' : undefined}
                onPointerEnter={(e) => handleCardEnter(e, member)}
                onPointerMove={handleCardMove}
                onPointerLeave={() => handleCardLeave(member)}
                className="group flex flex-col gap-4 rounded-none border border-white/12 bg-black p-3.5 transition-colors duration-500 hover:border-white/35 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5 sm:p-4 lg:flex-nowrap"
              >
                {/* Compact Portrait Frame */}
                <div className="w-24 shrink-0 sm:w-[116px]">
                  {member.portfolioUrl ? (
                    <a
                      href={member.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="VISIT"
                      aria-label={`Open ${member.name}'s portfolio website`}
                      className="group/portrait block focus:outline-none"
                    >
                      <PortraitPlate
                        member={member}
                        isHovered={hoveredMemberId === member.id}
                      />
                    </a>
                  ) : (
                    <PortraitPlate
                      member={member}
                      isHovered={hoveredMemberId === member.id}
                    />
                  )}
                </div>

                {/* Middle Details */}
                <div className="min-w-0 flex-1 text-left sm:min-w-[260px]">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <h3 className="font-serif text-2xl leading-[1.1] font-light tracking-[-0.01em] text-white sm:text-[26px]">
                      {member.name}
                    </h3>
                    <p className="font-mono text-[10px] tracking-[0.16em] text-[#D4D4D8] uppercase">
                      {member.credential
                        ? `${member.credential} · ${member.role}`
                        : member.role}
                    </p>
                  </div>

                  <p className="mt-1.5 line-clamp-2 max-w-3xl font-sans text-[13px] leading-[1.45] font-normal text-[#A6A6AB]">
                    {member.bio}
                  </p>

                  {/* Inline Specialty Chips */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {member.specialties.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-none border border-white/15 bg-[#050505] px-2 py-0.5 font-mono text-[9px] tracking-[0.16em] text-[#D4D4D8] uppercase"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right / Bottom Compact Actions */}
                <div className="flex w-full shrink-0 flex-wrap items-center gap-2 border-t border-white/10 pt-3 lg:w-[200px] lg:flex-col lg:items-stretch lg:border-t-0 lg:border-l lg:pt-0 lg:pl-4">
                  {member.portfolioUrl && (
                    <a
                      href={member.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="VISIT"
                      className="inline-flex items-center justify-center gap-1.5 rounded-none border border-white/25 bg-black px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] whitespace-nowrap text-white uppercase transition-colors duration-300 hover:border-white hover:bg-white hover:text-black"
                    >
                      <span>VIEW PORTFOLIO</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0" />
                    </a>
                  )}

                  <button
                    type="button"
                    onPointerEnter={(e) => {
                      e.stopPropagation();
                      if (member.portfolioPreview) {
                        hidePreview(`collab-${member.id}`);
                      }
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === 'mouse' && member.portfolioPreview) {
                        showPreview(
                          toWebPayload(member, member.portfolioPreview),
                          e.clientX,
                          e.clientY
                        );
                      }
                    }}
                    onClick={() => {
                      hidePreview();
                      onInquireCollaborator(member);
                    }}
                    data-cursor="INQUIRE"
                    className="inline-flex items-center justify-center gap-1.5 rounded-none border border-white/15 bg-[#050505] px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] whitespace-nowrap text-[#D4D4D8] uppercase transition-colors duration-300 hover:border-white hover:text-white"
                  >
                    <span>INQUIRE</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" />
                  </button>

                  {member.links?.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1 font-mono text-[9px] tracking-[0.18em] text-[#8E8E93] uppercase transition-colors hover:text-white"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              </article>
            </ScrollFocusBlock>
          );
        })}
      </div>
    </div>
  );
};

const PortraitPlate: React.FC<{ member: Collaborator; isHovered: boolean }> = ({
  member,
  isHovered,
}) => {
  const { portrait, isUnrevealedPortrait, name } = member;
  return (
    <div>
      <div className="corner-brackets rounded-none border border-white/15 bg-black p-1 transition-colors duration-500 group-hover/portrait:border-white/40 group-hover:border-white/30">
        <div
          className="overflow-hidden bg-[#050505]"
          style={{ aspectRatio: String(portrait.aspectRatio || 0.75) }}
        >
          <WatercolorImage
            src={portrait.sources.w960}
            srcSet={`${portrait.sources.w480} 480w, ${portrait.sources.w960} 960w, ${portrait.sources.w1600} 1600w`}
            sizes="(max-width: 640px) 96px, 116px"
            width={portrait.width}
            height={portrait.height}
            alt={
              isUnrevealedPortrait
                ? `${name} — Masked Studio Silhouette Portrait`
                : `${name} — Studio Portrait`
            }
            loading="eager"
            decoding="async"
            hovered={isHovered}
            grayscaleAtRest={true}
            bloomColorOnHover={!isUnrevealedPortrait}
            restAmount={0.76}
            restFlow={0.72}
            restDirectionDeg={228}
            restDirectionStrength={0.74}
            restContrast={1.08}
            className="h-full w-full"
            imgClassName="transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover/portrait:scale-[1.03]"
          />
        </div>
      </div>
      {isUnrevealedPortrait && (
        <p className="mt-1.5 text-center font-mono text-[8px] tracking-[0.18em] text-[#7B7B82] uppercase">
          SEALED
        </p>
      )}
    </div>
  );
};
