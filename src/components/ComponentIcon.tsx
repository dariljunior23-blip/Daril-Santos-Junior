import {
  Activity as ActivityIcon,
  Clock,
  Compass,
  MoveHorizontal,
  PenTool,
  PersonStanding,
  Scale,
} from 'lucide-react';
import { ComponentKey } from '../data/activities';

interface ComponentIconProps {
  component: ComponentKey;
  className?: string;
}

export function ComponentIcon({ component, className = 'w-5 h-5' }: ComponentIconProps) {
  switch (component) {
    case 'eq':
      return <Scale className={className} aria-hidden="true" />;
    case 'gl':
      return <ActivityIcon className={className} aria-hidden="true" />;
    case 'fi':
      return <PenTool className={className} aria-hidden="true" />;
    case 'es':
      return <Compass className={className} aria-hidden="true" />;
    case 'te':
      return <Clock className={className} aria-hidden="true" />;
    case 'co':
      return <PersonStanding className={className} aria-hidden="true" />;
    case 'la':
      return <MoveHorizontal className={className} aria-hidden="true" />;
  }
}
