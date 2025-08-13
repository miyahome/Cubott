class Container {
  private services: Map<string, any> = new Map();
  private factories: Map<string, () => any> = new Map();

  register(name: string, instance: any): void {
    this.services.set(name, instance);
  }

  registerFactory(name: string, factory: () => any): void {
    this.factories.set(name, factory);
  }

  resolve<T>(name: string): T {
    if (this.services.has(name)) {
      return this.services.get(name) as T;
    }
    if (this.factories.has(name)) {
      const instance = this.factories.get(name)!();
      this.register(name, instance);
      return instance as T;
    }
    throw new Error(`Service ${name} not found in container`);
  }
}

export const container = new Container();