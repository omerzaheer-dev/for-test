// Get Infura API key safely for client-side usage
export function getInfuraKey() {
  const key =
    process.env.NEXT_PUBLIC_INFURA_API_KEY || process.env.INFURA_API_KEY;
  return key || "";
}

const appendKey = (baseUrl, key) =>
  baseUrl.endsWith("/") ? `${baseUrl}${key}` : `${baseUrl}/${key}`;

const hasInfuraProjectKey = (url = "") => /\/v3\/[^/]+$/i.test(url);
const extractHostAndKey = (url = "") => {
  const match = url.match(/^https?:\/\/([^/]+)\/v3\/([^/]+)$/i);
  if (!match) return null;
  return { host: match[1], key: match[2] };
};

export function getNetworkRpcUrl(networkName) {
  const key = getInfuraKey();
  const baseUrls = {
    "Ethereum Sepolia":
      process.env.NEXT_PUBLIC_HTTP_SEPOLIA_PROVIDER ||
      process.env.HTTP_SEPOLIA_PROVIDER ||
      "https://sepolia.infura.io/v3/",
    "Polygon Amoy":
      process.env.NEXT_PUBLIC_HTTP_POLYGON_AMOY_PROVIDER ||
      process.env.HTTP_POLYGON_AMOY_PROVIDER ||
      "https://polygon-amoy.infura.io/v3/",
  };

  const baseUrl = baseUrls[networkName];
  if (!baseUrl) return "";
  if (hasInfuraProjectKey(baseUrl)) return baseUrl;
  if (!key) return "";
  return appendKey(baseUrl, key);
}

export function getNetworkWsUrl(networkName) {
  const rpcUrl = getNetworkRpcUrl(networkName);
  if (!rpcUrl) return "";

  const parsed = extractHostAndKey(rpcUrl);
  if (!parsed) return "";

  return `wss://${parsed.host}/ws/v3/${parsed.key}`;
}
