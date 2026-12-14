/**
 * @description - Registry of the LMS providers a course can be imported from.
 * Every adapter exposes the same shape, so the import flow reads a course the
 * same way whatever service it came from:
 *
 * - id, label: identify the provider
 * - supported: whether the import flow can use it today
 * - normalizeCourse(raw), normalizeAssignment(raw): pure mappers from the
 *   provider payload to the provider-agnostic shapes that lib/integrations/
 *   normalize.js turns into Course and Assignment fields
 *
 * An unsupported provider carries unsupportedReason instead of the mappers.
 */

import * as googleClassroom from './googleClassroom';
import * as canvas from './canvas';
import * as piazza from './piazza';

export const providers = [googleClassroom, canvas, piazza];

/**
 * @description - Finds a provider adapter by its id.
 * @param {String} id - A provider id, for example 'canvas'
 * @returns {Object|undefined} - The adapter, or undefined when the id is unknown
 */
export const getProvider = id => providers.find(provider => provider.id === id);

/**
 * @description - The providers a course can be imported from right now.
 * @returns {Array} - The supported adapters
 */
export const getSupportedProviders = () =>
	providers.filter(provider => provider.supported);
