/**
 * @description - Placeholder adapter for Piazza. It sits behind the same
 * boundary as the other providers so the import flow can list it, but it is
 * marked unsupported: Piazza publishes no documented developer API comparable to
 * Classroom and Canvas, and the alternative is an unofficial endpoint that would
 * break without warning. The mappers are left unimplemented on purpose rather
 * than guessing payload shapes.
 */

export const id = 'piazza';

export const label = 'Piazza';

/**
 * @description - Whether the import flow can use this provider today.
 */
export const supported = false;

/**
 * @description - Why the provider is unsupported, so the UI can say something
 * specific instead of hiding the option without explanation.
 */
export const unsupportedReason =
	'Piazza does not publish a documented developer API for courses and deadlines.';
