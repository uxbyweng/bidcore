'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  checkEndDate,
  checkPrice,
  checkText,
  DESCRIPTION_MAX_LENGTH,
  TITLE_MAX_LENGTH,
} from '@/lib/listing-rules';
import { createListing } from './actions';

type ListingFormValues = {
  title: string;
  description: string;
  startingPrice: string;
  endsAt: string;
};

// error message
function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) {
    return null;
  }
  return (
    <p id={id} className="text-sm text-destructive">
      {message}
    </p>
  );
}

// zeichenzähler "87/120", rot wenn zu lang
function CharCount({ length, max }: { length: number; max: number }) {
  let className = 'text-xs text-muted-foreground';
  if (length > max) {
    className = 'text-xs text-destructive';
  }

  return (
    // aria-hidden: screenreader bekommen die fehlermeldung, nicht jede zahl
    <span className={className} aria-hidden="true">
      {length}/{max}
    </span>
  );
}

export function ListingForm() {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ListingFormValues>({
    defaultValues: {
      title: '',
      description: '',
      startingPrice: '',
      endsAt: '',
    },
  });

  // api fehler (z.b. "endsAt must be in the future")
  const [serverError, setServerError] = useState<string | null>(null);

  // zeichenzähler
  const title = useWatch({ control, name: 'title' });
  const description = useWatch({ control, name: 'description' });

  // wenn alle regeln ok sind -> an server function schicken
  async function onSubmit(values: ListingFormValues) {
    setServerError(null);

    // datetime-local hat keine zeitzone ("2026-12-24T18:00")
    // im browser umwandeln -> iso-string mit user zeitzone
    let endsAt = '';
    if (values.endsAt !== '') {
      endsAt = new Date(values.endsAt).toISOString();
    }

    const result = await createListing({
      title: values.title,
      description: values.description,
      startingPrice: values.startingPrice,
      endsAt: endsAt,
    });

    // bei erfolg leitet der server weiter, wir kommen nur bei fehler hier an
    setServerError(result.error);
  }

  let buttonText = 'Create listing';
  if (isSubmitting) {
    buttonText = 'Creating…';
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mt-6 space-y-5"
    >
      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between">
          <Label htmlFor="title">Title</Label>
          <CharCount length={title.trim().length} max={TITLE_MAX_LENGTH} />
        </div>
        <Input
          id="title"
          aria-invalid={errors.title !== undefined}
          aria-describedby="title-error"
          {...register('title', {
            validate: (value) => checkText(value, 'Title', TITLE_MAX_LENGTH),
          })}
        />
        <FieldError id="title-error" message={errors.title?.message} />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between">
          <Label htmlFor="description">Description</Label>
          <CharCount
            length={description.trim().length}
            max={DESCRIPTION_MAX_LENGTH}
          />
        </div>
        <Textarea
          id="description"
          className="min-h-32"
          aria-invalid={errors.description !== undefined}
          aria-describedby="description-error"
          {...register('description', {
            validate: (value) =>
              checkText(value, 'Description', DESCRIPTION_MAX_LENGTH),
          })}
        />
        <FieldError
          id="description-error"
          message={errors.description?.message}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="startingPrice">Starting price (€)</Label>
        <Input
          id="startingPrice"
          inputMode="decimal"
          placeholder="19.99"
          aria-invalid={errors.startingPrice !== undefined}
          aria-describedby="startingPrice-error"
          {...register('startingPrice', { validate: checkPrice })}
        />
        <FieldError
          id="startingPrice-error"
          message={errors.startingPrice?.message}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="endsAt">End date (optional)</Label>
        <Input
          id="endsAt"
          type="datetime-local"
          aria-invalid={errors.endsAt !== undefined}
          aria-describedby="endsAt-hint endsAt-error"
          {...register('endsAt', { validate: (value) => checkEndDate(value) })}
        />
        <p id="endsAt-hint" className="text-sm text-muted-foreground">
          Without an end date, the auction runs for 3 days.
        </p>
        <FieldError id="endsAt-error" message={errors.endsAt?.message} />
      </div>

      {serverError && (
        <p role="alert" className="text-sm text-destructive">
          {serverError}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={isSubmitting}
      >
        {buttonText}
      </Button>
    </form>
  );
}
