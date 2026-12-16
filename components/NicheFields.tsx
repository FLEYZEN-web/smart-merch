'use client';
import { useState } from 'react';
import { Field } from '@/components/AuthShell';
import { NICHES, NICHE_LABELS, NICHE_OTHER_MAX, type Niche } from '@/lib/niches';

/**
 * Niche select + "Інше" free-text field. Form field names: `niche`, `niche_other`.
 * The placeholder option is disabled, so only a real niche can be picked.
 */
export default function NicheFields({
  defaultNiche, defaultOther, errors,
}: {
  defaultNiche?: string | null;
  defaultOther?: string | null;
  errors: { niche?: string; niche_other?: string };
}) {
  const [niche, setNiche] = useState<string>(defaultNiche ?? '');

  return (
    <>
      <Field id="niche" label="Ніша бізнесу" error={niche ? undefined : errors.niche}>
        <select
          id="niche"
          name="niche"
          className="form-select"
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          aria-invalid={!niche && errors.niche ? true : undefined}
        >
          <option value="" disabled>Оберіть нішу бізнесу</option>
          {NICHES.map((n: Niche) => (
            <option key={n} value={n}>{NICHE_LABELS[n]}</option>
          ))}
        </select>
      </Field>
      {niche === 'other' && (
        <div className="form-field--reveal">
          <Field id="niche_other" label="Ваша ніша" error={errors.niche_other}>
            <input
              id="niche_other"
              name="niche_other"
              className="form-input"
              defaultValue={defaultOther ?? ''}
              placeholder="Наприклад: фітнес-клуб, квітковий магазин"
              maxLength={NICHE_OTHER_MAX}
              autoComplete="off"
              autoFocus={defaultNiche !== 'other'}
              aria-invalid={errors.niche_other ? true : undefined}
            />
          </Field>
        </div>
      )}
    </>
  );
}

/** Reads + validates niche fields from FormData. */
export function readNiche(f: FormData) {
  const niche = String(f.get('niche') ?? '');
  const other = niche === 'other' ? String(f.get('niche_other') ?? '').trim() : '';
  const errors: { niche?: string; niche_other?: string } = {};
  if (!(NICHES as readonly string[]).includes(niche)) errors.niche = 'Оберіть нішу бізнесу';
  else if (niche === 'other') {
    if (other.length < 2) errors.niche_other = 'Коротко опишіть ваш бізнес (мінімум 2 символи)';
    else if (other.length > NICHE_OTHER_MAX) errors.niche_other = `Максимум ${NICHE_OTHER_MAX} символів`;
  }
  return { niche, niche_other: niche === 'other' ? other : null, errors };
}
