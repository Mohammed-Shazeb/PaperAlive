import { ApiError } from './server';

/** Browser origin protection is not authentication or a public API abuse limiter. */
export function guardRequest(request: Request, allowMultipart = false): void {
  const origin = request.headers.get('origin');
  const requestUrl = new URL(request.url);
  const configured = process.env.APP_ORIGIN;
  let expected = requestUrl.origin;
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (!/^https?:$/.test(parsed.protocol) || parsed.origin !== configured) throw Error();
      expected = configured;
    } catch {
      throw new ApiError('The server origin is misconfigured. Contact the app operator.', 503);
    }
  }
  const loopback = (hostname: string) => ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
  let localAlias = false;
  if (!configured && origin && loopback(requestUrl.hostname)) {
    try {
      const candidate = new URL(origin);
      localAlias = candidate.origin === origin && loopback(candidate.hostname) && candidate.protocol === requestUrl.protocol && candidate.port === requestUrl.port;
    } catch { /* Invalid origins fail below. */ }
  }
  if (!configured && process.env.NODE_ENV === 'production' && !loopback(requestUrl.hostname)) {
    throw new ApiError('Set the public APP_ORIGIN before enabling this deployment.', 503);
  }
  if (request.headers.get('sec-fetch-site') === 'cross-site' || (origin && origin !== expected && !localAlias)) {
    throw new ApiError('Cross-site requests are not allowed.', 403);
  }
  const type = request.headers.get('content-type') || '';
  const mediaType = type.split(';', 1)[0].trim().toLowerCase();
  const multipart = allowMultipart && mediaType === 'multipart/form-data' && /;\s*boundary=(?:"[^"\r\n]+"|[^;\s\r\n]+)/i.test(type);
  if (mediaType !== 'application/json' && !multipart) {
    throw new ApiError(allowMultipart ? 'Use JSON or a PDF upload with a multipart boundary.' : 'Use application/json for this request.', 415);
  }
}
