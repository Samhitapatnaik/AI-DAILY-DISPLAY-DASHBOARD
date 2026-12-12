import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/user";

const GITHUB_API_BASE = "https://api.github.com";
const USER_AGENT = "Compass.ai-Dashboard";

async function getGitHubCredentialsForUser(userId: string) {
  await connectDB();

  const dbUser = await User.findById(userId)
    .select("github.connected github.username github.accessToken github.profileUrl")
    .lean();

  if (!dbUser) {
    return {
      ok: false as const,
      connected: false,
      error: true,
      reason: "User account not found.",
    };
  }

  if (!dbUser.github?.connected || !dbUser.github?.accessToken) {
    return {
      ok: false as const,
      connected: false,
      error: false,
      reason:
        "GitHub is not connected for this account. Connect GitHub on the Integrations page to view your profile, repositories, and commit activity.",
    };
  }

  return {
    ok: true as const,
    username: dbUser.github.username || "",
    accessToken: dbUser.github.accessToken,
  };
}

function formatGitHubApiError(
  status: number,
  headers: Headers,
  errorBody: any
): string {
  const apiMessage = String(errorBody?.message || "");
  const lower = apiMessage.toLowerCase();

  if (status === 401 || lower.includes("bad credentials")) {
    return "Your GitHub authorization has expired or was revoked. Please reconnect GitHub on the Integrations page.";
  }

  if (status === 403) {
    if (
      headers.get("x-ratelimit-remaining") === "0" ||
      lower.includes("rate limit")
    ) {
      return "GitHub API rate limit exceeded. Please try again in a few minutes.";
    }
    return "GitHub permission is missing or insufficient to access this resource. Please reconnect GitHub on the Integrations page.";
  }

  if (status === 404) {
    return "Requested GitHub resource was not found.";
  }

  return `Unable to reach GitHub API: ${apiMessage || `HTTP ${status}`}`;
}

async function githubFetch(path: string, accessToken: string) {
  const response = await fetch(`${GITHUB_API_BASE}${path}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github+json",
      "User-Agent": USER_AGENT,
      "X-GitHub-Api-Version": "2022-11-28",
    },
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const reason = formatGitHubApiError(response.status, response.headers, data);
    const err = new Error(reason) as Error & { status?: number };
    err.status = response.status;
    throw err;
  }

  return { data, headers: response.headers };
}

async function fetchAllUserRepositories(accessToken: string, maxPages = 5) {
  const allRepos: any[] = [];

  for (let page = 1; page <= maxPages; page++) {
    const { data: pageRepos } = await githubFetch(
      `/user/repos?per_page=100&sort=updated&direction=desc&page=${page}`,
      accessToken
    );

    if (!Array.isArray(pageRepos) || pageRepos.length === 0) {
      break;
    }

    allRepos.push(...pageRepos);

    if (pageRepos.length < 100) {
      break;
    }
  }

  return allRepos;
}

export async function getGitHubProfileForUser(userId: string) {
  const creds = await getGitHubCredentialsForUser(userId);
  if (!creds.ok) {
    return {
      connected: creds.connected,
      error: creds.error,
      reason: creds.reason,
    };
  }

  try {
    const { data: ghUser } = await githubFetch("/user", creds.accessToken);

    return {
      connected: true,
      profile: {
        username: ghUser.login,
        name: ghUser.name || ghUser.login,
        bio: ghUser.bio || "",
        company: ghUser.company || "",
        location: ghUser.location || "",
        blog: ghUser.blog || "",
        profileUrl: ghUser.html_url || `https://github.com/${ghUser.login}`,
        followers: ghUser.followers ?? 0,
        following: ghUser.following ?? 0,
        publicRepos: ghUser.public_repos ?? 0,
        ownedPrivateRepos: ghUser.owned_private_repos ?? null,
        totalPrivateRepos: ghUser.total_private_repos ?? null,
        createdAt: ghUser.created_at || "",
      },
    };
  } catch (error: any) {
    console.error("Agent GitHub profile error:", error?.message || error);
    return {
      connected: false,
      error: true,
      reason: error?.message || "Failed to fetch GitHub profile.",
    };
  }
}

export interface GitHubReposOptions {
  limit?: number;
  sort?: "updated" | "stars" | "name";
  query?: string;
}

export async function getGitHubRepositoriesForUser(
  userId: string,
  options: GitHubReposOptions = {}
) {
  const creds = await getGitHubCredentialsForUser(userId);
  if (!creds.ok) {
    return {
      connected: creds.connected,
      error: creds.error,
      reason: creds.reason,
      repositories: [],
    };
  }

  try {
    const [{ data: ghUser, headers: userHeaders }, allRepos] = await Promise.all([
      githubFetch("/user", creds.accessToken),
      fetchAllUserRepositories(creds.accessToken, 5),
    ]);

    const usernameLower = String(ghUser.login || creds.username).toLowerCase();
    const ownedRepos = allRepos.filter(
      (repo) => String(repo.owner?.login || "").toLowerCase() === usernameLower
    );

    const languageCounts: Record<string, number> = {};
    let totalStars = 0;
    let totalForks = 0;

    for (const repo of allRepos) {
      totalStars += Number(repo.stargazers_count || 0);
      totalForks += Number(repo.forks_count || 0);
      if (repo.language) {
        languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
      }
    }

    const languagesSummary = Object.entries(languageCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([language, count]) => ({ language, count }));

    const queryStr =
      typeof options.query === "string" ? options.query.trim().toLowerCase() : "";

    let filteredRepos = allRepos;
    if (queryStr) {
      filteredRepos = allRepos.filter((repo) => {
        const name = String(repo.name || "").toLowerCase();
        const fullName = String(repo.full_name || "").toLowerCase();
        const desc = String(repo.description || "").toLowerCase();
        const lang = String(repo.language || "").toLowerCase();
        return (
          name.includes(queryStr) ||
          fullName.includes(queryStr) ||
          desc.includes(queryStr) ||
          lang.includes(queryStr)
        );
      });
    }

    const sortMode = options.sort || "updated";
    const sortedRepos = [...filteredRepos].sort((a, b) => {
      if (sortMode === "stars") {
        return (b.stargazers_count || 0) - (a.stargazers_count || 0);
      }
      if (sortMode === "name") {
        return String(a.name || "").localeCompare(String(b.name || ""));
      }
      return (
        new Date(b.updated_at || 0).getTime() -
        new Date(a.updated_at || 0).getTime()
      );
    });

    const rawLimit = Number(options.limit);
    const limit = Number.isFinite(rawLimit)
      ? Math.min(Math.max(Math.floor(rawLimit), 1), 50)
      : 15;

    const slicedRepos = sortedRepos.slice(0, limit);

    let detailedLanguages: Record<string, number> | null = null;
    if (queryStr && slicedRepos.length === 1 && slicedRepos[0].full_name) {
      try {
        const { data: langData } = await githubFetch(
          `/repos/${slicedRepos[0].full_name}/languages`,
          creds.accessToken
        );
        if (langData && typeof langData === "object") {
          detailedLanguages = langData;
        }
      } catch {
        // Non-fatal: primary language is still returned on the repo object
      }
    }

    const mappedRepos = slicedRepos.map((repo, idx) => ({
      name: repo.name,
      fullName: repo.full_name,
      description: repo.description || "",
      language: repo.language || "Not specified",
      ...(idx === 0 && detailedLanguages ? { languageBreakdownBytes: detailedLanguages } : {}),
      stars: repo.stargazers_count ?? 0,
      forks: repo.forks_count ?? 0,
      isPrivate: Boolean(repo.private),
      isFork: Boolean(repo.fork),
      updatedAt: repo.updated_at || "",
      pushedAt: repo.pushed_at || "",
      url: repo.html_url || "",
    }));

    const oauthScopes = userHeaders.get("x-oauth-scopes") || "";

    return {
      connected: true,
      username: ghUser.login,
      totalAccessibleRepos: allRepos.length,
      ownedReposCount: ownedRepos.length,
      publicReposCountOnProfile: ghUser.public_repos ?? null,
      ownedPrivateReposOnProfile: ghUser.owned_private_repos ?? null,
      fetchedPublicCount: allRepos.filter((r) => !r.private).length,
      fetchedPrivateCount: allRepos.filter((r) => r.private).length,
      totalStars,
      totalForks,
      languagesSummary,
      matchedCount: filteredRepos.length,
      returnedCount: mappedRepos.length,
      oauthScopes: oauthScopes || undefined,
      repositories: mappedRepos,
    };
  } catch (error: any) {
    console.error("Agent GitHub repositories error:", error?.message || error);
    return {
      connected: false,
      error: true,
      reason: error?.message || "Failed to fetch GitHub repositories.",
      repositories: [],
    };
  }
}

export interface GitHubRecentCommitsOptions {
  limit?: number;
  page?: number;
  repo?: string;
}

export async function getGitHubRecentCommitsForUser(
  userId: string,
  options: GitHubRecentCommitsOptions = {}
) {
  const creds = await getGitHubCredentialsForUser(userId);
  if (!creds.ok) {
    return {
      connected: creds.connected,
      error: creds.error,
      reason: creds.reason,
      commits: [],
    };
  }

  try {
    const rawLimit = Number(options.limit);
    const limit = Number.isFinite(rawLimit)
      ? Math.min(Math.max(Math.floor(rawLimit), 1), 20)
      : 10;

    const rawPage = Number(options.page);
    const page = Number.isFinite(rawPage)
      ? Math.max(Math.floor(rawPage), 1)
      : 1;

    const allRepos = await fetchAllUserRepositories(creds.accessToken, 5);

    // Sort repositories by most recent push/update timestamp
    const reposByRecentPush = [...allRepos].sort((a, b) => {
      const timeA = new Date(a.pushed_at || a.updated_at || 0).getTime();
      const timeB = new Date(b.pushed_at || b.updated_at || 0).getTime();
      return timeB - timeA;
    });

    const repoFilter =
      typeof options.repo === "string" ? options.repo.trim().toLowerCase() : "";

    let targetRepos = reposByRecentPush;
    if (repoFilter) {
      targetRepos = reposByRecentPush.filter((r) => {
        const name = String(r.name || "").toLowerCase();
        const fullName = String(r.full_name || "").toLowerCase();
        return name === repoFilter || fullName === repoFilter || fullName.includes(repoFilter);
      });

      if (targetRepos.length === 0) {
        return {
          connected: true,
          username: creds.username,
          page,
          limit,
          totalCommitsReturned: 0,
          hasMore: false,
          reason: `No accessible repository matching "${options.repo}" was found.`,
          commits: [],
        };
      }
    }

    // Query top recently-pushed repositories (up to 10 across repos, or matched repos)
    const reposToInspect = repoFilter ? targetRepos.slice(0, 5) : targetRepos.slice(0, 10);
    const isSingleRepoQuery = repoFilter && reposToInspect.length === 1;
    const perRepoFetchCount = isSingleRepoQuery
      ? limit
      : Math.min(Math.max(limit * page, 10), 30);

    const commitBatches = await Promise.all(
      reposToInspect.map(async (repo) => {
        if (!repo.full_name) return { commits: [], hasMorePage: false };

        const apiPage = isSingleRepoQuery ? page : 1;
        try {
          const { data, headers } = await githubFetch(
            `/repos/${repo.full_name}/commits?per_page=${perRepoFetchCount}&page=${apiPage}`,
            creds.accessToken
          );

          if (!Array.isArray(data)) {
            return { commits: [], hasMorePage: false };
          }

          const linkHeader = headers.get("link") || "";
          const hasNextLink = linkHeader.includes('rel="next"');

          const mapped = data.map((c: any) => {
            const fullMessage = String(c.commit?.message || "").trim();
            const headline = fullMessage.split(/\r?\n/)[0] || "(No commit message)";
            const date =
              c.commit?.author?.date || c.commit?.committer?.date || "";

            return {
              repository: repo.full_name,
              repoName: repo.name,
              sha: String(c.sha || "").slice(0, 7),
              message: headline,
              fullMessage:
                fullMessage.length > 300
                  ? `${fullMessage.slice(0, 300)}...`
                  : fullMessage,
              author:
                c.commit?.author?.name ||
                c.author?.login ||
                "Unknown",
              authorUsername: c.author?.login || null,
              date,
              url: c.html_url || "",
            };
          });

          return { commits: mapped, hasMorePage: hasNextLink };
        } catch (err: any) {
          // 409 Conflict indicates an empty repository with 0 commits — skip safely
          if (err?.status === 409) {
            return { commits: [], hasMorePage: false };
          }
          // Re-throw auth / rate-limit errors so caller gets accurate error feedback
          if (err?.status === 401 || err?.status === 403) {
            throw err;
          }
          console.warn(
            `Skipping commits for ${repo.full_name}:`,
            err?.message || err
          );
          return { commits: [], hasMorePage: false };
        }
      })
    );

    const allCommits = commitBatches
      .flatMap((b) => b.commits)
      .sort(
        (a, b) =>
          new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
      );

    let pagedCommits = allCommits;
    let hasMore = false;

    if (isSingleRepoQuery) {
      pagedCommits = allCommits.slice(0, limit);
      hasMore = commitBatches[0]?.hasMorePage || false;
    } else {
      const startIndex = (page - 1) * limit;
      pagedCommits = allCommits.slice(startIndex, startIndex + limit);
      hasMore =
        allCommits.length > startIndex + limit ||
        targetRepos.length > reposToInspect.length;
    }

    return {
      connected: true,
      username: creds.username,
      page,
      limit,
      inspectedReposCount: reposToInspect.length,
      totalCommitsReturned: pagedCommits.length,
      hasMore,
      mostRecentlyWorkedRepo:
        pagedCommits[0]?.repository || reposByRecentPush[0]?.full_name || null,
      commits: pagedCommits,
    };
  } catch (error: any) {
    console.error("Agent GitHub commits error:", error?.message || error);
    return {
      connected: false,
      error: true,
      reason: error?.message || "Failed to fetch recent GitHub commits.",
      commits: [],
    };
  }
}
