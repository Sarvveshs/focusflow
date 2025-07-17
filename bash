# Create local folder
mkdir prodflix-saas
cd prodflix-saas

# Copy all the provided source code files into this folder
# (Use the complete code I provided above)

# Initialize and push
git init
git add .
git commit -m "🎉 Complete Prodflix SaaS platform"
git remote add origin https://github.com/Sarvveshs/prodflix-saas.git
git push -u origin main

# Install dependencies
npm install -g pnpm
pnpm install

# Start development
npx convex dev
pnpm dev