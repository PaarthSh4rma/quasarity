export async function shareText(text: string, forceClipboard = false) {
  if (!forceClipboard && typeof navigator.share === "function") {
    try {
      await navigator.share({ title: "QUASARITY expedition", text });
      return "Flight report shared.";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError")
        return "Sharing cancelled. The text is still available below.";
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return "Flight report copied.";
  } catch {
    return "Select and copy the report below.";
  }
}

export function challengeInput(value: string) {
  const input = value.trim();
  if (input.length > 2600)
    throw new Error("This Wormhole link exceeds the size limit.");
  if (!input.includes(":")) return input;
  const url = new URL(input);
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    !url.hash.startsWith("#wormhole=")
  )
    throw new Error("Enter a valid QUASARITY Wormhole link.");
  return url.hash.slice("#wormhole=".length);
}
