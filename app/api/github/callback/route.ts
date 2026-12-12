import { handleGitHubCallback } from "@/app/lib/githubOAuth";

export async function GET(request: Request) {
  return handleGitHubCallback(request);
}
