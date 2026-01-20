# Use Node.js 18 Alpine for smaller image size
FROM node:18-alpine

# Install build dependencies for sqlite3 and wget for healthcheck
RUN apk add --no-cache python3 make g++ sqlite wget

WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./

# Install ALL dependencies (needed for build)
RUN npm ci

# Copy application files
COPY . .

# Build the Next.js application
RUN npm run build

# Remove dev dependencies and keep only production
RUN npm prune --production

# Create data directory for SQLite database
RUN mkdir -p /app/data && chown -R node:node /app/data

# Expose port
EXPOSE 3000

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV NEXT_TELEMETRY_DISABLED=1

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:3000 || exit 1

# Start script that runs migrations, seeds, and starts the server
CMD ["sh", "-c", "node scripts/migrate.js && node scripts/seed.js && npm start"]
