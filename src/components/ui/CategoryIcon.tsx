import {
  Award,
  Banknote,
  BookOpen,
  Briefcase,
  Car,
  Coffee,
  Dumbbell,
  Film,
  Fuel,
  Gamepad2,
  Gift,
  GraduationCap,
  HandHeart,
  HeartPulse,
  Home,
  Laptop,
  Music,
  PawPrint,
  PiggyBank,
  Pill,
  Plane,
  Repeat,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Stethoscope,
  TrendingUp,
  Utensils,
  Wifi,
  Zap,
} from 'lucide-react';
import { CategoryIconName, Language, TransactionCategory } from '../../types/finance';
import { Translations } from '../../i18n/translations';

export const CATEGORY_ICONS: CategoryIconName[] = [
  'utensils',
  'coffee',
  'shopping-cart',
  'shopping-bag',
  'car',
  'fuel',
  'plane',
  'home',
  'wifi',
  'smartphone',
  'stethoscope',
  'pill',
  'dumbbell',
  'graduation-cap',
  'book-open',
  'shirt',
  'gift',
  'paw-print',
  'film',
  'gamepad-2',
  'music',
  'piggy-bank',
  'trending-up',
  'hand-heart',
  'briefcase',
  'laptop',
  'banknote',
  'award',
  'heart-pulse',
  'zap',
  'repeat',
  'sparkles',
];

export function CategoryIcon({
  name,
  className = 'w-4 h-4',
}: {
  name: CategoryIconName;
  className?: string;
}) {
  switch (name) {
    case 'utensils':
      return <Utensils className={className} />;
    case 'car':
      return <Car className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'graduation-cap':
      return <GraduationCap className={className} />;
    case 'shopping-bag':
      return <ShoppingBag className={className} />;
    case 'shopping-cart':
      return <ShoppingCart className={className} />;
    case 'gift':
      return <Gift className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    case 'heart-pulse':
      return <HeartPulse className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'plane':
      return <Plane className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'gamepad-2':
      return <Gamepad2 className={className} />;
    case 'repeat':
      return <Repeat className={className} />;
    case 'fuel':
      return <Fuel className={className} />;
    case 'wifi':
      return <Wifi className={className} />;
    case 'smartphone':
      return <Smartphone className={className} />;
    case 'stethoscope':
      return <Stethoscope className={className} />;
    case 'pill':
      return <Pill className={className} />;
    case 'dumbbell':
      return <Dumbbell className={className} />;
    case 'book-open':
      return <BookOpen className={className} />;
    case 'shirt':
      return <Shirt className={className} />;
    case 'paw-print':
      return <PawPrint className={className} />;
    case 'film':
      return <Film className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'piggy-bank':
      return <PiggyBank className={className} />;
    case 'trending-up':
      return <TrendingUp className={className} />;
    case 'hand-heart':
      return <HandHeart className={className} />;
    case 'laptop':
      return <Laptop className={className} />;
    case 'banknote':
      return <Banknote className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'sparkles':
    default:
      return <Sparkles className={className} />;
  }
}

/**
 * Resolves the label a category should render in the active language.
 *
 * Built-in categories keep using the shared translation table, while custom
 * categories prefer their stored bilingual labels (falling back to the legacy
 * `name` field for categories created before bilingual labels existed).
 */
export function getCategoryDisplayName(
  category: TransactionCategory | undefined,
  t: Translations,
  lang: Language = 'en'
): string {
  if (!category) return t.otherCategories;
  if (category.defaultKey && t.defaultCategories[category.defaultKey]) {
    return t.defaultCategories[category.defaultKey];
  }
  if (lang === 'my') {
    return category.labelMy?.trim() || category.labelEn?.trim() || category.name;
  }
  return category.labelEn?.trim() || category.labelMy?.trim() || category.name;
}
