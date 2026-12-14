// Fetch on the server so visiting the cover does not contact GitHub from the student's device.
export async function GET() {
  try {
    const response = await fetch("https://api.github.com/repos/sebinsebon/paessed.cl", {
      next: { revalidate: 3600 }, signal: AbortSignal.timeout(3500),
    });
    if (response.ok) {
      const { stargazers_count } = await response.json();
      if (typeof stargazers_count === "number") return Response.json({ stargazers_count });
    }
  } catch { /* The repository link works without a count. */ }
  return new Response(null, { status: 204 });
}
