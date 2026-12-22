import React, { useEffect, useState } from 'react';
import {
  Apple, BookOpen, Camera, Car, Dumbbell, Footprints, Headphones, HeartPulse, Home,
  Laptop, Luggage, Package, PawPrint, PenLine, Shirt, Smartphone, Sparkles, Tablet,
  ToyBrick, Tv, Watch, Wrench
} from 'lucide-react';

const ICONS = [
  [/phone|mobile/, Smartphone], [/laptop|computer|electronic/, Laptop],
  [/tablet/, Tablet], [/televis|\btv/, Tv], [/camera/, Camera],
  [/audio|speaker/, Headphones], [/wearable|watch/, Watch],
  [/shoe|footwear|sandal/, Footprints], [/cloth|wear|fashion|apparel/, Shirt],
  [/\bpet/, PawPrint], [/grocer|food|staple|rice|snack|beverage|dairy/, Apple],
  [/book|media/, BookOpen], [/station|office/, PenLine],
  [/sport|fitness|outdoor/, Dumbbell], [/health|wellness|medic/, HeartPulse],
  [/beauty|cosmetic|personal/, Sparkles], [/toy|baby|kid/, ToyBrick],
  [/luggage|travel|bag/, Luggage], [/auto|\bcar|vehicle/, Car],
  [/hardware|tool|electric|plumb/, Wrench], [/home|kitchen|appliance|furnit/, Home]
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
  const [, Icon] = ICONS.find(([pattern]) => pattern.test(text)) || [null, Package];
  return (
    <span className="thumb" style={{ width: size, height: size }}>
      <Icon size={size * 0.48} />
    </span>
  );
}
