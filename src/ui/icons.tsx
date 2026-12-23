import {
  Baby, Banknote, Bike, Book, BriefcaseBusiness, Bus, Car, Clapperboard, Coffee, Cpu, CreditCard, Dog, Droplet,
  Dumbbell, Fuel, Gamepad2, Gift, GraduationCap, Hammer, HeartPulse, House, Landmark, Leaf, type LucideIcon, Music, Palette,
  PiggyBank, Pill, Plane, ReceiptEuro, Repeat, Scissors, Shapes, Shirt, ShoppingBag, ShoppingCart, Smartphone, Sofa, TrainFront,
  TrendingUp, Utensils, Wifi, Wrench, Zap,
} from 'lucide-react';

/** Ícones que se podem escolher para uma categoria; a chave é o que fica guardado. */
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  'shopping-bag': ShoppingBag, 'shopping-cart': ShoppingCart, utensils: Utensils, coffee: Coffee, house: House, sofa: Sofa,
  receipt: ReceiptEuro, zap: Zap, droplet: Droplet, wifi: Wifi, smartphone: Smartphone, fuel: Fuel, car: Car, bus: Bus,
  train: TrainFront, bike: Bike, 'heart-pulse': HeartPulse, pill: Pill, dumbbell: Dumbbell, clapperboard: Clapperboard,
  music: Music, gamepad: Gamepad2, book: Book, palette: Palette, plane: Plane, 'trending-up': TrendingUp, 'piggy-bank': PiggyBank,
  landmark: Landmark, banknote: Banknote, 'credit-card': CreditCard, repeat: Repeat, cpu: Cpu, shirt: Shirt, scissors: Scissors,
  gift: Gift, baby: Baby, dog: Dog, leaf: Leaf, wrench: Wrench, hammer: Hammer, briefcase: BriefcaseBusiness,
  graduation: GraduationCap, shapes: Shapes,
};

export const iconFor = (id: string): LucideIcon => CATEGORY_ICONS[id] ?? Shapes;
