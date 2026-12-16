'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { checkBid } from '@/lib/bid-rules';
import { formatPrice } from '@/lib/format';
import { submitBid } from './actions';

type BidFormValues = {
  amount: string;
};

type BidFormProps = {
  auctionId: string;
  minimumInCents: number;
};

export function BidForm({ auctionId, minimumInCents }: BidFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BidFormValues>({
    defaultValues: {
      amount: '',
    },
  });

  // fehler von dapi
  const [serverError, setServerError] = useState<string | null>(null);

  // wenn gebot ok -> an die server function schicken
  async function onSubmit(values: BidFormValues) {
    setServerError(null);

    const result = await submitBid(auctionId, values.amount);

    if (result.error) {
      // abgelehnt -> grund anzeigen, eingabe stehen lassen
      setServerError(result.error);
    } else {
      // geklappt -> feld leeren
      reset();
    }
  }

  let buttonText = 'Place bid';
  if (isSubmitting) {
    buttonText = 'Placing…';
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4">
      <div className="space-y-1.5">
        <Label htmlFor="amount">Your bid (€)</Label>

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
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {buttonText}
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
        {serverError && (
          <p role="alert" className="text-sm text-destructive">
            {serverError}
          </p>
        )}
      </div>
    </form>
  );
}
