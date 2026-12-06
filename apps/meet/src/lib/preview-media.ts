// Own every preview stream, including captures that resolve after preview unmounts.
// Serializing requests avoids opening two phone camera sessions at the same time.
export class PreviewMedia {
  private revision = 0;
  private stream: MediaStream | null = null;
  private pending: Promise<unknown> = Promise.resolve();

  constructor(private capture: (constraints: MediaStreamConstraints) => Promise<MediaStream>) {}

  stop() {
    this.revision++;
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
  }

  replace(constraints: MediaStreamConstraints): Promise<MediaStream | null> {
    this.stop();
    const revision = this.revision;
    const result = this.pending.then(async () => {
      if (revision !== this.revision) return null;
      const stream = await this.capture(constraints);
      if (revision !== this.revision) {
        stream.getTracks().forEach((track) => track.stop());
        return null;
      }
      this.stream = stream;
      return stream;
    });
    // A denied request must not block a later attempt to enable the camera.
    this.pending = result.catch(() => {});
    return result;
  }
}
