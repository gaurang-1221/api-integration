# GitHub API Integration – Global Trend Assignment

This mini-application is built for the **GLOBAL TREND – API Integration Internship** assignment.  
It demonstrates fetching data from a public REST API (GitHub), caching responses, filtering results, and presenting both a list and a detailed view. :contentReference[oaicite:1]{index=1}

---

## 🔧 Tech Stack

- **Runtime**: Node.js
- **HTTP Client**: axios
- **File Handling / Cache**: fs-extra
- **API**: GitHub REST API

Endpoints used:

1. `GET /users/{username}/repos` – list public repositories for a user/org  
2. `GET /repos/{username}/{repo}/issues` – list issues for a repository  

---

## 🚀 Features

- Fetches repositories for a given GitHub user/organisation
- Uses **two different GitHub endpoints** (repos + issues)
- Caches data in a local `cache.json` file
- Prints:
  - A **filtered list** of repositories
  - A **detailed view** of a single repository (with issues)
- Handles errors:
  - Network failures
  - Timeouts
  - Non-2xx responses
  - Unexpected / malformed response structures

---

## 🧩 How It Works

1. On startup, the script:
   - Reads `cache.json` if present.
   - If no cached data is available for that username, it calls `GET /users/{username}/repos` and saves the result in `cache.json`.

2. It then applies simple filters:
   - Language: `JavaScript`
   - `stargazers_count >= 500`
   - `open_issues >= 5`

3. It prints the filtered repository list to the CLI.

4. If at least one repository matches:
   - It selects the first repo from the filtered list.
   - Calls `GET /repos/{username}/{repo}/issues` for that repo.
   - Prints a detailed view of the repository and up to 5 of its issues.

---

## 🧪 Running the Project

### 1. Install dependencies

```bash
npm install
