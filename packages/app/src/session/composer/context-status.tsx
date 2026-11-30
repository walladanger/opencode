import { Show, createMemo } from "solid-js"
import { lastAssistantWithUsage } from "@opencode/client/solid"
import { useLanguage } from "@/runtime/i18n/language"
import type { useProviders } from "@/providers/catalog/providers"
import type { SessionModel } from "../model"

const toneBackground = {
  idle: "bg-v2-icon-icon-muted",
  success: "bg-v2-state-fg-success",
  warning: "bg-v2-state-fg-warning",
  danger: "bg-v2-state-fg-danger",
} as const

/**
 * The composer's context readout: a capacity line along the top edge plus a compact header row. Both follow the last
 * completed assistant step, matching the TUI, so the app and terminal agree on how full the context window is.
 */
export function ComposerContextStatus(props: {
  session: SessionModel
  providers: ReturnType<typeof useProviders>
}) {
  const language = useLanguage()

  const step = createMemo(() =>
    lastAssistantWithUsage(props.session.history.messages(), props.session.data.revertMessageID()),
  )

  const total = createMemo(() => {
    const tokens = step()?.tokens

    if (!tokens) return 0

    return tokens.input + tokens.output + tokens.reasoning + tokens.cache.read + tokens.cache.write
  })

  const percent = createMemo(() => {
    const message = step()

    if (!message) return null
    const model = props.providers.all().get(message.model.providerID)?.models[message.model.id]
    const limit = model?.limit.context

    if (!limit) return null

    return Math.min(100, Math.round((total() / limit) * 100))
  })

  const cachePercent = createMemo(() => {
    const tokens = step()?.tokens

    if (!tokens) return null
    const input = tokens.input + tokens.cache.read + tokens.cache.write

    if (input <= 0) return null

    return (tokens.cache.read / input) * 100
  })

  const hit = createMemo(() => {
    const value = cachePercent()

    return value === null ? null : value >= 90
  })

  const tone = createMemo(() => {
    const value = percent()

    if (value === null) return "idle"

    if (value >= 86) return "danger"

    if (value >= 60) return "warning"

    return "success"
  })

  const number = createMemo(
    () => new Intl.NumberFormat(language.intl(), { notation: "compact", maximumFractionDigits: 0 }),
  )

  const percentText = (value: number | null) =>
    value === null ? "0" : new Intl.NumberFormat(language.intl(), { maximumFractionDigits: 0 }).format(value)

  const cacheText = (value: number | null) =>
    value === null
      ? undefined
      : new Intl.NumberFormat(language.intl(), { maximumFractionDigits: 2 }).format(value)

  return (
    <>
      {/* The context capacity line, clipped to the composer's rounded corners by its overflow. */}
      <div data-slot="composer-context-line" aria-hidden="true" class="absolute inset-x-0 top-0 h-[2px]">
        <div
          class={`h-full ${toneBackground[tone()]} motion-reduce:transition-none`}
          style={{ width: `${percent() ?? 0}%`, transition: "width 300ms ease" }}
        />
      </div>
      <div
        data-slot="composer-context-status"
        class="flex items-center gap-2 px-3 pt-2 text-[12px] font-[440] leading-[var(--line-height-compact)] tracking-[-0.04px]"
      >
        <span class="flex items-center gap-1.5 text-v2-text-text-muted">
          <span class={`size-1.5 rounded-full ${toneBackground[tone()]}`} aria-hidden="true" />
          <span class="tabular-nums text-v2-text-text-base">{percentText(percent())}%</span>
        </span>
        <Show when={cachePercent() !== null}>
          <span class="text-v2-text-text-muted">
            {language.t("ui.composer.status.cache")} <span class="tabular-nums">{cacheText(cachePercent())}%</span>
          </span>
          <span
            class="rounded-[4px] px-1 py-px text-[11px] font-[530] leading-[var(--line-height-tight)]"
            classList={{
              "bg-v2-state-fg-success/15 text-v2-state-fg-success": hit() === true,
              "bg-v2-icon-icon-muted/15 text-v2-text-text-muted": hit() === false,
            }}
          >
            {language.t(hit() ? "ui.composer.status.hit" : "ui.composer.status.miss")}
          </span>
        </Show>
        <Show when={total() > 0}>
          <span class="ms-auto tabular-nums text-v2-text-text-muted">{number().format(total())}</span>
        </Show>
      </div>
    </>
  )
}
