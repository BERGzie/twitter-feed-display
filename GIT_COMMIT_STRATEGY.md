# Git Commit Strategy

## Commit Message Format

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <subject>

<body>

<footer>
```

## Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, missing semicolons, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks, dependency updates
- `build`: Build system or dependency changes

## Scopes

- `backend`: Backend changes
- `frontend`: Frontend changes
- `database`: Database schema or queries
- `config`: Configuration changes
- `api`: API endpoint changes
- `ui`: UI/UX changes
- `scheduler`: Scheduler-related changes
- `fetcher`: Tweet fetching logic

## Examples

### Feature Commits

```
feat(backend): add Twitter API v2 integration

- Implement tweet fetching from multiple handles
- Add rate limit handling
- Include fallback to mock mode

Closes #1
```

```
feat(frontend): implement QR code display

- Add qrcode.react library
- Generate QR codes for tweet URLs
- Style QR code container
```

### Fix Commits

```
fix(database): resolve duplicate tweet insertion

- Add UNIQUE constraint on tweet_id
- Handle duplicate errors gracefully
- Update error messages

Fixes #5
```

```
fix(frontend): correct monitor detection logic

- Fix secondary monitor detection
- Update useMonitorDetection hook
- Add fallback for single monitor
```

### Documentation Commits

```
docs: add comprehensive README

- Include setup instructions
- Add API documentation
- Document configuration options
```

### Refactoring Commits

```
refactor(backend): extract tweet processing logic

- Move tweet processing to separate service
- Improve code organization
- Add unit tests
```

## Branch Strategy

### Main Branches

- `main`: Production-ready code
- `develop`: Development branch

### Feature Branches

```
feature/twitter-api-integration
feature/qr-code-display
feature/monitor-detection
```

### Fix Branches

```
fix/duplicate-tweet-bug
fix/monitor-detection
fix/api-rate-limit
```

### Hotfix Branches

```
hotfix/critical-db-error
hotfix/security-patch
```

## Commit Workflow

### 1. Initial Setup
```bash
git commit -m "chore: initial project setup

- Add project structure
- Configure dependencies
- Set up build tools"
```

### 2. Feature Development
```bash
# Create feature branch
git checkout -b feature/tweet-fetcher

# Make changes and commit
git commit -m "feat(backend): implement tweet fetcher service

- Add Twitter API v2 integration
- Implement handle validation
- Add error handling"

# Push and create PR
git push origin feature/tweet-fetcher
```

### 3. Bug Fixes
```bash
git checkout -b fix/deduplication-bug

git commit -m "fix(database): fix tweet deduplication logic

- Correct SQL query for unseen tweets
- Add proper indexing
- Update tests

Fixes #12"
```

## Commit Frequency

- **Small, logical commits**: Commit after completing a small feature or fix
- **Atomic commits**: Each commit should be a complete, working change
- **Meaningful messages**: Write clear, descriptive commit messages

## Example Commit History

```
feat(backend): add Express server setup
feat(database): implement SQLite schema
feat(backend): add tweet fetching service
feat(backend): implement deduplication system
feat(backend): add scheduler for auto-refresh
feat(frontend): create React app structure
feat(frontend): implement tweet display component
feat(frontend): add QR code generation
feat(frontend): implement animations
feat(frontend): add control panel
fix(backend): handle API rate limits gracefully
docs: add comprehensive README
test(backend): add unit tests for tweet fetcher
refactor(frontend): improve component structure
chore: update dependencies
```

## Pre-commit Checklist

- [ ] Code follows project style guide
- [ ] Tests pass (if applicable)
- [ ] Documentation updated (if needed)
- [ ] Commit message follows format
- [ ] No console.logs or debug code
- [ ] Environment variables documented

## Release Tags

Use semantic versioning:

```
v1.0.0  # Initial release
v1.1.0  # New features
v1.1.1  # Bug fixes
v2.0.0  # Major changes
```

## Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Feature
- [ ] Bug fix
- [ ] Documentation
- [ ] Refactoring

## Testing
- [ ] Unit tests added/updated
- [ ] Manual testing completed
- [ ] All tests pass

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings
```

## Best Practices

1. **Write clear commit messages**: Future you will thank you
2. **Commit often**: Small, logical commits are better
3. **Review before committing**: Check what you're committing
4. **Use branches**: Don't commit directly to main
5. **Test before committing**: Ensure code works
6. **Update documentation**: Keep docs in sync with code
