/**
 * @description - Adapter for the Google Classroom API. It only reshapes payloads
 * the caller already fetched, so it stays testable without credentials and the
 * network layer can be added without touching these rules.
 * @see - https://developers.google.com/classroom/reference/rest/v1/courses
 * @see - https://developers.google.com/classroom/reference/rest/v1/courses.courseWork
 */

export const id = 'google-classroom';

export const label = 'Google Classroom';

/**
 * @description - Whether the import flow can use this provider today.
 */
export const supported = true;

/**
 * @description - Builds the Date for a piece of course work. Classroom splits a
 * deadline into a date and an optional time, both UTC. When the time is absent
 * the deadline is the end of that day: treating it as midnight would mark the
 * assignment overdue a day early.
 * @param {Object} dueDate - { year, month, day }, month is 1 based
 * @param {Object} dueTime - { hours, minutes } or undefined
 * @returns {Date|null} - The deadline, or null when Classroom reports none
 */
export const buildDueDate = (dueDate, dueTime) => {
	if (!dueDate || !dueDate.year || !dueDate.month || !dueDate.day) {
		return null;
	}

	const time = dueTime || { hours: 23, minutes: 59, seconds: 59 };

	return new Date(
		Date.UTC(
			dueDate.year,
			dueDate.month - 1,
			dueDate.day,
			time.hours || 0,
			time.minutes || 0,
			time.seconds || 0,
		),
	);
};

/**
 * @description - Reshapes a Classroom course into the provider-agnostic course.
 * Classroom keeps the heading separate from the body of the description, and
 * only the body is shown to students, so the body wins when both are present.
 * @param {Object} raw - A courses resource
 * @returns {Object} - A normalized external course
 */
export const normalizeCourse = raw => ({
	provider: id,
	providerLabel: label,
	externalId: String(raw.id),
	name: raw.section ? `${raw.name} (${raw.section})` : raw.name,
	description: raw.description || raw.descriptionHeading || '',
});

/**
 * @description - Reshapes a piece of course work into the provider-agnostic
 * assignment. maxPoints is absent on ungraded work, and is reported as null so
 * the mapping layer decides what the local schema stores.
 * @param {Object} raw - A courseWork resource
 * @returns {Object} - A normalized external assignment
 */
export const normalizeAssignment = raw => ({
	provider: id,
	providerLabel: label,
	externalId: String(raw.id),
	title: raw.title,
	description: raw.description || '',
	dueDate: buildDueDate(raw.dueDate, raw.dueTime),
	maxMarks: raw.maxPoints === undefined ? null : raw.maxPoints,
});
