import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // pg(node-postgres)는 동적 require가 있어 번들러와 충돌할 수 있어요.
  // "번들하지 말고 그대로 불러오라"고 지정합니다.
  serverExternalPackages: ["pg"],
};

export default nextConfig;
