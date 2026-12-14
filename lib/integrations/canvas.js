/**
 * @description - Adapter for the Canvas LMS API. Like the Classroom adapter it
 * only reshapes payloads the caller already fetched.
 * @see - https://canvas.instructure.com/doc/api/courses.html
 * @see - https://canvas.instructure.com/doc/api/assignments.html
 */

export const id = 'canvas';

export const label = 'Canvas';

/**
 * @description - Whether the import flow can use this provider today.
 */
export const supported = true;

/**
 * @description - Reshapes a Canvas course into the provider-agnostic course.
 * Canvas has its own course_code, but it is only unique inside one Canvas
 * instance, so it is kept as part of the description rather than reused as the
 * local code.
 * @param {Object} raw - A Course object
 * @returns {Object} - A normalized external course
 */
export const normalizeCourse = raw => ({
	provider: id,
	providerLabel: label,
	externalId: String(raw.id),
	name: raw.name,
	description: raw.public_description || '',
});

/**
 * @description - Reshapes a Canvas assignment into the provider-agnostic
 * assignment. Canvas sends due_at as an ISO 8601 string and uses null both for
 * an assignment with no deadline and for one with no grade.
 * @param {Object} raw - An Assignment object
 * @returns {Object} - A normalized external assignment
 */
export const normalizeAssignment = raw => ({
	provider: id,
	providerLabel: label,
	externalId: String(raw.id),
	title: raw.name,
	description: raw.description || '',
	dueDate: raw.due_at ? new Date(raw.due_at) : null,
	maxMarks: raw.points_possible === undefined ? null : raw.points_possible,
});
