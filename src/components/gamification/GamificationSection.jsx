import { Star, Flame, Trophy, Crown, Target, Calendar, Banknote, Medal, Lock } from 'lucide-react';
import Card from '../ui/Card';
import { BADGE_DEFINITIONS } from '../../lib/constants';

const iconMap = { Star, Flame, Trophy, Crown, Target, Calendar, Banknote, Medal };

export default function GamificationSection({ badges, streak }) {
  return (
    <div className="space-y-3 animate-fade-in">
      {/* Streak */}
      <Card>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl" style={{ backgroundColor: 'var(--color-bg)' }}>
            🔥
          </div>
          <div>
            <p className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>{streak.current || 0} dage</p>
            <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              Nuværende streak {streak.longest > 0 && `(Længste: ${streak.longest})`}
            </p>
          </div>
        </div>
      </Card>

      {/* Badges */}
      <Card>
        <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>Badges</h3>
        <div className="grid grid-cols-2 gap-3">
          {BADGE_DEFINITIONS.map(badge => {
            const earned = badges.includes(badge.id);
            const Icon = iconMap[badge.icon] || Star;
            return (
              <div
                key={badge.id}
                className="p-3 rounded-xl text-center"
                style={{
                  backgroundColor: earned ? 'var(--color-bg)' : 'var(--color-bg)',
                  opacity: earned ? 1 : 0.4,
                }}
              >
                <div className="w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-2"
                  style={{ backgroundColor: earned ? 'var(--color-primary)' + '20' : 'var(--color-border)' }}>
                  {earned ? (
                    <Icon size={20} style={{ color: 'var(--color-primary)' }} />
                  ) : (
                    <Lock size={16} style={{ color: 'var(--color-text-secondary)' }} />
                  )}
                </div>
                <p className="text-xs font-semibold" style={{ color: 'var(--color-text)' }}>{badge.name}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>{badge.description}</p>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
