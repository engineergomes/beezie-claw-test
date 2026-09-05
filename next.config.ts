import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  agentRules: false,
  devIndicators: false,
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*'],
}

export default nextConfig
