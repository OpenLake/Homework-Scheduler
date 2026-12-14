import { describe, expect, it } from 'vitest';
import * as googleClassroom from '../googleClassroom';

describe('google classroom course mapping', () => {
	it('keeps the section in the name, because Classroom shows both', () => {
		const course = googleClassroom.normalizeCourse({
			id: 123456,
			name: 'Algorithms',
			section: 'B',
			description: 'Second year core course',
		});

		expect(course.name).toBe('Algorithms (B)');
		expect(course.externalId).toBe('123456');
		expect(course.provider).toBe('google-classroom');
	});

	it('leaves the name alone when there is no section', () => {
		const course = googleClassroom.normalizeCourse({
			id: '1',
			name: 'Algorithms',
		});

		expect(course.name).toBe('Algorithms');
	});

	it('falls back to the heading when the body of the description is empty', () => {
		const course = googleClassroom.normalizeCourse({
			id: '1',
			name: 'Algorithms',
			descriptionHeading: 'Welcome',
		});

		expect(course.description).toBe('Welcome');
	});
});

describe('google classroom deadline mapping', () => {
	it('reads the deadline as UTC and treats the month as 1 based', () => {
		const assignment = googleClassroom.normalizeAssignment({
			id: '7',
			title: 'Problem set 3',
			dueDate: { year: 2026, month: 4, day: 8 },
			dueTime: { hours: 17, minutes: 30 },
		});

		expect(assignment.dueDate.toISOString()).toBe('2026-04-08T17:30:00.000Z');
	});

	it('uses the end of the day when Classroom reports no time', () => {
		const assignment = googleClassroom.normalizeAssignment({
			id: '7',
			title: 'Problem set 3',
			dueDate: { year: 2026, month: 4, day: 8 },
		});

		expect(assignment.dueDate.toISOString()).toBe('2026-04-08T23:59:59.000Z');
	});

	it('reports no deadline rather than inventing one', () => {
		const assignment = googleClassroom.normalizeAssignment({
			id: '7',
			title: 'Reading',
		});

		expect(assignment.dueDate).toBeNull();
	});
});

describe('google classroom grade mapping', () => {
	it('reports null for ungraded work instead of guessing a total', () => {
		const assignment = googleClassroom.normalizeAssignment({
			id: '7',
			title: 'Reading',
		});

		expect(assignment.maxMarks).toBeNull();
	});

	it('keeps a zero point total, which is not the same as ungraded', () => {
		const assignment = googleClassroom.normalizeAssignment({
			id: '7',
			title: 'Survey',
			maxPoints: 0,
		});

		expect(assignment.maxMarks).toBe(0);
	});
});
