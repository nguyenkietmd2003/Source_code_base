import type { Logger } from "#/shared/application/logger.ts";

type Disposable = {
  name: string;
  dispose: () => Promise<void>;
};

export class ResourceRegistry {
  private readonly resources: Disposable[] = [];
  private readonly logger: Logger;

  constructor(logger: Logger) {
    this.logger = logger;
  }

  add(name: string, dispose: () => Promise<void>): void {
    this.resources.push({ name, dispose });
  }

  async disposeAll(): Promise<void> {
    while (this.resources.length > 0) {
      const disposable = this.resources.pop();
      if (disposable !== undefined) {
        await this.disposeSafely(disposable);
      }
    }
  }

  private async disposeSafely(disposable: Disposable): Promise<void> {
    try {
      await disposable.dispose();
      this.logger.info({ resource: disposable.name }, "Resource disposed");
    } catch (error) {
      this.logger.error({ err: error, resource: disposable.name }, "Failed to dispose resource");
    }
  }
}
