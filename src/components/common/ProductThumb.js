import React, { useEffect, useState } from 'react';
import {
  Apple, BookOpen, Camera, Car, Dumbbell, Footprints, Headphones, HeartPulse, Home,
  Laptop, Luggage, Package, PawPrint, PenLine, Shirt, Smartphone, Sparkles, Tablet,
  ToyBrick, Tv, Watch, Wrench
} from 'lucide-react';

const ICONS = [
  [/phone|mobile/, Smartphone, '#8b7cff'], [/laptop|computer|electronic/, Laptop, '#55b8e8'],
  [/tablet/, Tablet, '#38bdf8'], [/televis|\btv/, Tv, '#a78bfa'], [/camera/, Camera, '#f472b6'],
  [/audio|speaker/, Headphones, '#fb923c'], [/wearable|watch/, Watch, '#2dd4bf'],
  [/shoe|footwear|sandal/, Footprints, '#fbbf24'], [/cloth|wear|fashion|apparel/, Shirt, '#f0788b'],
  [/\bpet/, PawPrint, '#d6a06c'], [/grocer|food|staple|rice|snack|beverage|dairy/, Apple, '#82c66b'],
  [/book|media/, BookOpen, '#60a5fa'], [/station|office/, PenLine, '#94a3b8'],
  [/sport|fitness|outdoor/, Dumbbell, '#34d399'], [/health|wellness|medic/, HeartPulse, '#fb7185'],
  [/beauty|cosmetic|personal/, Sparkles, '#e58bb5'], [/toy|baby|kid/, ToyBrick, '#facc15'],
  [/luggage|travel|bag/, Luggage, '#22d3ee'], [/auto|\bcar|vehicle/, Car, '#cbd5e1'],
  [/hardware|tool|electric|plumb/, Wrench, '#f59e0b'], [/home|kitchen|appliance|furnit/, Home, '#4ade80']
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
  const [, Icon, color] = ICONS.find(([pattern]) => pattern.test(text)) || [null, Package, '#94a3b8'];
  return (
    <span className="thumb" style={{ width: size, height: size, color, background: `${color}22` }}>
      <Icon size={size * 0.48} />
    </span>
  );
}
