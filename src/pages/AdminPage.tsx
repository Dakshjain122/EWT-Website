import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';
import { useSnapshot } from '@/hooks/useSnapshot';
import { usePageMeta } from '@/hooks/usePageMeta';
import { applySnapshot, loadDraft, resetSnapshot } from '@/lib/snapshot-loader';
import { cn, getVerifiedImagePaths } from '@/lib/utils';
import type { SnapshotData } from '@/types/snapshot';

const AUTH_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const AUTH_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const IS_CONFIGURED = Boolean(AUTH_URL && AUTH_KEY);
const VERIFIED_IMAGES = getVerifiedImagePaths();

type ArchiveItem = SnapshotData['epiphany']['archive'][number];
type EventItem = SnapshotData['events'][number];
type ProgrammeItem = SnapshotData['programmes'][number];
type ImpactItem = SnapshotData['impact'][number];

const TABS = ['Site & images', 'Events', 'Magazines', 'Programmes & impact'] as const;
type Tab = (typeof TABS)[number];

async function fileToWebpDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/webp', 0.82);
}

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="font-mono-label text-[13px] text-ink-2">{label}</span>
      <div className="mt-1.5">{children}</div>
      {hint && <span className="mt-1 block text-[12px] text-ink-2">{hint}</span>}
    </label>
  );
}

function Card({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[28px] bg-cream p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-rule pb-4">
        <div>
          <h2 className="font-display text-[24px] leading-tight text-espresso">{title}</h2>
          {subtitle && <p className="mt-1 text-[14px] text-ink-2">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function ImageField({
  label,
  value,
  onChange,
  consentVerified,
  onConsentChange,
}: {
  label: string;
  value: string | null | undefined;
  onChange: (value: string) => void;
  consentVerified?: boolean;
  onConsentChange?: (checked: boolean) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      onChange(await fileToWebpDataUrl(file));
    } catch {
      setError('Could not read that image. Try JPG, PNG, or WebP.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-[20px] bg-oat p-4">
      <div className="flex flex-wrap items-start gap-4">
        <div className="h-[72px] w-[96px] shrink-0 overflow-hidden rounded-[8px] bg-cream">
          {value && <img src={value} alt={label} className="size-full object-cover" />}
        </div>
        <div className="min-w-[220px] flex-1 space-y-2">
          <p className="font-mono-label text-[13px] text-ink-2">{label}</p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => fileRef.current?.click()}
              className="btn-press inline-flex min-h-[40px] items-center rounded-full bg-espresso px-4 font-mono-label text-[13px] text-cream disabled:opacity-50"
            >
              {busy ? 'Processing…' : 'Upload image'}
            </button>
            <select
              aria-label={`${label} library`}
              value={VERIFIED_IMAGES.includes(value ?? '') ? (value ?? '') : ''}
              onChange={(e) => e.target.value && onChange(e.target.value)}
              className="register-input min-h-[40px] w-auto max-w-full flex-1 text-[13px]"
            >
              <option value="">Pick from site library…</option>
              {VERIFIED_IMAGES.map((path) => (
                <option key={path} value={path}>
                  {path.replace('/images/', '')}
                </option>
              ))}
            </select>
          </div>
          <input
            type="text"
            aria-label={`${label} path`}
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... or uploaded image"
            className="register-input min-h-[40px] text-[13px]"
          />
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
          {error && <p className="text-[12px] text-stamp-ink">{error}</p>}
          {onConsentChange && (
            <label className="flex items-center gap-2 pt-1 text-[13px] text-ink-2">
              <input
                type="checkbox"
                checked={Boolean(consentVerified)}
                onChange={(e) => onConsentChange(e.target.checked)}
              />
              Written consent verified (required if children appear)
            </label>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const snapshot = useSnapshot();
  const [draft, setDraft] = useState<SnapshotData>(() => loadDraft() ?? snapshot);
  const [tab, setTab] = useState<Tab>('Site & images');
  const [notice, setNotice] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signedIn, setSignedIn] = useState(!IS_CONFIGURED);
  const [openEvent, setOpenEvent] = useState<number | null>(null);
  const [openArchive, setOpenArchive] = useState<number | null>(null);
  const [openProgramme, setOpenProgramme] = useState<number | null>(null);

  usePageMeta('Site editor', 'Update TCET-EWT site text, images, events, and magazine issues.');

  function commit(next: SnapshotData) {
    const result = applySnapshot(next);
    if (!result.ok) {
      setNotice(`Not saved: ${result.error}`);
      return;
    }
    setDraft(next);
    setNotice(null);
  }

  function patchSite(patch: Partial<SnapshotData['site']>) {
    commit({ ...draft, site: { ...draft.site, ...patch } });
  }

  function patchEpiphany(patch: Partial<SnapshotData['epiphany']>) {
    commit({ ...draft, epiphany: { ...draft.epiphany, ...patch } });
  }

  function patchList<K extends 'events' | 'programmes' | 'impact' | 'partners'>(
    key: K,
    index: number,
    patch: Partial<NonNullable<SnapshotData[K]>[number]>,
  ) {
    const fields = draft as unknown as Record<string, Array<Record<string, unknown>>>;
    const nextList = fields[key].map((item, i) => (i === index ? { ...item, ...patch } : item));
    commit({ ...(draft as Record<string, unknown>), [key]: nextList } as unknown as SnapshotData);
  }

  function removeFromList<K extends 'events' | 'programmes' | 'impact' | 'partners'>(
    key: K,
    index: number,
  ) {
    const fields = draft as unknown as Record<string, unknown[]>;
    commit({ ...(draft as Record<string, unknown>), [key]: fields[key].filter((_, i) => i !== index) } as unknown as SnapshotData);
  }

  function patchArchive(index: number, patch: Partial<ArchiveItem>) {
    const archive = draft.epiphany.archive.map((item, i) =>
      i === index ? { ...item, ...patch } : item,
    );
    patchEpiphany({ archive });
  }

  function handleDownload() {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'snapshot.json';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setNotice('Downloaded snapshot.json. Replace public/data/snapshot.json and rebuild to publish.');
  }

  async function handleReset() {
    const fresh = await resetSnapshot();
    setDraft(fresh);
    setOpenEvent(null);
    setOpenArchive(null);
    setOpenProgramme(null);
    setNotice('Local edits cleared. Showing the published snapshot again.');
  }

  async function handleSignIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!AUTH_URL || !AUTH_KEY) return;
    try {
      const client = createClient(AUTH_URL, AUTH_KEY);
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        setNotice(error?.message ?? 'Sign-in failed.');
        return;
      }
      const { data: profile } = await client
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single();
      if (!profile || !['admin', 'faculty'].includes(profile.role)) {
        await client.auth.signOut();
        setNotice('This account does not have admin or faculty access.');
        return;
      }
      setSignedIn(true);
      setNotice(null);
    } catch {
      setNotice('Could not reach sign-in. Check Supabase configuration.');
    }
  }

  if (!signedIn) {
    return (
      <div className="graph-paper min-h-[calc(100svh-80px)] bg-cream text-espresso">
        <div className="spread flex justify-center py-14 lg:py-20">
          <div className="w-full max-w-lg rounded-[32px] border border-rule bg-cream p-7 sm:p-10">
            <span className="stamp-tentative">Protected access</span>
            <h1 className="mt-4 font-display text-[36px] leading-[1.06] tracking-[-0.03em]">
              Faculty and admin sign in
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
              Sign in with an admin or faculty account to edit site content.
            </p>
            <form onSubmit={handleSignIn} className="mt-6 space-y-5">
              <Field label="Email">
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="register-input"
                  placeholder="faculty@tcetmumbai.in"
                />
              </Field>
              <Field label="Password">
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="register-input"
                />
              </Field>
              <button type="submit" className="btn-arch-dark w-full">
                Sign in to editor
              </button>
            </form>
            {notice && (
              <p role="status" className="mt-4 text-[13px] text-stamp-ink">
                {notice}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const hasDraft = Boolean(loadDraft());

  return (
    <div className="w-full bg-cream text-espresso">
      <section className="bg-espresso py-12 text-cream lg:py-16">
        <div className="spread flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="inline-flex rounded-full bg-mustard px-4 py-1.5 font-mono-label text-[13px] font-medium text-espresso">
              {hasDraft ? 'Local edits active' : 'Published snapshot'}
            </span>
            <h1 className="mt-4 font-display text-[clamp(2.4rem,5vw,3.8rem)] uppercase leading-[0.96] tracking-[-0.03em]">
              Site editor
            </h1>
            <p className="mt-4 max-w-[62ch] text-[15px] leading-relaxed text-cream/80">
              Edit text, swap photos, add events or magazine issues. Every change previews live on
              this device; download <code className="text-mustard">snapshot.json</code> and replace{' '}
              <code className="text-mustard">public/data/snapshot.json</code> to publish it for everyone.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={handleDownload} className="btn-arch">
              Download snapshot.json ↓
            </button>
            <Link
              to="/"
              className="inline-flex min-h-[52px] items-center rounded-[10px_10px_26px_26px] bg-oat px-6 text-[15px] font-medium text-espresso hover:bg-cream"
            >
              Preview site →
            </Link>
          </div>
        </div>
      </section>

      <section className="w-full py-10 lg:py-14">
        <div className="spread">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Editor sections">
              {TABS.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={tab === item}
                  onClick={() => setTab(item)}
                  className={cn(
                    'min-h-[42px] rounded-full px-5 font-mono-label text-[13px] transition-colors',
                    tab === item
                      ? 'bg-espresso text-cream'
                      : 'bg-oat text-espresso hover:bg-coral/30',
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
            {hasDraft && (
              <button
                type="button"
                onClick={handleReset}
                className="btn-press min-h-[42px] rounded-full border border-espresso/25 px-4 font-mono-label text-[13px] text-espresso hover:bg-coral/20"
              >
                Discard local edits
              </button>
            )}
          </div>

          {notice && (
            <p role="status" className="mt-5 rounded-[16px] bg-coral/40 px-5 py-3 text-[14px]">
              {notice}
            </p>
          )}

          <div className="mt-7 space-y-6">
            {tab === 'Site & images' && (
              <>
                <Card title="Site identity" subtitle="Shown in the header, footer, and home page.">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Full name">
                      <input
                        className="register-input"
                        value={draft.site.name}
                        onChange={(e) => patchSite({ name: e.target.value })}
                      />
                    </Field>
                    <Field label="Tagline">
                      <input
                        className="register-input"
                        value={draft.site.tagline}
                        onChange={(e) => patchSite({ tagline: e.target.value })}
                      />
                    </Field>
                    <Field label="Motto">
                      <input
                        className="register-input"
                        value={draft.site.motto}
                        onChange={(e) => patchSite({ motto: e.target.value })}
                      />
                    </Field>
                    <Field label="Volume / year">
                      <input
                        className="register-input"
                        value={draft.site.volume}
                        onChange={(e) => patchSite({ volume: e.target.value })}
                      />
                    </Field>
                    <Field label="Book title">
                      <input
                        className="register-input"
                        value={draft.site.book}
                        onChange={(e) => patchSite({ book: e.target.value })}
                      />
                    </Field>
                    <Field label="Mandate">
                      <input
                        className="register-input"
                        value={draft.site.mandate}
                        onChange={(e) => patchSite({ mandate: e.target.value })}
                      />
                    </Field>
                    <Field label="Contact email">
                      <input
                        type="email"
                        className="register-input"
                        value={draft.site.email}
                        onChange={(e) => patchSite({ email: e.target.value })}
                      />
                    </Field>
                    <Field label="Instagram handle">
                      <input
                        className="register-input"
                        value={draft.site.instagram}
                        onChange={(e) => patchSite({ instagram: e.target.value })}
                      />
                    </Field>
                    <Field label="Instagram URL">
                      <input
                        className="register-input"
                        value={draft.site.instagramUrl}
                        onChange={(e) => patchSite({ instagramUrl: e.target.value })}
                      />
                    </Field>
                    <Field label="LinkedIn handle">
                      <input
                        className="register-input"
                        value={draft.site.linkedin ?? ''}
                        placeholder="in/tcet-ewt-a5b5923b7"
                        onChange={(e) => patchSite({ linkedin: e.target.value })}
                      />
                    </Field>
                    <Field label="LinkedIn URL">
                      <input
                        className="register-input"
                        value={draft.site.linkedinUrl ?? ''}
                        placeholder="https://www.linkedin.com/in/tcet-ewt-a5b5923b7/"
                        onChange={(e) => patchSite({ linkedinUrl: e.target.value })}
                      />
                    </Field>
                    <Field label="Address">
                      <input
                        className="register-input"
                        value={draft.site.address}
                        onChange={(e) => patchSite({ address: e.target.value })}
                      />
                    </Field>
                    <Field label="Affiliation note">
                      <input
                        className="register-input"
                        value={draft.site.affiliationNote}
                        onChange={(e) => patchSite({ affiliationNote: e.target.value })}
                      />
                    </Field>
                  </div>
                </Card>

                <Card
                  title="Site images"
                  subtitle="Upload a photo (auto-resized to WebP), pick one from the verified library, or paste a path."
                >
                  <ImageField
                    label="Hero image"
                    value={draft.site.heroImage}
                    onChange={(heroImage) => patchSite({ heroImage, heroEditorial: heroImage })}
                  />
                </Card>
              </>
            )}

            {tab === 'Events' && (
              <Card
                title={`Events & calendar (${draft.events.length})`}
                subtitle="Each event appears on the calendar and stories pages."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      const id = `event-${Date.now()}`;
                      const next: EventItem = {
                        id,
                        date: 'New date',
                        isoDate: null,
                        title: 'New EWT event',
                        slug: id,
                        route: '/stories',
                        summary: '',
                        partner: 'TCET-EWT',
                        location: 'TCET Campus',
                        source: 'Admin entry',
                        image: null,
                        gallery: [],
                        consentVerified: false,
                        consentNote: '',
                      };
                      commit({ ...draft, events: [next, ...draft.events] });
                      setOpenEvent(0);
                    }}
                    className="btn-arch-dark"
                  >
                    + Add event
                  </button>
                }
              >
                <div className="space-y-3">
                  {draft.events.map((event, idx) => (
                    <div key={event.id} className="rounded-[20px] bg-oat p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setOpenEvent(openEvent === idx ? null : idx)}
                          className="flex items-center gap-3 text-left"
                        >
                          <span className="size-12 shrink-0 overflow-hidden rounded-[8px] bg-cream">
                            {event.image && (
                              <img
                                src={event.image}
                                alt={event.title}
                                className="size-full object-cover"
                              />
                            )}
                          </span>
                          <span>
                            <span className="block font-display text-[19px] text-espresso">
                              {event.title}
                            </span>
                            <span className="font-mono-label text-[13px] text-ink-2">
                              {event.date} · {event.location}
                              {event.consentVerified ? '' : ' · consent unchecked'}
                            </span>
                          </span>
                        </button>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setOpenEvent(openEvent === idx ? null : idx)}
                            className="rounded-full bg-cream px-4 py-2 font-mono-label text-[13px]"
                          >
                            {openEvent === idx ? 'Close' : 'Edit'}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromList('events', idx)}
                            className="rounded-full bg-cream px-4 py-2 font-mono-label text-[13px] text-stamp-ink"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      {openEvent === idx && (
                        <div className="mt-5 space-y-4 border-t border-rule pt-5">
                          <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="Title">
                              <input
                                className="register-input"
                                value={event.title}
                                onChange={(e) => patchList('events', idx, { title: e.target.value })}
                              />
                            </Field>
                            <Field label="Display date">
                              <input
                                className="register-input"
                                value={event.date}
                                onChange={(e) => patchList('events', idx, { date: e.target.value })}
                              />
                            </Field>
                            <Field label="ISO date (for calendar)">
                              <input
                                type="date"
                                className="register-input"
                                value={event.isoDate ?? ''}
                                onChange={(e) =>
                                  patchList('events', idx, { isoDate: e.target.value || null })
                                }
                              />
                            </Field>
                            <Field label="Location">
                              <input
                                className="register-input"
                                value={event.location}
                                onChange={(e) =>
                                  patchList('events', idx, { location: e.target.value })
                                }
                              />
                            </Field>
                            <Field label="Partner">
                              <input
                                className="register-input"
                                value={event.partner}
                                onChange={(e) => patchList('events', idx, { partner: e.target.value })}
                              />
                            </Field>
                            <Field label="Story route">
                              <input
                                className="register-input"
                                value={event.route}
                                onChange={(e) => patchList('events', idx, { route: e.target.value })}
                              />
                            </Field>
                            <Field label="Summary">
                              <textarea
                                rows={3}
                                className="register-input min-h-[90px] resize-y"
                                value={event.summary}
                                onChange={(e) =>
                                  patchList('events', idx, { summary: e.target.value })
                                }
                              />
                            </Field>
                            <Field label="Source / citation">
                              <input
                                className="register-input"
                                value={event.source}
                                onChange={(e) => patchList('events', idx, { source: e.target.value })}
                              />
                            </Field>
                          </div>
                          <ImageField
                            label="Event photo"
                            value={event.image}
                            onChange={(image) => patchList('events', idx, { image })}
                            consentVerified={event.consentVerified}
                            onConsentChange={(consentVerified) =>
                              patchList('events', idx, { consentVerified })
                            }
                          />
                          <Field label="Consent note">
                            <input
                              className="register-input"
                              value={event.consentNote}
                              onChange={(e) =>
                                patchList('events', idx, { consentNote: e.target.value })
                              }
                            />
                          </Field>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {tab === 'Magazines' && (
              <>
                <Card title="Current issue" subtitle="Hero, flipbook, and download on /epiphany.">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Volume">
                      <input
                        className="register-input"
                        value={draft.epiphany.volume}
                        onChange={(e) => patchEpiphany({ volume: e.target.value })}
                      />
                    </Field>
                    <Field label="Academic year">
                      <input
                        className="register-input"
                        value={draft.epiphany.academicYear}
                        onChange={(e) => patchEpiphany({ academicYear: e.target.value })}
                      />
                    </Field>
                    <Field label="Theme">
                      <input
                        className="register-input"
                        value={draft.epiphany.theme}
                        onChange={(e) => patchEpiphany({ theme: e.target.value })}
                      />
                    </Field>
                    <Field label="Editor">
                      <input
                        className="register-input"
                        value={draft.epiphany.author}
                        onChange={(e) => patchEpiphany({ author: e.target.value })}
                      />
                    </Field>
                    <Field label="Page count">
                      <input
                        type="number"
                        min={1}
                        className="register-input"
                        value={draft.epiphany.pages}
                        onChange={(e) =>
                          patchEpiphany({ pages: Math.max(1, Number(e.target.value) || 1) })
                        }
                      />
                    </Field>
                    <Field label="PDF filename in public/">
                      <input
                        className="register-input"
                        value={draft.epiphany.pdfFilename}
                        onChange={(e) => patchEpiphany({ pdfFilename: e.target.value })}
                      />
                    </Field>
                    <Field label="PDF size (MB)">
                      <input
                        type="number"
                        step="0.1"
                        min={0}
                        className="register-input"
                        value={draft.epiphany.pdfSizeMB}
                        onChange={(e) =>
                          patchEpiphany({ pdfSizeMB: Math.max(0, Number(e.target.value) || 0) })
                        }
                      />
                    </Field>
                    <Field label="Archive shelf note">
                      <input
                        className="register-input"
                        value={draft.epiphany.archiveNote}
                        onChange={(e) => patchEpiphany({ archiveNote: e.target.value })}
                      />
                    </Field>
                  </div>
                  <div className="mt-4">
                    <ImageField
                      label="Cover image"
                      value={draft.epiphany.coverImage}
                      onChange={(coverImage) => patchEpiphany({ coverImage })}
                    />
                  </div>
                </Card>

                <Card
                  title={`Archive shelf (${draft.epiphany.archive.length})`}
                  subtitle="For a new issue, first add its PDF and page renders under public/epiphany/."
                  action={
                    <button
                      type="button"
                      onClick={() => {
                        const next: ArchiveItem = {
                          year: '2026-27',
                          volume: '',
                          title: 'New Epiphany issue',
                          note: '',
                          sourceUrl: '/epiphany/new-issue.pdf',
                        };
                        patchEpiphany({ archive: [next, ...draft.epiphany.archive] });
                        setOpenArchive(0);
                      }}
                      className="btn-arch-dark"
                    >
                      + Add archive issue
                    </button>
                  }
                >
                  <div className="space-y-3">
                    {draft.epiphany.archive.map((item, idx) => (
                      <div key={`${item.title}-${idx}`} className="rounded-[20px] bg-oat p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => setOpenArchive(openArchive === idx ? null : idx)}
                            className="flex items-center gap-3 text-left"
                          >
                            <span className="size-12 shrink-0 overflow-hidden rounded-[8px] bg-cream">
                              {item.coverImage && (
                                <img
                                  src={item.coverImage}
                                  alt={item.title}
                                  className="size-full object-cover"
                                />
                              )}
                            </span>
                            <span>
                              <span className="block font-display text-[19px] text-espresso">
                                {item.title}
                              </span>
                              <span className="font-mono-label text-[13px] text-ink-2">
                                {item.volume ? `Vol. ${item.volume} · ` : ''}
                                {item.year}
                              </span>
                            </span>
                          </button>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setOpenArchive(openArchive === idx ? null : idx)}
                              className="rounded-full bg-cream px-4 py-2 font-mono-label text-[13px]"
                            >
                              {openArchive === idx ? 'Close' : 'Edit'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                patchEpiphany({
                                  archive: draft.epiphany.archive.filter((_, i) => i !== idx),
                                })
                              }
                              className="rounded-full bg-cream px-4 py-2 font-mono-label text-[13px] text-stamp-ink"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                        {openArchive === idx && (
                          <div className="mt-5 space-y-4 border-t border-rule pt-5">
                            <div className="grid gap-4 sm:grid-cols-2">
                              <Field label="Volume">
                                <input
                                  className="register-input"
                                  value={item.volume ?? ''}
                                  onChange={(e) =>
                                    patchArchive(idx, { volume: e.target.value || undefined })
                                  }
                                />
                              </Field>
                              <Field label="Year / academic year">
                                <input
                                  className="register-input"
                                  value={item.year}
                                  onChange={(e) => patchArchive(idx, { year: e.target.value })}
                                />
                              </Field>
                              <Field label="Title">
                                <input
                                  className="register-input"
                                  value={item.title}
                                  onChange={(e) => patchArchive(idx, { title: e.target.value })}
                                />
                              </Field>
                              <Field label="Theme">
                                <input
                                  className="register-input"
                                  value={item.theme ?? ''}
                                  onChange={(e) =>
                                    patchArchive(idx, { theme: e.target.value || undefined })
                                  }
                                />
                              </Field>
                              <Field label="Pages">
                                <input
                                  type="number"
                                  min={1}
                                  className="register-input"
                                  value={item.pages ?? ''}
                                  onChange={(e) =>
                                    patchArchive(idx, {
                                      pages: e.target.value ? Number(e.target.value) : undefined,
                                    })
                                  }
                                />
                              </Field>
                              <Field label="PDF size (MB)">
                                <input
                                  type="number"
                                  step="0.1"
                                  min={0}
                                  className="register-input"
                                  value={item.pdfSizeMB ?? ''}
                                  onChange={(e) =>
                                    patchArchive(idx, {
                                      pdfSizeMB: e.target.value ? Number(e.target.value) : undefined,
                                    })
                                  }
                                />
                              </Field>
                              <Field label="PDF URL (local path or external link)">
                                <input
                                  className="register-input"
                                  value={item.sourceUrl}
                                  onChange={(e) =>
                                    patchArchive(idx, { sourceUrl: e.target.value })
                                  }
                                />
                              </Field>
                              <Field
                                label="Flipbook page path template"
                                hint="Use {nn} for the page number, e.g. /epiphany/archive/7-2/page-{nn}.webp"
                              >
                                <input
                                  className="register-input"
                                  value={item.readerPages ?? ''}
                                  onChange={(e) =>
                                    patchArchive(idx, {
                                      readerPages: e.target.value || undefined,
                                    })
                                  }
                                />
                              </Field>
                              <Field label="Flipbook page count">
                                <input
                                  type="number"
                                  min={1}
                                  className="register-input"
                                  value={item.readerPageCount ?? ''}
                                  onChange={(e) =>
                                    patchArchive(idx, {
                                      readerPageCount: e.target.value
                                        ? Number(e.target.value)
                                        : undefined,
                                    })
                                  }
                                />
                              </Field>
                              <Field label="Shelf note">
                                <input
                                  className="register-input"
                                  value={item.note}
                                  onChange={(e) => patchArchive(idx, { note: e.target.value })}
                                />
                              </Field>
                            </div>
                            <ImageField
                              label="Issue cover"
                              value={item.coverImage}
                              onChange={(coverImage) => patchArchive(idx, { coverImage })}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              </>
            )}

            {tab === 'Programmes & impact' && (
              <>
                <Card
                  title={`Programmes (${draft.programmes.length})`}
                  action={
                    <button
                      type="button"
                      onClick={() => {
                        const id = `programme-${Date.now()}`;
                        const next: ProgrammeItem = {
                          id,
                          slug: id,
                          title: 'New programme',
                          schedule: '',
                          purpose: '',
                          partners: '',
                          source: 'Admin entry',
                          image: null,
                          consentVerified: false,
                        };
                        commit({ ...draft, programmes: [next, ...draft.programmes] });
                        setOpenProgramme(0);
                      }}
                      className="btn-arch-dark"
                    >
                      + Add programme
                    </button>
                  }
                >
                  <div className="space-y-3">
                    {draft.programmes.map((prog, idx) => (
                      <div key={prog.id} className="rounded-[20px] bg-oat p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenProgramme(openProgramme === idx ? null : idx)
                            }
                            className="flex items-center gap-3 text-left"
                          >
                            <span className="size-12 shrink-0 overflow-hidden rounded-[8px] bg-cream">
                              {prog.image && (
                                <img
                                  src={prog.image}
                                  alt={prog.title}
                                  className="size-full object-cover"
                                />
                              )}
                            </span>
                            <span className="font-display text-[19px] text-espresso">
                              {prog.title}
                            </span>
                          </button>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenProgramme(openProgramme === idx ? null : idx)
                              }
                              className="rounded-full bg-cream px-4 py-2 font-mono-label text-[13px]"
                            >
                              {openProgramme === idx ? 'Close' : 'Edit'}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFromList('programmes', idx)}
                              className="rounded-full bg-cream px-4 py-2 font-mono-label text-[13px] text-stamp-ink"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                        {openProgramme === idx && (
                          <div className="mt-5 space-y-4 border-t border-rule pt-5">
                            <div className="grid gap-4 sm:grid-cols-2">
                              <Field label="Title">
                                <input
                                  className="register-input"
                                  value={prog.title}
                                  onChange={(e) =>
                                    patchList('programmes', idx, { title: e.target.value })
                                  }
                                />
                              </Field>
                              <Field label="Schedule">
                                <input
                                  className="register-input"
                                  value={prog.schedule}
                                  onChange={(e) =>
                                    patchList('programmes', idx, { schedule: e.target.value })
                                  }
                                />
                              </Field>
                              <Field label="Partners">
                                <input
                                  className="register-input"
                                  value={prog.partners}
                                  onChange={(e) =>
                                    patchList('programmes', idx, { partners: e.target.value })
                                  }
                                />
                              </Field>
                              <Field label="Source">
                                <input
                                  className="register-input"
                                  value={prog.source}
                                  onChange={(e) =>
                                    patchList('programmes', idx, { source: e.target.value })
                                  }
                                />
                              </Field>
                              <Field label="Purpose">
                                <textarea
                                  rows={3}
                                  className="register-input min-h-[90px] resize-y sm:col-span-2"
                                  value={prog.purpose}
                                  onChange={(e) =>
                                    patchList('programmes', idx, { purpose: e.target.value })
                                  }
                                />
                              </Field>
                            </div>
                            <ImageField
                              label="Programme photo"
                              value={prog.image}
                              onChange={(image) => patchList('programmes', idx, { image })}
                              consentVerified={prog.consentVerified}
                              onConsentChange={(consentVerified) =>
                                patchList('programmes', idx, { consentVerified })
                              }
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>

                <Card title={`Impact figures (${draft.impact.length})`}>
                  <div className="space-y-3">
                    {draft.impact.map((item: ImpactItem, idx) => (
                      <div
                        key={item.id}
                        className="grid gap-3 rounded-[20px] bg-oat p-4 sm:grid-cols-12"
                      >
                        <Field label="Value">
                          <input
                            className="register-input"
                            value={item.value}
                            onChange={(e) =>
                              patchList('impact', idx, { value: e.target.value })
                            }
                          />
                        </Field>
                        <div className="sm:col-span-4">
                          <Field label="Label">
                            <input
                              className="register-input"
                              value={item.label}
                              onChange={(e) =>
                                patchList('impact', idx, { label: e.target.value })
                              }
                            />
                          </Field>
                        </div>
                        <div className="sm:col-span-2">
                          <Field label="Kind">
                            <select
                              className="register-input"
                              value={item.kind}
                              onChange={(e) =>
                                patchList('impact', idx, {
                                  kind: e.target.value as ImpactItem['kind'],
                                })
                              }
                            >
                              <option value="published-claim">Published claim</option>
                              <option value="verified-count">Verified count</option>
                            </select>
                          </Field>
                        </div>
                        <div className="flex items-end sm:col-span-1">
                          <button
                            type="button"
                            onClick={() => removeFromList('impact', idx)}
                            className="min-h-[48px] w-full rounded-[14px] bg-cream px-2 font-mono-label text-[12px] text-stamp-ink"
                          >
                            Delete
                          </button>
                        </div>
                        <div className="sm:col-span-12">
                          <Field label="Source & note">
                            <input
                              className="register-input"
                              value={item.note}
                              onChange={(e) =>
                                patchList('impact', idx, { note: e.target.value })
                              }
                            />
                          </Field>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
