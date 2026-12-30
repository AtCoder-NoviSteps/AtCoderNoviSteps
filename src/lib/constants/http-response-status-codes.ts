// See:
// https://developer.mozilla.org/en-US/docs/Web/HTTP/Status

// Successful responses
export const OK = 200;

// Redirection messages
export const FOUND = 302;
export const SEE_OTHER = 303;
export const TEMPORARY_REDIRECT = 307;
export const PERMANENT_REDIRECT = 308;

// Client error responses
export const BAD_REQUEST = 400;
export const UNAUTHORIZED = 401;
export const FORBIDDEN = 403;
export const NOT_FOUND = 404;

// Server error responses
export const INTERNAL_SERVER_ERROR = 500;
