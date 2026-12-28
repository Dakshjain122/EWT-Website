import { describe, expect, it } from 'vitest';
import {
  addDaysToIsoDate,
  buildGoogleCalendarUrl,
  moveListItem,
  parseEventDateRange,
  resolveAssetUrl,
} from '../src/lib/utils';

describe('resolveAssetUrl', () => {
  it('prefixes bare filenames with / and keeps paths and https:// URLs unchanged', () => {
    expect(resolveAssetUrl('EWT_Epiphany_8.1_web.pdf')).toBe('/EWT_Epiphany_8.1_web.pdf');
    expect(resolveAssetUrl('/epiphany/vol7.pdf')).toBe('/epiphany/vol7.pdf');
    const cloudPdf = 'https://example-storage.test/media/pdfs/vol8.pdf';
    expect(resolveAssetUrl(cloudPdf)).toBe(cloudPdf);
    expect(resolveAssetUrl('')).toBe('');
    expect(resolveAssetUrl(null)).toBe('');
  });
});

describe('moveListItem', () => {
  it('swaps neighbours and refuses to move past the ends', () => {
    const list = ['a', 'b', 'c'];
    expect(moveListItem(list, 0, 1)).toEqual(['b', 'a', 'c']);
    expect(moveListItem(list, 2, -1)).toEqual(['a', 'c', 'b']);
    expect(moveListItem(list, 0, -1)).toEqual(['a', 'b', 'c']);
    expect(moveListItem(list, 2, 1)).toEqual(['a', 'b', 'c']);
    expect(list).toEqual(['a', 'b', 'c']);
  });
});

describe('calendar helpers', () => {
  it('adds days in UTC across month and year boundaries', () => {
    expect(addDaysToIsoDate('2027-01-31', 1)).toBe('2027-02-01');
    expect(addDaysToIsoDate('2027-12-31', 1)).toBe('2028-01-01');
  });

  it('parses single, multi-day, recurring, and TBA date labels accurately', () => {
    expect(parseEventDateRange('Sat, 23 Jan 2027 · Saturday')).toEqual({
      startIso: '2027-01-23',
      endIso: '2027-01-23',
    });
    expect(parseEventDateRange('Fri & Sat, 26 & 27 Feb 2027')).toEqual({
      startIso: '2027-02-26',
      endIso: '2027-02-27',
    });
    expect(parseEventDateRange('Thu - Sat, 1st - 3rd Apr 2027')).toEqual({
      startIso: '2027-04-01',
      endIso: '2027-04-03',
    });
    expect(parseEventDateRange('23 Jan - 10 Apr 2027 · Every Sat & Sun')).toEqual({
      startIso: '2027-01-23',
      endIso: '2027-01-23',
    });
    expect(parseEventDateRange('Yet to be announced')).toBeNull();
    expect(parseEventDateRange('TBA (Thu/Fri/Sat, Feb or Apr)')).toBeNull();
  });

  it('builds valid Google Calendar all-day URLs with exclusive end dates', () => {
    const url = buildGoogleCalendarUrl({
      title: 'Ideathon + Hackathon',
      isoDate: '2027-02-26',
      endIsoDate: '2027-02-27',
      location: 'TCET Campus',
      description: 'Two-day civic sprint.',
    });
    expect(url).not.toBeNull();
    const parsed = new URL(url!);
    expect(parsed.origin).toBe('https://calendar.google.com');
    expect(parsed.searchParams.get('action')).toBe('TEMPLATE');
    expect(parsed.searchParams.get('dates')).toBe('20270226/20270228');
    expect(parsed.searchParams.get('text')).toBe('Ideathon + Hackathon (TCET-EWT)');
    expect(parsed.searchParams.get('location')).toBe('TCET Campus');
    expect(
      buildGoogleCalendarUrl({
        title: 'Udaan',
        isoDate: null,
        location: 'Venue TBA',
        description: 'TBA',
      }),
    ).toBeNull();
  });
});
