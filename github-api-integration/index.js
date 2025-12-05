import axios from "axios";
import fs from "fs-extra";

const CACHE_FILE = "./cache.json";
async function loadCache() {
  try {
    if (await fs.pathExists(CACHE_FILE)) {
      return await fs.readJSON(CACHE_FILE);
    }
  } catch (err) {
    console.error("Error loading cache:", err.message);
  }
  return {};
}

async function saveCache(data) {
  try {
    await fs.writeJSON(CACHE_FILE, data, { spaces: 2 });
  } catch (err) {
    console.error("Error saving cache:", err.message);
  }
}

async function fetchRepos(username) {
  try {
    const response = await axios.get(
      `https://api.github.com/users/${username}/repos`,
      { timeout: 5000 }
    );
    if (!Array.isArray(response.data)) {
      throw new Error("Unexpected response format while fetching repositories");
    }
    return response.data;
  } catch (err) {
    if (err.code === "ECONNABORTED") {
      throw new Error("Network timeout while fetching repositories");
    }
    if (err.response) {
      throw new Error(
        `GitHub API error (repos): ${err.response.status} ${err.response.statusText}`
      );
    }
    throw new Error("Failed to fetch repositories: " + err.message);
  }
}

async function fetchIssues(username, repoName) {
  try {
    const response = await axios.get(
      `https://api.github.com/repos/${username}/${repoName}/issues`,
      { timeout: 5000 }
    );
    if (!Array.isArray(response.data)) {
      throw new Error("Unexpected response format while fetching issues");
    }
    return response.data;
  } catch (err) {
    if (err.code === "ECONNABORTED") {
      throw new Error("Network timeout while fetching issues");
    }
    if (err.response) {
      throw new Error(
        `GitHub API error (issues): ${err.response.status} ${err.response.statusText}`
      );
    }
    throw new Error("Failed to fetch issues: " + err.message);
  }
}

function filterRepos(repos, filters) {
  return repos.filter((repo) => {
    if (filters.language && repo.language !== filters.language) return false;
    if (
      typeof filters.stars === "number" &&
      repo.stargazers_count < filters.stars
    )
      return false;
    if (
      typeof filters.openIssues === "number" &&
      repo.open_issues < filters.openIssues
    )
      return false;
    return true;
  });
}

function displayRepos(repos) {
  if (!repos.length) {
    console.log("No repositories match the applied filters.");
    return;
  }

  console.log("\n=== Filtered Repository List ===\n");
  repos.forEach((repo, index) => {
    console.log(
      `${index + 1}. ${repo.name} | ⭐ ${repo.stargazers_count} | Open issues: ${
        repo.open_issues
      }`
    );
    console.log(`   Language: ${repo.language || "N/A"}`);
    console.log(`   Description: ${repo.description || "No description"}`);
    console.log("");
  });
}

function displayRepoDetails(repo, issues) {
  console.log("\n=== Repository Details ===\n");
  console.log("Name:", repo.name);
  console.log("Full Name:", repo.full_name);
  console.log("Description:", repo.description || "No description");
  console.log("Language:", repo.language || "N/A");
  console.log("Stars:", repo.stargazers_count);
  console.log("Open Issues:", repo.open_issues);
  console.log("URL:", repo.html_url);
  console.log("");

  console.log("=== Top Issues (up to 5) ===");
  if (!issues.length) {
    console.log("No open issues found for this repository.");
  } else {
    issues.slice(0, 5).forEach((issue, i) => {
      console.log(`${i + 1}. #${issue.number} - ${issue.title}`);
    });
  }
}

(async () => {
  // Allow username via CLI arg or default to "vercel"
  const username = process.argv[2] || "vercel";

  console.log(`Using GitHub user/org: ${username}`);

  let cache = await loadCache();

  try {
   
    if (!cache[username] || !Array.isArray(cache[username].repos)) {
      console.log("Fetching repositories from GitHub API...");
      const repos = await fetchRepos(username);

      cache[username] = {
        repos,
        fetchedAt: new Date().toISOString()
      };

      await saveCache(cache);
    } else {
      console.log(
        `Using cached data for '${username}' (fetched at ${cache[username].fetchedAt})`
      );
    }

    const repos = cache[username].repos;

    
    const filteredRepos = filterRepos(repos, {
      language: "JavaScript",
      stars: 500,
      openIssues: 5
    });

    displayRepos(filteredRepos);

    if (!filteredRepos.length) {
      console.log(
        "No repository satisfies the filter criteria. Try changing filters in the code."
      );
      return;
    }

    
    const selectedRepo = filteredRepos[0];
    console.log(
      `\nFetching issues for detailed view: ${selectedRepo.name}...\n`
    );

    const issues = await fetchIssues(username, selectedRepo.name);
    displayRepoDetails(selectedRepo, issues);
  } catch (err) {
    console.error("\nUnexpected error:", err.message);
    process.exit(1);
  }
})();
