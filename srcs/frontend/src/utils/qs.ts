export const qs = (sel: string) => document.querySelector(sel) as HTMLElement;
export const qsa = (sel: string) =>
    Array.from(document.querySelectorAll(sel)) as HTMLElement[];