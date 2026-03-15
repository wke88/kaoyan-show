export enum StatusCode {
  SUCCESS = 0,
  UNAUTHORIZED = 401,
  TOKEN_EXPIRED = 4001,
  FORBIDDEN = 403,
}

interface EnvConfig {
  baseURL: string
  timeout: number
}

const envConfigs: Record<string, EnvConfig> = {
  development: {
    baseURL: 'http://localhost:3000/api',
    timeout: 10000,
  },
  production: {
    baseURL: 'https://api.kaoyan-show.com/api',
    timeout: 15000,
  },
}

const nodeEnv = process.env.NODE_ENV || 'development'
const currentConfig: EnvConfig = envConfigs[nodeEnv] || envConfigs.development

export default currentConfig
