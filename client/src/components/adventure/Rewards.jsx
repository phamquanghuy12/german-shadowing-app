import { useState } from 'react';
import { Gift, Map, Play, ShoppingBag } from 'lucide-react';
import { accessories, missions } from '../../utils/adventure';

export default function Rewards({ profile, award, onDaily, onJourney }) {
  const [shop, setShop] = useState(false);
  const goals = missions(profile);
  const ready = goals.every(([, value, target]) => value >= target);
  const hat = accessories.find(item => item.id === profile.equipped);
  return (
    <section className="studio-hero rounded-card border border-rule p-4 sm:p-6 space-y-5">
      <div className="grid gap-5 md:grid-cols-[1fr_auto]">
        <div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <h2 className="font-semibold text-lg">Nhiệm vụ hôm nay</h2>
            <span className="text-accent font-semibold">Combo ×{profile.combo}</span>
            <span className="text-muted">Kỷ lục {profile.record}</span>
          </div>
          <div className="my-4 space-y-3">
            {goals.map(([label, value, target]) => (
              <div key={label} className="text-xs">
                <div className="flex justify-between mb-1"><span>{label}</span><span>{Math.min(value, target)}/{target}</span></div>
                <div className="h-1.5 rounded-full bg-paper-3 overflow-hidden">
                  <div className="h-full rounded-full bg-accent motion-safe:transition-all" style={{width: Math.min(100, value / target * 100) + '%'}} />
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="studio-btn-primary" onClick={onDaily}><Play size={16}/>Học hôm nay</button>
            <button className="studio-btn" onClick={onJourney}><Map size={16}/>Khám phá nước Đức</button>
            <button className="studio-btn" disabled={!ready || profile.claimed} onClick={() => award({type:'chest'})}>
              <Gift size={16}/>{profile.claimed ? 'Đã mở rương' : 'Mở rương · 20 xu'}
            </button>
          </div>
        </div>
        <div className="rounded-card bg-paper-hi border border-rule p-4 text-center">
          <div key={profile.meals + profile.equipped} className="relative text-5xl pt-4 studio-hero-enter" aria-hidden="true">
            🦊<span className="absolute top-0 left-1/2 -translate-x-1/2 text-3xl">{hat?.icon}</span>
          </div>
          <p className="font-semibold my-2">Fuchs · Cấp {1 + Math.floor(profile.meals / 3)}</p>
          <p className="text-xs text-muted mb-3">{3 - profile.meals % 3} bữa để lên cấp · {profile.coins} xu</p>
          <div className="flex justify-center gap-2">
            <button className="studio-btn" disabled={profile.coins < 3} onClick={() => award({type:'feed'})}>Cho ăn · 3 xu</button>
            <button className="studio-btn" aria-label="Cửa hàng" aria-expanded={shop} onClick={() => setShop(!shop)}><ShoppingBag size={16}/></button>
          </div>
        </div>
      </div>
      {shop && <div className="flex flex-wrap gap-3">
        {accessories.map(item => {
          const owned = profile.owned.includes(item.id);
          const action = owned ? (hat === item ? 'Tháo' : 'Đội') : 'Mua · ' + item.price + ' xu';
          return <button key={item.id} className="studio-btn whitespace-normal" disabled={!owned && profile.coins < item.price}
            onClick={() => award({type:'equip',id:item.id})}>{item.icon} {item.name} · {action}</button>;
        })}
      </div>}
    </section>
  );
}
