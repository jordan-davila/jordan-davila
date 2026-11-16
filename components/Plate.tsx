import { InkPlate as StagePlate, type InkPlateProps } from '@/components/ink/InkPlate'
import { warnMissingPlate } from '@/lib/plates'

/** The site plate holder adds development diagnostics to the stage contract. */
export function InkPlate(props: InkPlateProps) {
  warnMissingPlate(props.plate)
  return <StagePlate {...props} />
}
