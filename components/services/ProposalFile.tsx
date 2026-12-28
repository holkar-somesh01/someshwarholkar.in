"use client";

import Image from "next/image";
import type { RefObject } from "react";
import type { ProposalDefinition } from "@/config/services.config";

interface ProposalFileProps {
  readonly proposal: ProposalDefinition;
  readonly isOpen: boolean;
  readonly onOpen: () => void;
  readonly buttonRef: RefObject<HTMLButtonElement | null>;
  readonly showCaption?: boolean;
}

/**
 * Photorealistic closed leather proposal file placed directly on the wooden
 * tabletop. The embossed gold cover title is part of the image asset, so no
 * duplicate text or generic card overlay is rendered on the cover. Accessible
 * details are exposed via the semantic button label.
 */
export function ProposalFile({
  proposal,
  isOpen,
  onOpen,
  buttonRef,
  showCaption = false,
}: ProposalFileProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      data-active={isOpen}
      aria-expanded={isOpen}
      aria-haspopup="dialog"
      aria-label={`${proposal.title} — ${proposal.shortDescription} Open proposal details.`}
      title={proposal.shortDescription}
      onClick={onOpen}
      className="services-leather-file group relative flex w-full cursor-pointer flex-col items-center justify-end rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
    >
      {/* Grounded contact shadow on the wooden tabletop */}
      <span
        aria-hidden="true"
        className={`services-file-shadow pointer-events-none ${
          showCaption ? "bottom-[22px]" : ""
        }`}
      />

      {/* Consistent apparent physical height so all three files sit flush */}
      <span className="services-leather-media relative z-10 flex aspect-[5/6] w-full items-end justify-center">
        <Image
          src={proposal.assetPath}
          alt={`${proposal.title} leather proposal file`}
          width={proposal.imageWidth}
          height={proposal.imageHeight}
          loading="lazy"
          sizes="(max-width: 639px) 30vw, (max-width: 1023px) 26vw, 18vw"
          className="h-full w-auto max-w-full object-contain object-bottom drop-shadow-[0_12px_18px_rgba(12,6,2,0.52)]"
        />
      </span>

      {showCaption && (
        <span
          aria-hidden="true"
          className="mt-2 block text-center text-[11px] font-bold leading-tight tracking-[-0.01em] text-white [text-shadow:0_1px_4px_rgba(0,0,0,0.75)] sm:text-xs"
        >
          {proposal.title}
        </span>
      )}
    </button>
  );
}
