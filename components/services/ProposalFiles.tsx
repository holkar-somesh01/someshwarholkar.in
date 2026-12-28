"use client";

import { useEffect, useRef } from "react";
import type {
  EnquiryContextData,
  ProposalDefinition,
  ProposalServiceSelection,
  RequirementId,
} from "@/config/services.config";
import { ProposalFile } from "@/components/services/ProposalFile";
import { ProposalBook } from "@/components/services/ProposalBook";

interface ProposalFilesProps {
  readonly proposals: readonly ProposalDefinition[];
  readonly activeRequirementId: RequirementId | null;
  readonly serviceSelection: ProposalServiceSelection;
  readonly onOpenProposal: (requirementId: RequirementId) => void;
  readonly onCloseProposal: () => void;
  readonly onChangeServiceSelection: (
    selection: ProposalServiceSelection
  ) => void;
  readonly onContinueToContact: (requirementId: RequirementId) => void;
  readonly onSelectChapterEnquiry?: (enquiry: EnquiryContextData) => void;
  readonly layout?: "desktop" | "mobile-table";
  readonly renderModal?: boolean;
}

/**
 * Group of three closed leather proposal files placed on the desk.
 * Ensures only one proposal document can be open at a time and restores
 * keyboard focus to the triggering file when closed.
 */
export function ProposalFiles({
  proposals,
  activeRequirementId,
  onOpenProposal,
  onCloseProposal,
  onSelectChapterEnquiry,
  layout = "desktop",
  renderModal = true,
}: ProposalFilesProps) {
  const newProjectRef = useRef<HTMLButtonElement>(null);
  const upgradeRef = useRef<HTMLButtonElement>(null);
  const supportRef = useRef<HTMLButtonElement>(null);
  const lastOpenedIdRef = useRef<RequirementId | null>(null);

  const getRef = (id: RequirementId) => {
    if (id === "new-project") return newProjectRef;
    if (id === "upgrade") return upgradeRef;
    return supportRef;
  };

  useEffect(() => {
    if (!renderModal) return;

    if (activeRequirementId) {
      lastOpenedIdRef.current = activeRequirementId;
      return;
    }

    if (lastOpenedIdRef.current) {
      const target = getRef(lastOpenedIdRef.current).current;
      lastOpenedIdRef.current = null;
      target?.focus();
    }
  }, [activeRequirementId, renderModal]);

  return (
    <>
      <div
        className={
          layout === "desktop"
            ? "grid w-full grid-cols-3 items-end gap-3 lg:gap-4"
            : "grid w-full grid-cols-3 items-end gap-2.5 sm:gap-4"
        }
      >
        {proposals.map((proposal) => (
          <ProposalFile
            key={proposal.id}
            proposal={proposal}
            isOpen={activeRequirementId === proposal.id}
            onOpen={() => onOpenProposal(proposal.id)}
            buttonRef={getRef(proposal.id)}
            showCaption={layout === "mobile-table"}
          />
        ))}
      </div>

      {renderModal && activeRequirementId && (
        <ProposalBook
          key={activeRequirementId}
          proposalType={activeRequirementId}
          onClose={onCloseProposal}
          onSelectChapterEnquiry={(enquiry) => {
            onSelectChapterEnquiry?.(enquiry);
            onCloseProposal();
          }}
        />
      )}
    </>
  );
}
