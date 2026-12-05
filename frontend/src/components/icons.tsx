/**
 * Single icon set for the app (Phosphor). Names match how components use them,
 * so icons can be swapped here without touching screens.
 */
import type { Icon as PhIcon, IconProps, IconWeight } from '@phosphor-icons/react'
import {
  ArrowCounterClockwise,
  ArrowLeft as PhArrowLeft,
  ArrowSquareOut,
  ArrowUp as PhArrowUp,
  BatteryHigh,
  CaretDown,
  CaretLeft,
  CaretRight,
  ChatCircleText,
  Check as PhCheck,
  CheckCircle,
  Compass as PhCompass,
  Copy as PhCopy,
  DotsSixVertical,
  ImageBroken,
  Lock as PhLock,
  MagnifyingGlass,
  Minus as PhMinus,
  Package as PhPackage,
  Pause as PhPause,
  Play as PhPlay,
  Plus as PhPlus,
  Receipt,
  SealCheck,
  ShoppingBagOpen,
  SquaresFour,
  Storefront,
  Trash,
  Truck as PhTruck,
  Wallet,
  Warning,
  WarningCircle,
  X as PhX,
} from '@phosphor-icons/react'

type Props = IconProps & { strokeWidth?: number }

function make(C: PhIcon, weight: IconWeight = 'regular') {
  const Wrapped = ({ strokeWidth: _ignored, className, ...rest }: Props) => (
    <C weight={weight} className={className ? `shrink-0 ${className}` : 'shrink-0'} {...rest} />
  )
  return Wrapped
}

export const AlertCircle = make(WarningCircle)
export const AlertTriangle = make(Warning)
export const ArrowLeft = make(PhArrowLeft, 'bold')
export const ArrowUp = make(PhArrowUp, 'bold')
export const BatteryMedium = make(BatteryHigh)
export const Boxes = make(Wallet)
export const Check = make(PhCheck, 'bold')
export const CheckCircle2 = make(CheckCircle, 'fill')
export const ChevronDown = make(CaretDown, 'bold')
export const ChevronLeft = make(CaretLeft, 'bold')
export const ChevronRight = make(CaretRight, 'bold')
export const Compass = make(PhCompass)
export const Copy = make(PhCopy)
export const ExternalLink = make(ArrowSquareOut)
export const ImageOff = make(ImageBroken, 'light')
export const LayoutDashboard = make(SquaresFour)
export const LayoutGrid = make(SquaresFour, 'light')
export const Lock = make(PhLock)
export const Minus = make(PhMinus, 'bold')
export const Package = make(PhPackage)
export const PackageSearch = make(Receipt)
export const PackageX = make(PhPackage, 'light')
export const Pause = make(PhPause, 'fill')
export const Play = make(PhPlay, 'fill')
export const Plus = make(PhPlus, 'bold')
export const ReceiptText = make(Receipt)
export const RotateCcw = make(ArrowCounterClockwise)
export const Search = make(MagnifyingGlass)
export const SearchX = make(MagnifyingGlass, 'light')
export const ShieldCheck = make(SealCheck)
export const ShoppingBag = make(ShoppingBagOpen)
export const Trash2 = make(Trash)
export const Truck = make(PhTruck)
export const X = make(PhX, 'bold')
export const Grip = make(DotsSixVertical, 'bold')
export const Chat = make(ChatCircleText, 'fill')
export const Store = make(Storefront)
