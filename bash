# 1. Create GitHub repo at: https://github.com/new
#    - Name: prodflix-saas
#    - Description: Netflix-inspired productivity SaaS with AI features
#    - Make it Public ✓

# 2. Push your code:
git clone https://github.com/Sarvveshs/prodflix-saas.git
cd prodflix-saas

# Done! Your complete project will be on GitHub

gh auth login

git pull origin main

git push --set-upstream origin main

git remote set-url origin git@github.com:Sarvveshs/prodflix-saas.git

# Install dependencies
pnpm install

# Start development servers
pnpm dev          # Frontend (Vite)
npx convex dev    # Backend (Convex)

# Type checking
npx tsc --noEmit

# Build for production
pnpm build

# Deploy backend
npx convex deploy