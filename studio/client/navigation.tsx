export const usePathname = () => location.pathname;
export const useSearchParams = () => new URLSearchParams(location.search);
export function notFound() {
  throw Error("This page is absent from the selected version.");
}
