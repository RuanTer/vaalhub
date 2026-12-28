import {
  Wrench, Zap, Sun, Car, Leaf, Sparkles, Shield, BrickWall, Scissors, Smile, Scale, Calculator,
  Stethoscope, PawPrint, Hammer, Paintbrush, Truck, GraduationCap, Utensils, Coffee, Pizza, Dumbbell,
  Building2, Briefcase, KeyRound, Bug, Flower2, Baby, Pill, Activity, Droplets, Fence, Home,
  Laptop, Cctv, AirVent, DoorOpen, CookingPot, Waves, TreePine, Trash2, BatteryCharging, Cake, Beef, Tent, Glasses, Printer, Globe, BedDouble, School,
  PartyPopper, Camera, Store, HeartPulse, Flame, Construction, Package, Gem, Landmark,
} from 'lucide-react';

/** One clean line icon per service page slug. Anything missing falls back to Store. */
const ICONS = {
  plumber: Wrench, plumbing: Droplets, electrician: Zap, electrical: Zap, fencing: Fence,
  painting: Paintbrush, roofing: Home, tiling: Construction, building: BrickWall, welding: Flame,
  landscaping: Flower2, 'garden-service': Leaf, solar: Sun, handyman: Hammer, waterproofing: Droplets,
  paving: Construction, mechanic: Car, 'panel-beater': Car, towing: Truck, 'car-wash': Sparkles,
  tyres: Car, dentist: Smile, doctor: Stethoscope, pharmacy: Pill, physiotherapy: Activity,
  vet: PawPrint, gym: Dumbbell, 'hair-salon': Scissors, 'beauty-salon': Gem, attorney: Scale,
  accountant: Calculator, insurance: Shield, 'estate-agent': Landmark, security: Shield,
  locksmith: KeyRound, 'pest-control': Bug, cleaning: Sparkles, removals: Package, creche: Baby,
  tutoring: GraduationCap, 'driving-school': Car, restaurant: Utensils, takeaway: Utensils,
  pizza: Pizza, steakhouse: Utensils, 'coffee-shop': Coffee, catering: Utensils,
  'function-venue': PartyPopper, 'wedding-venue': PartyPopper, photography: Camera,
  'computer-repairs': Laptop, cctv: Cctv, aircon: AirVent, 'gate-motors': DoorOpen, kitchens: CookingPot, 'building-supplies': Hammer,
  'swimming-pools': Waves, 'tree-felling': TreePine, 'rubble-removal': Trash2, 'auto-electrician': BatteryCharging, 'car-dealer': Car,
  courier: Package, cakes: Cake, butchery: Beef, 'party-hire': Tent, photographer: Camera, 'nail-salon': Gem, optometrist: Glasses,
  printing: Printer, 'web-design': Globe, 'guest-house': BedDouble, school: School,
  medical: HeartPulse, business: Briefcase, office: Building2,
};

export function serviceIcon(slug) {
  return ICONS[slug] || Store;
}
