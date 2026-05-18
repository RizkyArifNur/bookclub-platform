FROM oven/bun:1-alpine AS base
WORKDIR /app

# Install production dependencies
FROM base AS deps
COPY package.json ./
RUN bun install --production

# Copy Prisma client (needed at runtime)
FROM base AS runner
COPY --from=deps /app/node_modules ./node_modules
COPY src ./src
COPY prisma ./prisma

# Generate Prisma client
RUN bunx prisma generate

EXPOSE 3001
CMD ["bun", "run", "src/index.ts"]
