# Contributing

## Setup

```bash
pnpm install
pnpm build
```

**Note:** `@paperclipai/adapter-utils` is not yet published to npm. To develop locally, you need a [Paperclip](https://github.com/paperclipai/paperclip) clone and `pnpm link` the adapter-utils package.

## Development

```bash
pnpm dev    # watch mode (tsc --watch)
pnpm build  # one-time build
```

## Submitting Changes

1. Fork and create a branch
2. Make your changes
3. Run `pnpm build` — must succeed with no errors
4. Submit a PR describing what changed and why

## References

- [Paperclip external adapter docs](https://github.com/paperclipai/paperclip/blob/master/docs/adapters/external-adapters.md)
- [Creating an adapter](https://github.com/paperclipai/paperclip/blob/master/docs/adapters/creating-an-adapter.md)
