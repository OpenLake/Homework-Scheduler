import { describe, expect, it } from 'vitest';
import { getProvider, getSupportedProviders, providers } from '../index';

describe('provider registry', () => {
	it('exposes the three providers the issue asks for', () => {
		expect(providers.map(provider => provider.id)).toEqual([
			'google-classroom',
			'canvas',
			'piazza',
		]);
	});

	it('finds a provider by id', () => {
		expect(getProvider('canvas').label).toBe('Canvas');
	});

	it('returns undefined for an unknown id', () => {
		expect(getProvider('moodle')).toBeUndefined();
	});

	it('leaves Piazza out of the providers the flow can use', () => {
		expect(getSupportedProviders().map(provider => provider.id)).toEqual([
			'google-classroom',
			'canvas',
		]);
	});

	it('says why Piazza is unsupported', () => {
		expect(getProvider('piazza').unsupportedReason).toMatch(/documented/);
	});

	it('gives every supported provider the same mappers', () => {
		getSupportedProviders().forEach(provider => {
			expect(typeof provider.normalizeCourse).toBe('function');
			expect(typeof provider.normalizeAssignment).toBe('function');
		});
	});
});
