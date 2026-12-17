/**
 * The Phosphor icons a 2D marker can carry, and their drawings for a canvas. Every icon is measured, so a
 * marker centres what the icon draws rather than the empty square it comes in.
 */
import type { Icon } from '@phosphor-icons/react'
import {
  Airplane, Ambulance, Anchor, Armchair, Asterisk, At, Balloon, Bank, Barbell, Barricade, Baseball, Basket,
  Basketball, Bathtub, BatteryCharging, Bed, BeerStein, Bell, Bicycle, Binoculars, Boat, Bone, BookOpen, Bookmark,
  Boot, Bread, Bridge, Briefcase, Broadcast, Buildings, Bus, Cactus, Camera, Car, CarProfile, Carrot,
  CastleTurret, Cat, CellTower, Chair, ChargingStation, ChartBar, CheckFat, Church, Clock, Cloud, Coffee, Compass,
  Cookie, CookingPot, Cow, Crane, Cross, Crown, Cube, Diamond, Dog, Door, Drop, Ear, Egg, Elevator, Envelope, Eye,
  Eyeglasses, Factory, Faders, FireExtinguisher, FireTruck, FirstAid, FirstAidKit, Fish, Flag, Flame, FlowerLotus,
  FlowerTulip, Football, Footprints, ForkKnife, GameController, Garage, GasPump, Gavel, Gift, Globe,
  GraduationCap, Guitar, Hamburger, Hammer, Handbag, Headphones, Heart, Heartbeat, Hospital, House, HouseLine,
  IceCream, Island, Jeep, Key, Knife, Ladder, Lamp, Leaf, Lighthouse, Lightning, Lock, MapPin, MapTrifold,
  Martini, Medal, Megaphone, Microphone, Moon, Mosque, Motorcycle, Mountains, MusicNote, Newspaper, Oven, Package,
  PaintBrush, Pants, Park, PawPrint, Person, PersonSimpleBike, PersonSimpleRun, PersonSimpleSwim,
  PersonSimpleWalk, Phone, Pill, Pizza, Plant, PottedPlant, Prohibit, Racquet, Rainbow, Recycle, Ruler, Sailboat,
  Scissors, Scooter, SecurityCamera, Shield, ShieldCheck, ShieldWarning, ShirtFolded, ShoppingBag, ShoppingCart,
  Shower, Signpost, Siren, SketchLogo, Sneaker, Snowflake, SoccerBall, SolarPanel, Star, Stethoscope, Storefront,
  Student, Suitcase, Sun, Swap, Syringe, TShirt, Target, Taxi, Tent, TennisBall, Thermometer, Ticket, Toilet,
  Tooth, Tractor, TrafficCone, TrafficSignal, Train, TrainSimple, Tram, Trash, Tree, TreePalm, Trophy, Truck,
  Umbrella, User, Users, UsersThree, Van, VideoCamera, Wall, Warehouse, Warning, WarningCircle, Watch, Waves,
  WifiHigh, Wind, Windmill, Wine, Wrench,
} from '@phosphor-icons/react'
import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'

const ICONS = {
  Airplane, Ambulance, Anchor, Armchair, Asterisk, At, Balloon, Bank, Barbell, Barricade, Baseball, Basket,
  Basketball, Bathtub, BatteryCharging, Bed, BeerStein, Bell, Bicycle, Binoculars, Boat, Bone, BookOpen, Bookmark,
  Boot, Bread, Bridge, Briefcase, Broadcast, Buildings, Bus, Cactus, Camera, Car, CarProfile, Carrot,
  CastleTurret, Cat, CellTower, Chair, ChargingStation, ChartBar, CheckFat, Church, Clock, Cloud, Coffee, Compass,
  Cookie, CookingPot, Cow, Crane, Cross, Crown, Cube, Diamond, Dog, Door, Drop, Ear, Egg, Elevator, Envelope, Eye,
  Eyeglasses, Factory, Faders, FireExtinguisher, FireTruck, FirstAid, FirstAidKit, Fish, Flag, Flame, FlowerLotus,
  FlowerTulip, Football, Footprints, ForkKnife, GameController, Garage, GasPump, Gavel, Gift, Globe,
  GraduationCap, Guitar, Hamburger, Hammer, Handbag, Headphones, Heart, Heartbeat, Hospital, House, HouseLine,
  IceCream, Island, Jeep, Key, Knife, Ladder, Lamp, Leaf, Lighthouse, Lightning, Lock, MapPin, MapTrifold,
  Martini, Medal, Megaphone, Microphone, Moon, Mosque, Motorcycle, Mountains, MusicNote, Newspaper, Oven, Package,
  PaintBrush, Pants, Park, PawPrint, Person, PersonSimpleBike, PersonSimpleRun, PersonSimpleSwim,
  PersonSimpleWalk, Phone, Pill, Pizza, Plant, PottedPlant, Prohibit, Racquet, Rainbow, Recycle, Ruler, Sailboat,
  Scissors, Scooter, SecurityCamera, Shield, ShieldCheck, ShieldWarning, ShirtFolded, ShoppingBag, ShoppingCart,
  Shower, Signpost, Siren, SketchLogo, Sneaker, Snowflake, SoccerBall, SolarPanel, Star, Stethoscope, Storefront,
  Student, Suitcase, Sun, Swap, Syringe, TShirt, Target, Taxi, Tent, TennisBall, Thermometer, Ticket, Toilet,
  Tooth, Tractor, TrafficCone, TrafficSignal, Train, TrainSimple, Tram, Trash, Tree, TreePalm, Trophy, Truck,
  Umbrella, User, Users, UsersThree, Van, VideoCamera, Wall, Warehouse, Warning, WarningCircle, Watch, Waves,
  WifiHigh, Wind, Windmill, Wine, Wrench,
} satisfies Record<string, Icon>

export type IconName = keyof typeof ICONS
/** The weights the build keeps; see `phosphorWeights` in vite.config. */
export type IconWeight = 'regular' | 'bold' | 'fill'

const labelOf = (name: string) => {
  const words = name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^TShirt$/, 'T-shirt')
  return words[0] + words.slice(1).toLowerCase()
}

export const MARKER_ICONS = (Object.keys(ICONS) as IconName[]).map((name) => ({ name, label: labelOf(name), Icon: ICONS[name] as Icon }))
export const markerIcon = (name: IconName) => MARKER_ICONS.find((icon) => icon.name === name) ?? MARKER_ICONS[0]
export const isIconName = (name: unknown): name is IconName => typeof name === 'string' && Object.hasOwn(ICONS, name)

export type IconDrawing = {
  path: Path2D
  /** The middle of what it draws, and how far that reaches, in Phosphor's 256-unit square. */
  x: number
  y: number
  reach: number
}

/** The path data inside a Phosphor icon: each is a component holding its drawings by weight. */
function pathsOf(name: IconName, weight: IconWeight): string[] {
  const component = ICONS[name] as unknown as { render: (props: object, ref: null) => ReactElement<{ weights: Map<string, ReactNode> }> }
  const found: string[] = []
  const visit = (node: ReactNode) =>
    Children.forEach(node, (child) => {
      if (!isValidElement<{ d?: string; children?: ReactNode }>(child)) return
      if (child.props.d) found.push(child.props.d)
      visit(child.props.children)
    })
  visit(component.render({}, null).props.weights.get(weight))
  return found
}

const SAMPLES = 160
const drawings = new Map<string, IconDrawing>()

export function iconDrawing(name: IconName, weight: IconWeight): IconDrawing {
  const key = `${name}:${weight}`
  const known = drawings.get(key)
  if (known) return known
  const data = pathsOf(name, weight).join('')
  const measured = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  measured.setAttribute('d', data)
  const length = measured.getTotalLength()
  const points = Array.from({ length: SAMPLES }, (_, i) => measured.getPointAtLength((length * i) / SAMPLES))
  const xs = points.map((point) => point.x)
  const ys = points.map((point) => point.y)
  const x = (Math.min(...xs) + Math.max(...xs)) / 2
  const y = (Math.min(...ys) + Math.max(...ys)) / 2
  const drawing = { path: new Path2D(data), x, y, reach: Math.max(...points.map((point) => Math.hypot(point.x - x, point.y - y))) }
  drawings.set(key, drawing)
  return drawing
}
