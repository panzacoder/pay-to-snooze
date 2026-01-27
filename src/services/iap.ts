import * as IAP from 'expo-iap';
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
      this.products = await IAP.getProducts(PRODUCT_IDS);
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
      const purchase = await IAP.requestPurchase(productId);
      if (purchase) {
        await this.finishTransaction(purchase);
        return true;
      }
      return false;
    } catch (error: any) {
      if (error.code === 'E_USER_CANCELLED') {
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
