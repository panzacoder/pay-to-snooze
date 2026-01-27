import * as IAP from 'expo-iap';
import { ErrorCode } from 'expo-iap';
import { IAP_PRODUCTS, IAPProductId } from '../types';

const PRODUCT_IDS = Object.values(IAP_PRODUCTS);

export interface IAPService {
  initialize: () => Promise<void>;
  getProducts: () => Promise<IAP.Product[]>;
  purchase: (productId: IAPProductId) => Promise<boolean>;
  finishTransaction: (purchase: IAP.Purchase) => Promise<void>;
}

class IAPServiceImpl implements IAPService {
  private initialized = false;
  private products: IAP.Product[] = [];

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      await IAP.initConnection();
      const result = await IAP.fetchProducts({ skus: PRODUCT_IDS, type: 'in-app' });
      // Filter to only in-app products (not subscriptions)
      this.products = (result ?? []).filter((p): p is IAP.Product => p.type === 'in-app');
      this.initialized = true;
    } catch (error) {
      console.error('IAP initialization failed:', error);
      throw error;
    }
  }

  async getProducts(): Promise<IAP.Product[]> {
    if (!this.initialized) {
      await this.initialize();
    }
    return this.products;
  }

  async purchase(productId: IAPProductId): Promise<boolean> {
    try {
      const purchase = await IAP.requestPurchase({
        request: {
          apple: { sku: productId },
        },
        type: 'in-app',
      });
      if (purchase) {
        // Handle array or single purchase
        const singlePurchase = Array.isArray(purchase) ? purchase[0] : purchase;
        if (singlePurchase) {
          await this.finishTransaction(singlePurchase);
          return true;
        }
      }
      return false;
    } catch (error: unknown) {
      const iapError = error as { code?: string };
      if (iapError.code === ErrorCode.UserCancelled) {
        return false;
      }
      throw error;
    }
  }

  async finishTransaction(purchase: IAP.Purchase): Promise<void> {
    await IAP.finishTransaction({
      purchase,
      isConsumable: true,
    });
  }
}

export const iapService = new IAPServiceImpl();
