import { useQuery } from '@tanstack/react-query';
import { PriceServiceConnection } from "@pythnetwork/price-service-client";

// BTC/USD Pyth network asset ID on Hermes
const DEFAULT_ASSET_ID = "0xe62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc658afedf0f4a415b43";

// Use this for the actual circuit execution witness
export const getSignedPriceUpdate = async (assetId: string = DEFAULT_ASSET_ID) => {
  const connection = new PriceServiceConnection("https://hermes.pyth.network", { timeout: 10000 });
  const priceUpdate = await connection.getLatestVaas([assetId]);
  return priceUpdate[0]; 
};

// Use this just for UI rendering purposes
export const fetchParsedPrice = async (assetId: string = DEFAULT_ASSET_ID) => {
  const connection = new PriceServiceConnection("https://hermes.pyth.network", { timeout: 10000 });
  const priceFeeds = await connection.getLatestPriceFeeds([assetId]);
  
  if (priceFeeds && priceFeeds.length > 0) {
      const price = priceFeeds[0].getPriceUnchecked();
      return parseFloat(price.price) * Math.pow(10, price.expo);
  }
  throw new Error("Unable to fetch price");
};

export const useOraclePrice = (assetId: string = DEFAULT_ASSET_ID) => {
  return useQuery({
    queryKey: ['oraclePrice', assetId],
    queryFn: () => fetchParsedPrice(assetId),
    refetchInterval: 10000,
  });
};
