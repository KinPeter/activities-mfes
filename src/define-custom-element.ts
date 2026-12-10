import { createElement, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';

export interface DefineCustomElementOptions {
  /** Kebab-case HTML attributes that are passed to the component as camelCase props. */
  attributes?: string[];
}

function toProps(
  element: HTMLElement,
  attributes: readonly string[],
): Record<string, string> {
  const props: Record<string, string> = {};
  for (const attribute of attributes) {
    if (element.hasAttribute(attribute)) {
      const prop = attribute.replace(/-([a-z])/g, (_, letter: string) =>
        letter.toUpperCase(),
      );
      props[prop] = element.getAttribute(attribute) ?? '';
    }
  }
  return props;
}

/**
 * Registers a React component as a custom element (`<name>`) on the global
 * `customElements` registry. Attributes listed in `options.attributes` are
 * passed to the component as camelCase props and re-render on change.
 */
export function defineCustomElement(
  name: string,
  component: ComponentType<any>,
  options: DefineCustomElementOptions = {},
): void {
  if (customElements.get(name)) return;

  const attributes = options.attributes ?? [];

  class ReactElement extends HTMLElement {
    static observedAttributes: string[] = [...attributes];

    #root: Root | null = null;

    connectedCallback(): void {
      this.#root ??= createRoot(this);
      this.#root.render(createElement(component, toProps(this, attributes)));
    }

    disconnectedCallback(): void {
      this.#root?.unmount();
      this.#root = null;
    }

    attributeChangedCallback(): void {
      this.#root?.render(createElement(component, toProps(this, attributes)));
    }
  }

  customElements.define(name, ReactElement);
}
