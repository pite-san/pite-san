import {
  Briefcase,
  Car,
  Coffee,
  Gamepad2,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Plane,
  Repeat,
  ShoppingBag,
  Sparkles,
  Utensils,
  Zap,
} from 'lucide-react';
import { CategoryIconName, TransactionCategory } from '../../types/finance';
import { Translations } from '../../i18n/translations';

export const CATEGORY_ICONS: CategoryIconName[] = [
  'utensils',
  'car',
  'home',
  'graduation-cap',
  'shopping-bag',
  'gift',
  'coffee',
  'heart-pulse',
  'zap',
  'plane',
  'briefcase',
  'gamepad-2',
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
    case 'sparkles':
    default:
      return <Sparkles className={className} />;
  }
}

export function getCategoryDisplayName(
  category: TransactionCategory | undefined,
  t: Translations
): string {
  if (!category) return t.otherCategories;
  if (category.defaultKey && t.defaultCategories[category.defaultKey]) {
    return t.defaultCategories[category.defaultKey];
  }
  return category.name;
}
