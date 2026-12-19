import type { DeliverySlot } from '@/domain/types'
import { ChoiceTile } from './ChoiceTile'

type SlotSectionProps = {
  slots: DeliverySlot[]
  selectedId: string
  onSelect: (id: string) => void
}

export function SlotSection({ slots, selectedId, onSelect }: SlotSectionProps) {
  return (
    <fieldset>
      <legend className="sr-only">Landing window</legend>
      <div className="grid grid-cols-2 gap-2">
        {slots.map((slot) => (
          <ChoiceTile
            key={slot.id}
            name="delivery-slot"
            value={slot.id}
            checked={slot.id === selectedId}
            onChange={onSelect}
            title={slot.label}
            detail={slot.detail}
            className={slot.kind === 'express' ? 'col-span-2 py-4' : undefined}
          />
        ))}
      </div>
    </fieldset>
  )
}
