type ElementClass<T extends HTMLElement> = {new(): T};

export function requiredElement(id: string): HTMLElement;
export function requiredElement<T extends HTMLElement>(id: string, kind: ElementClass<T>): T;
export function requiredElement(id: string, kind: ElementClass<HTMLElement> = HTMLElement): HTMLElement {
 const element = document.getElementById(id);
 if (!(element instanceof kind)) throw new Error('Missing or unexpected element: '+id);
 return element;
}
