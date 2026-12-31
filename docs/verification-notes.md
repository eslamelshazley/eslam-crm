# Verification notes

A tool answers a different question from the one asked. Three instances in one night, 2026-12-31:

- A credential check that read the password the same wrong way it had been written, so it agreed with itself and both were wrong.
- A grep of a branch name where the branch was a moving pointer: three agents read three different files and all three were sure they had "the branch".
- A line-based key scan that could not see object boundaries, so it counted one object's 88 keys as duplicates of another's and reported 88 duplicates where there was one.

In each case the tool worked exactly as built and the answer was still wrong, because the question it answered was not the question being asked.

**Rule:** before trusting a count, say what the tool actually counted. If you cannot say it in a sentence, the count is not evidence yet.
