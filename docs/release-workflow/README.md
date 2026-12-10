# CanonForge research release: draft without a Dot sign-in

This workflow is a **template for a dedicated research release repository**. Do not enable Zenodo or use this workflow on the CanonForge engine or live OMEGAv6 repository; automatic archiving is for a repository release, not a promise to archive arbitrary attached files. The two mixed-purpose repositories are explicitly refused by the workflow.

1. Copy the reviewed workflow into `.github/workflows/` in the dedicated repository and put it on the default branch. Do not commit private source files to a public repository for review.
2. After clearance of the release tree, put the reviewed `MANIFEST.tsv` at its root, record its SHA-256, and set the repository Actions variable `CANONFORGE_RELEASE_REPOSITORY` to its exact `owner/repo` name. Review the complete tree at the intended commit. The manifest digest binds the supplied inventory, not the accuracy or licensing of its entries.
3. From a GitHub session with write access, choose **Actions → Draft CanonForge research release → Run workflow** on the default branch. Supply a new tag, the reviewed full commit SHA, and the manifest SHA-256. GitHub supplies a short-lived repository token to the job. No personal token, Apple credentials, or app secrets are used.
4. Inspect the reported draft GitHub release. The workflow never publishes, changes a repository's visibility, submits to Zenodo, or produces a DOI. Existing tags and releases cause the run to stop. If a call fails after creation, inspect GitHub before retrying.
5. For a cleared public repository to be archived automatically, enable just that repository in [Zenodo](https://help.zenodo.org/docs/vcs/enable-repository/) and verify the resulting record after separately publishing the approved release. Keep large or non-software research deposits separate when appropriate and link their Zenodo DOI to the reviewed GitHub tag.

Source: [GitHub Actions workflow permissions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#permissions), [GitHub Releases API](https://docs.github.com/en/rest/releases/releases).
