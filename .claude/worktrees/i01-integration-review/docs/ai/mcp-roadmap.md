# MCP Roadmap

This scaffold does not auto-configure MCP servers, because external integrations depend on your actual toolchain and credentials.

## Suggested phases

### Phase 1: Source-control visibility
- GitHub issue and PR inspection
- CI status reading

### Phase 2: Product/design context
- Figma or design-system MCP where UI work matters
- documentation workspace or knowledge base MCP if specs live outside the repo

### Phase 3: Runtime feedback
- error monitoring
- logs and traces
- read-only data inspection

## Selection rule
Add an MCP integration only when it materially reduces hand-copying or improves correctness. Do not connect external systems solely because the integration exists.
