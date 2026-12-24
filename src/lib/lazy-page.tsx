import { lazy, useState, type ComponentType, type FunctionComponent } from "react";

export type LazyComponent<Props> = FunctionComponent<Props> & {
  preload: () => Promise<void>;
  /** Runs the callback once the component is ready to render. For menus, which should open without a loading state. */
  whenReady: (callback: () => void) => void;
};

/**
 * React.lazy for a named export, plus a preload() that starts the download early. A component that has
 * already arrived renders immediately. React.lazy on its own would show the fallback first, and React
 * then keeps a fallback on screen for up to 300 ms.
 */
export function lazyPage<Name extends string, Props extends object = object>(
  load: () => Promise<Record<Name, ComponentType<Props>>>,
  name: Name
): LazyComponent<Props> {
  let loaded: ComponentType<Props> | null = null;
  const preload = async () => {
    loaded = (await load())[name];
  };
  const Lazy = lazy(async () => {
    await preload();
    return { default: loaded! };
  }) as ComponentType<Props>;

  function LazyPage(props: Props) {
    // Chosen once per mount, so a download that finishes later never swaps out a page that is in use.
    const [Component] = useState<ComponentType<Props>>(() => loaded ?? Lazy);
    return <Component {...props} />;
  }
  // Without a connection nothing opens, and the next tap tries again.
  const whenReady = (callback: () => void) => void preload().then(callback, () => undefined);
  return Object.assign(LazyPage, { preload, whenReady });
}
