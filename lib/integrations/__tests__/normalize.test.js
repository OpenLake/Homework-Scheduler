import { describe, expect, it } from 'vitest';
import {
	DEFAULT_MAX_MARKS,
	buildCourseCode,
	partitionImportableAssignments,
	toAssignmentFields,
	toCourseFields,
} from '../normalize';

const externalCourse = {
	provider: 'canvas',
	providerLabel: 'Canvas',
	externalId: '4321',
	name: 'Operating Systems',
	description: '',
};

const externalAssignment = {
	provider: 'canvas',
	providerLabel: 'Canvas',
	externalId: '99',
	title: 'Lab 2',
	description: '',
	dueDate: new Date('2026-04-08T23:59:00Z'),
	maxMarks: null,
};

describe('course fields', () => {
	it('scopes the code by provider, because Course.code is globally unique', () => {
		expect(buildCourseCode(externalCourse)).toBe('canvas:4321');
	});

	it('imports as private, so the importing user is the only member', () => {
		const fields = toCourseFields(externalCourse, { creator: 'user-1' });

		expect(fields.type).toBe('private');
		expect(fields.creator).toBe('user-1');
	});

	it('fills the required description when the provider sends none', () => {
		const fields = toCourseFields(externalCourse, { creator: 'user-1' });

		expect(fields.description).toBe('Imported from Canvas.');
	});

	it('keeps the provider description when there is one', () => {
		const fields = toCourseFields(
			{ ...externalCourse, description: 'Processes, memory and files' },
			{ creator: 'user-1' },
		);

		expect(fields.description).toBe('Processes, memory and files');
	});
});

describe('assignment fields', () => {
	it('fills the required maxMarks when the provider reports no grade', () => {
		const fields = toAssignmentFields(externalAssignment, {
			course: 'course-1',
			createdBy: 'user-1',
		});

		expect(fields.maxMarks).toBe(DEFAULT_MAX_MARKS);
	});

	it('stores the same total for ungraded work and for zero points', () => {
		// DEFAULT_MAX_MARKS is 0, so these two cases are indistinguishable once
		// stored. The mapper still checks for null explicitly so the default can
		// change without silently rewriting a real zero. Whether an ungraded
		// external assignment should instead be marked as ungraded is an open
		// question in the pull request.
		const ungraded = toAssignmentFields(externalAssignment, {
			course: 'course-1',
			createdBy: 'user-1',
		});
		const zeroPoints = toAssignmentFields(
			{ ...externalAssignment, maxMarks: 0 },
			{ course: 'course-1', createdBy: 'user-1' },
		);

		expect(ungraded.maxMarks).toBe(0);
		expect(zeroPoints.maxMarks).toBe(0);
	});

	it('keeps the grade the provider reported', () => {
		const fields = toAssignmentFields(
			{ ...externalAssignment, maxMarks: 25 },
			{ course: 'course-1', createdBy: 'user-1' },
		);

		expect(fields.maxMarks).toBe(25);
	});

	it('starts with nobody assigned, like a locally created assignment', () => {
		const fields = toAssignmentFields(externalAssignment, {
			course: 'course-1',
			createdBy: 'user-1',
		});

		expect(fields.assignedTo).toEqual([]);
	});
});

describe('assignments without a deadline', () => {
	it('reports them instead of inventing a due date', () => {
		const withDeadline = externalAssignment;
		const withoutDeadline = { ...externalAssignment, dueDate: null };

		const { importable, skipped } = partitionImportableAssignments([
			withDeadline,
			withoutDeadline,
		]);

		expect(importable).toEqual([withDeadline]);
		expect(skipped).toEqual([
			{ assignment: withoutDeadline, reason: 'missing-due-date' },
		]);
	});

	it('handles an empty list', () => {
		expect(partitionImportableAssignments([])).toEqual({
			importable: [],
			skipped: [],
		});
	});
});
