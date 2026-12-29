/**
 * Bumped when the output of a given source would change, or the slideshow's
 * script or stylesheet does. A changed version re-renders every page on the
 * next commit, without re-uploading anything, and is part of those two files'
 * addresses, so a browser does not run a stored copy against a newer page.
 */
export const RENDER_VERSION = 12;
