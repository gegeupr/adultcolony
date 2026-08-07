// Bounds how many scrape fetches run at once, independent of how many HTTP
// requests hit the API concurrently. Without this, a single page load (which
// fans out ~30+ requests to our own API) turns into 30+ simultaneous outbound
// fetches, which is enough to make even trivial static responses take
// several seconds on a resource-constrained container — every one of those
// fetches competes for the same limited CPU/network at once instead of
// queueing behind a sane cap.
export class Semaphore {
  private available: number;
  private queue: Array<() => void> = [];

  constructor(concurrency: number) {
    this.available = concurrency;
  }

  async run<T>(fn: () => Promise<T>): Promise<T> {
    if (this.available <= 0) {
      await new Promise<void>((resolve) => this.queue.push(resolve));
    } else {
      this.available--;
    }

    try {
      return await fn();
    } finally {
      const next = this.queue.shift();
      if (next) next();
      else this.available++;
    }
  }
}

export const outboundFetchLimiter = new Semaphore(
  Number(process.env.OUTBOUND_CONCURRENCY) || 6
);
