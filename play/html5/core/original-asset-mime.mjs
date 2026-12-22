// Static hosts may use the older WAV media type for the same bytes.
export function matchesOriginalAssetMime(contentType, expected) {
  const actual = (contentType ?? "").split(";", 1)[0].trim().toLowerCase();
  return actual === expected || (expected === "audio/wav" && actual === "audio/x-wav");
}
