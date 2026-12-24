import { type LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface KpiCardProps {
  title: string;
  value: string;
  delta?: string;
  deltaTone?: 'positive' | 'negative' | 'neutral';
  description?: string;
  icon: LucideIcon;
}

export function KpiCard({
  title,
  value,
  delta,
  deltaTone = 'neutral',
  description,
  icon: Icon,
}: KpiCardProps) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-muted-foreground">{title}</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-foreground">
            <Icon className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-3 flex items-baseline gap-2.5">
          <span className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
            {value}
          </span>
          {delta && (
            <span
              className={cn(
                'text-xs font-semibold',
                deltaTone === 'positive' && 'text-emerald-600 dark:text-emerald-400',
                deltaTone === 'negative' && 'text-rose-600 dark:text-rose-400',
                deltaTone === 'neutral' && 'text-muted-foreground'
              )}
            >
              {delta}
            </span>
          )}
        </div>
        {description && (
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}
