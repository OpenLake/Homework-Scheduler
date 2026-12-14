/**
 * @description - Maps the provider-agnostic shapes produced by the LMS adapters
 * onto the field sets the local Course and Assignment models expect. Keeping the
 * mapping here means every provider reuses the same rules for the fields the
 * schemas mark as required, so an imported course behaves like a local one.
 */

/**
 * @description - Used when a provider reports no grade for an assignment. The
 * Assignment schema marks maxMarks as required, and an imported assignment has
 * to keep working with the existing grading screens.
 */
export const DEFAULT_MAX_MARKS = 0;

/**
 * @description - Builds the course code for an imported course. The Course
 * schema marks code as unique across the whole collection, so the code embeds
 * the provider and the id the provider gave the course.
 * @param {Object} course - A normalized external course
 * @returns {String} - A course code, for example 'google-classroom:123456'
 */
export const buildCourseCode = course =>
	`${course.provider}:${course.externalId}`;

/**
 * @description - Turns a normalized external course into the fields that
 * Course.create expects. Imported courses are private: the importing user is
 * the only member until they invite somebody.
 * @param {Object} course - A normalized external course
 * @param {Object} context - { creator } - the id of the importing user
 * @returns {Object} - Fields for the Course model
 */
export const toCourseFields = (course, context) => ({
	name: course.name,
	code: buildCourseCode(course),
	type: 'private',
	description: course.description || `Imported from ${course.providerLabel}.`,
	creator: context.creator,
});

/**
 * @description - Turns a normalized external assignment into the fields that the
 * Assignment model expects. Callers must filter out assignments without a due
 * date first, because dueDate is required and a made up deadline would show up
 * in the deadline views as if the teacher had set it.
 * @param {Object} assignment - A normalized external assignment with a dueDate
 * @param {Object} context - { course, createdBy } - local ids
 * @returns {Object} - Fields for the Assignment model
 */
export const toAssignmentFields = (assignment, context) => ({
	title: assignment.title,
	description:
		assignment.description || `Imported from ${assignment.providerLabel}.`,
	dueDate: assignment.dueDate,
	maxMarks:
		assignment.maxMarks === null || assignment.maxMarks === undefined
			? DEFAULT_MAX_MARKS
			: assignment.maxMarks,
	course: context.course,
	createdBy: context.createdBy,
	assignedTo: [],
});

/**
 * @description - Splits normalized assignments into the ones that can be stored
 * and the ones that cannot, instead of dropping the remainder silently. An
 * assignment with no due date is reported so the import screen can tell the user
 * what it left out.
 * @param {Array} assignments - Normalized external assignments
 * @returns {Object} - { importable, skipped } where each skipped entry carries a reason
 */
export const partitionImportableAssignments = assignments => {
	const importable = [];
	const skipped = [];

	assignments.forEach(assignment => {
		if (!assignment.dueDate) {
			skipped.push({ assignment, reason: 'missing-due-date' });
			return;
		}

		importable.push(assignment);
	});

	return { importable, skipped };
};
