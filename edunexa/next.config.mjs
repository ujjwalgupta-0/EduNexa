/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  // Keep Next/Turbopack anchored to the app package when the repository also
  // contains an unrelated root lockfile.
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
