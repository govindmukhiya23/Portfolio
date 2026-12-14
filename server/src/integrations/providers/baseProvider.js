export class BaseProvider {
  constructor(providerKey, displayName) {
    this.provider = providerKey;
    this.displayName = displayName;
  }

  getCapabilities() {
    return {
      profile: false,
      projects: false,
      certifications: false,
      statistics: false,
      webhooks: false
    };
  }

  async connect(_credentials) {
    throw new Error(`${this.displayName} does not support automated connection`);
  }

  async disconnect() {
    return { disconnected: true };
  }

  async fetchProfile(_account, _token) {
    return null;
  }

  async fetchProjects(_account, _token) {
    return [];
  }

  async fetchCertifications(_account, _token) {
    return [];
  }

  async fetchStatistics(_account, _token) {
    return null;
  }

  normalizeData(raw) {
    return raw;
  }

  async sync(_account, _token) {
    return { processed: 0, added: 0, updated: 0, note: 'Manual import or link-only provider' };
  }

  async getHealthStatus(account) {
    if (!account?.username && !account?.profileUrl) {
      return { status: 'unconfigured', message: 'No username or profile URL configured' };
    }
    return { status: account.healthStatus || 'healthy', message: account.lastHealthMessage || 'Configured' };
  }
}
