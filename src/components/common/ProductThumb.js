import React, { useEffect, useState } from 'react';
import {
  Apple, BookOpen, Camera, Car, Dumbbell, Footprints, Headphones, HeartPulse, Home,
  Laptop, Luggage, Package, PawPrint, PenLine, Shirt, Smartphone, Sparkles, Tablet,
  ToyBrick, Tv, Watch, Wrench
} from 'lucide-react';

const ICONS = [
  [/phone|mobile/, Smartphone, 'violet'], [/laptop|computer|electronic/, Laptop, 'sky'],
  [/tablet/, Tablet, 'mint'], [/televis|\btv/, Tv, 'lamp'], [/camera/, Camera, 'coral'],
  [/audio|speaker/, Headphones, 'pink'], [/wearable|watch/, Watch, 'lime'],
  [/shoe|footwear|sandal/, Footprints, 'violet'], [/cloth|wear|fashion|apparel/, Shirt, 'sky'],
  [/\bpet/, PawPrint, 'mint'], [/grocer|food|staple|rice|snack|beverage|dairy/, Apple, 'lamp'],
  [/book|media/, BookOpen, 'coral'], [/station|office/, PenLine, 'pink'],
  [/sport|fitness|outdoor/, Dumbbell, 'lime'], [/health|wellness|medic/, HeartPulse, 'violet'],
  [/beauty|cosmetic|personal/, Sparkles, 'sky'], [/toy|baby|kid/, ToyBrick, 'mint'],
  [/luggage|travel|bag/, Luggage, 'lamp'], [/auto|\bcar|vehicle/, Car, 'coral'],
  [/hardware|tool|electric|plumb/, Wrench, 'pink'], [/home|kitchen|appliance|furnit/, Home, 'lime']
];

// Shows the product photo, or an icon that matches its category.
export default function ProductThumb({ product, size = 42 }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [product.imageUrl]);

  if (product.imageUrl && !broken) {
    return (
      <img className="thumb" src={product.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer"
        width={size} height={size} onError={() => setBroken(true)} />
    );
  }
  const text = (product.category || '').toLowerCase();
  const [, Icon, color] = ICONS.find(([pattern]) => pattern.test(text)) || [null, Package, 'violet'];
  return (
    <span className="thumb" style={{ width: size, height: size, '--tile': `var(--${color})` }}>
      <Icon size={size * 0.48} />
    </span>
  );
}
