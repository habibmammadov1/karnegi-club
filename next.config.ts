import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docker üçün kiçik, müstəqil build
  output: "standalone",
  poweredByHeader: false,
  // PGlite (lokal baza) WASM faylını öz qovluğundan oxuyur, bundle edilməməlidir
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;
