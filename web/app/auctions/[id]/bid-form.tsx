'use client';

import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { checkBid } from '@/lib/bid-rules';
import { formatPrice } from '@/lib/format';

type BidFormValues = {
  amount: string;
};

type BidFormProps = {
  minimumInCents: number;
};

export function BidForm({ minimumInCents }: BidFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BidFormValues>({
    defaultValues: {
      amount: '',
    },
  });

  // wenn gebot ok
  function onSubmit(values: BidFormValues) {
    console.log('valid bid:', values); // TEST
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4">
      <div className="space-y-1.5">
        <Label htmlFor="amount">Your bid (€)</Label>

        {/* feld und button nebeneinander */}
        <div className="flex gap-2">
          <Input
            id="amount"
            inputMode="decimal"
            className="h-9 w-40"
            aria-invalid={errors.amount !== undefined}
            aria-describedby="amount-hint amount-error"
            {...register('amount', {
              validate: (value) => checkBid(value, minimumInCents),
            })}
          />
          <Button type="submit" size="lg">
            Place bid
          </Button>
        </div>

        <p id="amount-hint" className="text-sm text-muted-foreground">
          Minimum bid: {formatPrice(minimumInCents)}
        </p>
        {errors.amount && (
          <p id="amount-error" className="text-sm text-destructive">
            {errors.amount.message}
          </p>
        )}
      </div>
    </form>
  );
}
