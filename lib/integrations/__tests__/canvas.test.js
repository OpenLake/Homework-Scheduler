import { describe, expect, it } from 'vitest';
import * as canvas from '../canvas';

describe('canvas course mapping', () => {
	it('maps the course and keeps the id as a string', () => {
		const course = canvas.normalizeCourse({
			id: 4321,
			name: 'Operating Systems',
			course_code: 'CS-310',
			public_description: 'Processes, memory and files',
		});

		expect(course).toMatchObject({
			provider: 'canvas',
			externalId: '4321',
			name: 'Operating Systems',
			description: 'Processes, memory and files',
		});
	});

	it('does not reuse course_code as the local code', () => {
		const course = canvas.normalizeCourse({
			id: 1,
			name: 'Operating Systems',
			course_code: 'CS-310',
		});

		expect(course.externalId).toBe('1');
		expect(Object.values(course)).not.toContain('CS-310');
	});
});

describe('canvas assignment mapping', () => {
	it('parses due_at, which Canvas sends as ISO 8601', () => {
		const assignment = canvas.normalizeAssignment({
			id: 99,
			name: 'Lab 2',
			due_at: '2026-04-08T23:59:00Z',
			points_possible: 25,
		});

		expect(assignment.dueDate.toISOString()).toBe('2026-04-08T23:59:00.000Z');
		expect(assignment.maxMarks).toBe(25);
		expect(assignment.title).toBe('Lab 2');
	});

	it('reports no deadline when due_at is null', () => {
		const assignment = canvas.normalizeAssignment({
			id: 99,
			name: 'Lab 2',
			due_at: null,
			points_possible: 25,
		});

		expect(assignment.dueDate).toBeNull();
	});

	it('keeps a null grade as null so the mapping layer decides', () => {
		const assignment = canvas.normalizeAssignment({
			id: 99,
			name: 'Lab 2',
			due_at: '2026-04-08T23:59:00Z',
			points_possible: null,
		});

		expect(assignment.maxMarks).toBeNull();
	});
});
