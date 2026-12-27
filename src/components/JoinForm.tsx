import { useId, useState, type FormEvent } from 'react';
import { z } from 'zod';
import { safeGetStorage, safeParseJson, safeSetStorage } from '@/lib/utils';

const JoinSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name, at least 2 characters.'),
  contact: z
    .string()
    .trim()
    .min(5, 'Enter an email address or 10-digit phone number.')
    .refine(
      (value) => value.includes('@') || /\d{10}/.test(value.replace(/\D/g, '')),
      'Enter a valid email address or 10-digit phone number.',
    ),
  interest: z.enum([
    'Weekend school visits',
    'Awareness and cultural outreach',
    'Epiphany writing and design',
    'Events and outreach',
    'Technical and web',
  ]),
  oneSaturday: z.boolean(),
  message: z.string().trim().max(400, 'Keep your note under 400 characters.').optional(),
});

type JoinValues = z.infer<typeof JoinSchema>;

const INTEREST_OPTIONS: Array<JoinValues['interest']> = [
  'Weekend school visits',
  'Awareness and cultural outreach',
  'Epiphany writing and design',
  'Events and outreach',
  'Technical and web',
];

const JOIN_STORAGE_KEY = 'ewt_join_submissions_v1';

interface JoinFormProps {
  compact?: boolean;
  defaultInterest?: JoinValues['interest'];
}

export function JoinForm({ compact = false, defaultInterest = 'Weekend school visits' }: JoinFormProps) {
  const formId = useId();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [interest, setInterest] = useState<JoinValues['interest']>(defaultInterest);
  const [oneSaturday, setOneSaturday] = useState(true);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof JoinValues, string>>>({});
  const [submitted, setSubmitted] = useState<JoinValues | null>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = JoinSchema.safeParse({
      name,
      contact,
      interest,
      oneSaturday,
      message,
    });

    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof JoinValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof JoinValues;
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const existing = safeParseJson<Array<JoinValues & { createdAt: string }>>(
      safeGetStorage(JOIN_STORAGE_KEY),
      [],
    );
    existing.push({ ...parsed.data, createdAt: new Date().toISOString() });
    safeSetStorage(JOIN_STORAGE_KEY, JSON.stringify(existing));
    setSubmitted(parsed.data);
  }

  function buildMailtoHref(values: JoinValues): string {
    const subject = encodeURIComponent(`EWT Join Request: ${values.name}`);
    const body = encodeURIComponent(
      [
        `Name: ${values.name}`,
        `Contact: ${values.contact}`,
        `Interest: ${values.interest}`,
        `Can give one Saturday: ${values.oneSaturday ? 'Yes' : 'Not yet'}`,
        values.message ? `Message: ${values.message}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    );
    return `mailto:tcetewt@gmail.com?subject=${subject}&body=${body}`;
  }

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-[24px] bg-oat p-6"
      >
        <p className="font-mono-label text-[13px] text-brass-ink">Saved locally on this device</p>
        <h3 className="mt-2 font-display text-[28px] leading-tight text-espresso">
          You are on the sheet, {submitted.name}
        </h3>
        <p className="mt-3 max-w-[54ch] text-[15px] leading-relaxed text-ink-2">
          This preview saves on this device. Send the prefilled email to <span className="font-mono-label text-espresso">tcetewt@gmail.com</span> so programme officers get your note.
        </p>

        <dl className="mt-6 grid gap-4 border-t border-rule pt-5 text-[14px] sm:grid-cols-2">
          <div>
            <dt className="font-mono-label text-[13px] text-ink-2">Track</dt>
            <dd className="mt-1 font-medium text-ink">{submitted.interest}</dd>
          </div>
          <div>
            <dt className="font-mono-label text-[13px] text-ink-2">One Saturday</dt>
            <dd className="mt-1 font-medium text-ink">
              {submitted.oneSaturday ? 'Confirmed for one Saturday' : 'Weekday / flexible'}
            </dd>
          </div>
          <div>
            <dt className="font-mono-label text-[13px] text-ink-2">Last orientation</dt>
            <dd className="mt-1 text-ink">24 Jul 2026, Epiphany 8.1 p.34</dd>
          </div>
          <div>
            <dt className="font-mono-label text-[13px] text-ink-2">Where to meet</dt>
            <dd className="mt-1 text-ink">A Block, TCET Campus, Kandivali East</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <a
            href={buildMailtoHref(submitted)}
            className="btn-arch-dark"
          >
            Send to tcetewt@gmail.com
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(null);
              setName('');
              setContact('');
              setMessage('');
            }}
            className="btn-arch-inv"
          >
            Submit another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="w-full"
      aria-label="Join TCET-EWT in 5 fields"
    >
      <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${formId}-name`} className="text-[13px] font-medium text-espresso">
            Full name
          </label>
          <input
            id={`${formId}-name`}
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${formId}-name-err` : undefined}
            className="min-h-[46px] w-full rounded-[10px] border border-rule-strong/70 bg-[#FFFBF5] px-3.5 text-[15px] text-espresso placeholder:text-ink-2/60 transition-colors duration-150 focus:border-espresso focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
            placeholder="Your name"
          />
          {errors.name && (
            <p id={`${formId}-name-err`} className="text-[13px] text-stamp-ink">
              {errors.name}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${formId}-contact`} className="text-[13px] font-medium text-espresso">
            Email or phone
          </label>
          <input
            id={`${formId}-contact`}
            name="contact"
            type="text"
            autoComplete="email"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            aria-invalid={Boolean(errors.contact)}
            aria-describedby={errors.contact ? `${formId}-contact-err` : undefined}
            className="min-h-[46px] w-full rounded-[10px] border border-rule-strong/70 bg-[#FFFBF5] px-3.5 text-[15px] text-espresso placeholder:text-ink-2/60 transition-colors duration-150 focus:border-espresso focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
            placeholder="you@college.edu or 10 digits"
          />
          {errors.contact && (
            <p id={`${formId}-contact-err`} className="text-[13px] text-stamp-ink">
              {errors.contact}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor={`${formId}-interest`} className="text-[13px] font-medium text-espresso">
            Where would you like to help first
          </label>
          <select
            id={`${formId}-interest`}
            name="interest"
            value={interest}
            onChange={(e) => setInterest(e.target.value as JoinValues['interest'])}
            className="min-h-[46px] w-full rounded-[10px] border border-rule-strong/70 bg-[#FFFBF5] px-3.5 text-[15px] text-espresso transition-colors duration-150 focus:border-espresso focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
          >
            {INTEREST_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor={`${formId}-message`} className="text-[13px] font-medium text-espresso">
            Note <span className="font-normal text-ink-2">(optional)</span>
          </label>
          <textarea
            id={`${formId}-message`}
            name="message"
            rows={compact ? 2 : 3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? `${formId}-message-err` : undefined}
            className="min-h-[76px] w-full resize-y rounded-[10px] border border-rule-strong/70 bg-[#FFFBF5] px-3.5 py-2.5 text-[15px] text-espresso placeholder:text-ink-2/60 transition-colors duration-150 focus:border-espresso focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
            placeholder="Department, year, or question"
          />
          {errors.message && (
            <p id={`${formId}-message-err`} className="text-[13px] text-stamp-ink">
              {errors.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor={`${formId}-saturday`}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-2.5 text-[14px] text-espresso"
          >
            <input
              id={`${formId}-saturday`}
              name="oneSaturday"
              type="checkbox"
              checked={oneSaturday}
              onChange={(e) => setOneSaturday(e.target.checked)}
              className="h-4 w-4 rounded border-rule-strong accent-coral"
            />
            <span>I can give one Saturday this semester</span>
          </label>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 border-t border-rule/80 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          className="btn-press inline-flex min-h-[48px] items-center justify-center rounded-[12px] bg-espresso px-6 text-[15px] font-medium text-cream transition-colors duration-150 hover:bg-cloth-mid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
        >
          Ask to join a Saturday
        </button>
        <p className="font-mono-label text-[13px] text-ink-2">
          Saved on this device
        </p>
      </div>
    </form>
  );
}
