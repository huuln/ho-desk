import apiClient from './client';

// Types
export interface MenuCategory {
  id: number;
  ebotServiceId: number;
  categoryName: string;
  categoryNameEn: string | null;
  categoryNameVi: string | null;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  items: MenuItem[];
  createdAt: string | null;
  updatedAt: string | null;
}

export interface MenuItem {
  id: number;
  categoryId: number;
  itemName: string;
  itemNameEn: string | null;
  itemNameVi: string | null;
  description: string | null;
  price: number;
  currency: string;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CreateMenuCategoryData {
  categoryName: string;
  categoryNameEn?: string;
  categoryNameVi?: string;
  description?: string;
  imageUrl?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface UpdateMenuCategoryData {
  categoryName?: string;
  categoryNameEn?: string;
  categoryNameVi?: string;
  description?: string;
  imageUrl?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface CreateMenuItemData {
  itemName: string;
  itemNameEn?: string;
  itemNameVi?: string;
  description?: string;
  price?: number;
  currency?: string;
  imageUrl?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface UpdateMenuItemData {
  itemName?: string;
  itemNameEn?: string;
  itemNameVi?: string;
  description?: string;
  price?: number;
  currency?: string;
  imageUrl?: string;
  sortOrder?: number;
  isActive?: boolean;
}

// eBot API Response format
interface EbotApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    requestId: string;
    timestamp: string;
    duration?: number;
    version?: string;
  };
}

export const serviceMenuApi = {
  // ============================================
  // MENU CATEGORIES
  // ============================================

  async listCategories(serviceId: number): Promise<{ data: MenuCategory[] }> {
    const response = await apiClient.get<EbotApiResponse<MenuCategory[]>>(
      `/services/${serviceId}/menu-categories`
    );
    return { data: response.data.data || [] };
  },

  async getCategory(serviceId: number, categoryId: number): Promise<{ data: MenuCategory }> {
    const response = await apiClient.get<EbotApiResponse<MenuCategory>>(
      `/services/${serviceId}/menu-categories/${categoryId}`
    );
    return { data: response.data.data };
  },

  async createCategory(serviceId: number, data: CreateMenuCategoryData): Promise<{ data: MenuCategory }> {
    const response = await apiClient.post<EbotApiResponse<MenuCategory>>(
      `/services/${serviceId}/menu-categories`,
      { data }
    );
    return { data: response.data.data };
  },

  async updateCategory(serviceId: number, categoryId: number, data: UpdateMenuCategoryData): Promise<{ data: MenuCategory }> {
    const response = await apiClient.put<EbotApiResponse<MenuCategory>>(
      `/services/${serviceId}/menu-categories/${categoryId}`,
      { data }
    );
    return { data: response.data.data };
  },

  async deleteCategory(serviceId: number, categoryId: number): Promise<void> {
    await apiClient.delete(`/services/${serviceId}/menu-categories/${categoryId}`);
  },

  // ============================================
  // MENU ITEMS
  // ============================================

  async listItems(categoryId: number): Promise<{ data: MenuItem[] }> {
    const response = await apiClient.get<EbotApiResponse<MenuItem[]>>(
      `/menu-categories/${categoryId}/items`
    );
    return { data: response.data.data || [] };
  },

  async createItem(categoryId: number, data: CreateMenuItemData): Promise<{ data: MenuItem }> {
    const response = await apiClient.post<EbotApiResponse<MenuItem>>(
      `/menu-categories/${categoryId}/items`,
      { data }
    );
    return { data: response.data.data };
  },

  async updateItem(categoryId: number, itemId: number, data: UpdateMenuItemData): Promise<{ data: MenuItem }> {
    const response = await apiClient.put<EbotApiResponse<MenuItem>>(
      `/menu-categories/${categoryId}/items/${itemId}`,
      { data }
    );
    return { data: response.data.data };
  },

  async deleteItem(categoryId: number, itemId: number): Promise<void> {
    await apiClient.delete(`/menu-categories/${categoryId}/items/${itemId}`);
  },
};

export default serviceMenuApi;
