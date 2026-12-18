import { fetchGearbox } from './utils'

export async function deployPublishedTrialsToProduction() {
  const deployProductionDataUrl =
    window.RUNTIME_CONFIG?.DEPLOY_PRODUCTION_DATA_URL

  if (!deployProductionDataUrl) {
    throw new Error('Production deployment endpoint is not configured.')
  }

  const response = await fetchGearbox(deployProductionDataUrl, {
    method: 'POST',
    credentials: 'include',
  })

  if (!response.ok) {
    throw new Error('Unable to deploy staged trials to production.')
  }
}
