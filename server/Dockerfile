# =============================================================================
# Flowbites Backend — AWS deployment image
# Compatible with: ECS Fargate, Elastic Beanstalk, EC2 (Docker), App Runner
# =============================================================================

FROM node:20-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# =============================================================================

FROM node:20-alpine AS runner

RUN addgroup -S flowbites && adduser -S flowbites -G flowbites

WORKDIR /app

ENV NODE_ENV=production

# Copy production deps + source
COPY --from=deps /app/node_modules ./node_modules
COPY src ./src
COPY package.json ./

# Create upload directories (use S3/Cloudinary in prod — these are fallback)
RUN mkdir -p uploads/images uploads/templates uploads/shots uploads/avatars \
    uploads/documents uploads/resumes \
    && chown -R flowbites:flowbites /app

USER flowbites

EXPOSE 5001

HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:5001/health || exit 1

CMD ["node", "src/index.js"]
