import { createElement, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';

export interface DefineCustomElementOptions {
  /** Kebab-case HTML attributes that are passed to the component as camelCase props. */
  attributes?: string[];
  /** Object inputs the host app sets as DOM properties, e.g. `el.context = { ... }`. */
  properties?: string[];
}

function toCamelCase(name: string): string {
  return name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
}

function toProps(
  element: HTMLElement,
  attributes: readonly string[],
): Record<string, string> {
  const props: Record<string, string> = {};
  for (const attribute of attributes) {
    if (element.hasAttribute(attribute)) {
      props[toCamelCase(attribute)] = element.getAttribute(attribute) ?? '';
    }
  }
  return props;
}

/**
 * Registers a React component as a custom element (`<name>`) on the global
 * `customElements` registry. Attributes listed in `options.attributes` are
 * passed to the component as camelCase props and re-render on change.
 * Properties listed in `options.properties` are exposed as DOM properties
 * (e.g. `el.context = { ... }`) — the framework-agnostic way for hosts to
 * pass objects in.
 *
 * Every input also gets a DOM property accessor in both spellings — the
 * attribute's own kebab-case name (`el['refetch-key'] = ...`) and the
 * camelCase prop name (`el.refetchKey = ...`) — so hosts that bind
 * properties rather than attributes (Angular's `[refetch-key]`, React 19's
 * `refetchKey={...}`, Vue's `:refetch-key`) hit the setter instead of
 * writing a dead expando.
 */
export function defineCustomElement(
  name: string,
  component: ComponentType<any>,
  options: DefineCustomElementOptions = {},
): void {
  if (customElements.get(name)) return;

  const attributes = options.attributes ?? [];
  const properties = options.properties ?? [];

  class ReactElement extends HTMLElement {
    static observedAttributes: string[] = [...attributes];

    #root: Root | null = null;

    /** Values written through the DOM property accessors defined below. */
    propertyValues: Record<string, unknown> = {};

    render(): void {
      this.#root?.render(
        createElement(component, {
          ...toProps(this, attributes),
          ...this.propertyValues,
        }),
      );
    }

    connectedCallback(): void {
      this.#root ??= createRoot(this);
      this.render();
    }

    disconnectedCallback(): void {
      this.#root?.unmount();
      this.#root = null;
    }

    attributeChangedCallback(): void {
      this.render();
    }
  }

  const accessors = new Set(properties);
  for (const attribute of attributes) {
    accessors.add(attribute);
    accessors.add(toCamelCase(attribute));
  }

  for (const accessor of accessors) {
    // Both spellings of the same input share one storage key (the camelCase
    // prop name), so attribute and property writes stay in sync.
    const key = toCamelCase(accessor);
    Object.defineProperty(ReactElement.prototype, accessor, {
      configurable: true,
      get(this: ReactElement): unknown {
        return this.propertyValues[key];
      },
      set(this: ReactElement, value: unknown): void {
        this.propertyValues[key] = value;
        this.render();
      },
    });
  }

  customElements.define(name, ReactElement);
}
