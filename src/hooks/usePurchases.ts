import { useState, useEffect, useCallback } from 'react';
import * as IAP from 'expo-iap';
import { iapService } from '../services/iap';
import { IAPProductId } from '../types';

export function usePurchases() {
  const [isReady, setIsReady] = useState(false);
  const [products, setProducts] = useState<IAP.Product[]>([]);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        await iapService.initialize();
        const prods = await iapService.getProducts();
        setProducts(prods);
        setIsReady(true);
      } catch (e: any) {
        setError(e.message);
      }
    };

    init();
  }, []);

  const purchase = useCallback(async (productId: IAPProductId): Promise<boolean> => {
    if (!isReady || isPurchasing) return false;

    setIsPurchasing(true);
    setError(null);

    try {
      const success = await iapService.purchase(productId);
      return success;
    } catch (e: any) {
      setError(e.message);
      return false;
    } finally {
      setIsPurchasing(false);
    }
  }, [isReady, isPurchasing]);

  const getProductPrice = useCallback((productId: IAPProductId): string | null => {
    const product = products.find((p) => p.productId === productId);
    return product?.localizedPrice ?? null;
  }, [products]);

  return {
    isReady,
    isPurchasing,
    error,
    purchase,
    getProductPrice,
  };
}
