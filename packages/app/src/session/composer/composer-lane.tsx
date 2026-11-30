import { createMemo, type ParentProps } from "solid-js"
import { useLanguage } from "@/runtime/i18n/language"
import { useSettings } from "@/settings/model"
import "./composer-lane.css"

/** Where the floating pills above the composer sit, in logical terms, following the background activity setting. */
export function useComposerLaneAlignment() {
  const language = useLanguage()
  const settings = useSettings()

  return createMemo(() => {
    const value = settings.general.backgroundActivity()

    if (value === "center") return "center"

    // Left/right are physical positions; Kobalte and flex alignment use logical start/end.
    return (value === "right") === (language.direction() === "rtl") ? "start" : "end"
  })
}

/** Where a pill's popover opens: below it, from the lane's aligned edge. The lane now sits inside the composer's
 * top edge, so its menus open downward over the input instead of up over the timeline. */
export function composerLanePlacement(alignment: "center" | "start" | "end") {
  return ({ center: "bottom", start: "bottom-start", end: "bottom-end" } as const)[alignment]
}

// The pills sit inside the composer, above the input. The lane collapses to nothing while every pill is hidden so an
// idle composer keeps its resting height; each pill renders `data-composer-pill`, which the rule keys on.
export function SessionComposerLane(props: ParentProps) {
  const alignment = useComposerLaneAlignment()

  return (
    <div
      data-component="session-composer-lane"
      data-alignment={alignment()}
      class="flex items-center gap-2 px-3 pt-1.5"
      classList={{
        "justify-start": alignment() === "start",
        "justify-center": alignment() === "center",
        "justify-end": alignment() === "end",
      }}
    >
      {props.children}
    </div>
  )
}
