"use client";

import { useState } from "react";

import { EventForm } from "@/components/events/event-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { EventRecord } from "@/types/event";

interface EventEditDialogProps {
  event: EventRecord;
  onClose: () => void;
  onUpdated: (event: EventRecord) => void;
  onEventUnavailable: (eventId: string) => void;
}

export function EventEditDialog({
  event,
  onClose,
  onUpdated,
  onEventUnavailable,
}: EventEditDialogProps) {
  const [isSaving, setIsSaving] = useState(false);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && isSaving) return;
        if (!open) onClose();
      }}
    >
      <DialogContent
        showCloseButton={!isSaving}
        className="max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-1.5rem)] gap-0 overflow-y-auto rounded-2xl p-0 ring-1 ring-foreground/10 sm:max-w-3xl"
      >
        <DialogHeader className="border-b border-border/70 bg-muted/30 px-5 py-5 pr-14 text-left sm:px-6 sm:py-6 sm:pr-14">
          <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            Edit event
          </p>
          <DialogTitle className="font-heading text-2xl leading-tight font-semibold">
            Update your event details
          </DialogTitle>
          <DialogDescription className="mt-1 max-w-2xl text-sm leading-6">
            Change only what you need. Only the modified fields are sent when
            you save.
          </DialogDescription>
        </DialogHeader>

        <EventForm
          key={event._id}
          event={event}
          embedded
          onCancel={onClose}
          onUpdated={onUpdated}
          onSubmittingChange={setIsSaving}
          onEventUnavailable={onEventUnavailable}
        />
      </DialogContent>
    </Dialog>
  );
}
