export const date = (at: number) =>
  new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(at);
export const number = (n: number) => String(n).padStart(2, "0");
