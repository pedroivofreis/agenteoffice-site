import { startTelemetry } from './lib/telemetry.js'

startTelemetry({ apiUrl: import.meta.env.VITE_API_URL || 'https://web-production-32a87.up.railway.app' })
