/**
 * Stands in for the backend WebSockets of one story: a socket whose URL ends with a given path
 * opens and receives that path's message once. Every other socket stays a real one.
 * Returns the restore function, so it fits a story's `beforeEach`.
 */
export const mockWebSocket = (messages: Record<string, unknown>) => {
  const RealWebSocket = globalThis.WebSocket;

  class FixtureWebSocket {
    onopen: (() => void) | null = null;
    onmessage: ((event: { data: string }) => void) | null = null;
    onerror: (() => void) | null = null;
    onclose: (() => void) | null = null;

    constructor(url: string) {
      const path = Object.keys(messages).find((candidate) => url.endsWith(candidate));
      if (path === undefined) {
        // biome-ignore lint/correctness/noConstructorReturn: hands sockets without a fixture to the browser
        return new RealWebSocket(url) as unknown as FixtureWebSocket;
      }
      setTimeout(() => {
        this.onopen?.();
        this.onmessage?.({ data: JSON.stringify(messages[path]) });
      });
    }

    close() {}
  }

  globalThis.WebSocket = FixtureWebSocket as unknown as typeof WebSocket;
  return () => {
    globalThis.WebSocket = RealWebSocket;
  };
};
