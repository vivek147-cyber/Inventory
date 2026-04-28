// src/stores/useAppStore.ts
import { create } from 'zustand'
import { Product } from '@/types/inventory'

interface AppState {
  isAddProductModalOpen: boolean
  isAddDeliveryModalOpen: boolean
  isRecordSaleModalOpen: boolean
  isAdjustStockModalOpen: boolean
  isAddCategoryModalOpen: boolean
  isEditProductModalOpen: boolean
  selectedProductId: string | null
  
  openAddProductModal: () => void
  closeAddProductModal: () => void
  
  openAddDeliveryModal: (productId?: string) => void
  closeAddDeliveryModal: () => void
  
  openRecordSaleModal: (productId?: string) => void
  closeRecordSaleModal: () => void
  
  openAdjustStockModal: (productId: string) => void
  closeAdjustStockModal: () => void
  
  openAddCategoryModal: () => void
  closeAddCategoryModal: () => void
  
  openEditProductModal: (productId: string) => void
  closeEditProductModal: () => void

  // Instant Engine State
  products: Product[]
  setProducts: (products: Product[]) => void
  updateProductStock: (productId: string, newStock: number) => void
  updateProductDetails: (productId: string, updates: Partial<Product>) => void
  
  // Filter State
  searchQuery: string
  setSearchQuery: (query: string) => void
  statusFilter: string // 'all', 'low', 'out'
  setStatusFilter: (status: string) => void
  categoryFilter: string | null
  setCategoryFilter: (id: string | null) => void
}

export const useAppStore = create<AppState>((set) => ({
  isAddProductModalOpen: false,
  isAddDeliveryModalOpen: false,
  isRecordSaleModalOpen: false,
  isAdjustStockModalOpen: false,
  isAddCategoryModalOpen: false,
  isEditProductModalOpen: false,
  selectedProductId: null,

  // Filters
  searchQuery: '',
  statusFilter: 'all',
  categoryFilter: null,

  // Products
  products: [],

  setSearchQuery: (query) => set({ searchQuery: query }),
  setStatusFilter: (status) => set({ statusFilter: status }),
  setCategoryFilter: (id) => set({ categoryFilter: id }),
  setProducts: (products) => set({ products }),
  updateProductStock: (productId, newStock) => set((state) => ({
    products: state.products.map(p => 
      p.id === productId ? { ...p, currentStock: newStock } : p
    )
  })),
  updateProductDetails: (productId, updates) => set((state) => ({
    products: state.products.map(p => 
      p.id === productId ? { ...p, ...updates } : p
    )
  })),

  openAddProductModal: () => set({ isAddProductModalOpen: true }),
  closeAddProductModal: () => set({ isAddProductModalOpen: false }),

  openAddDeliveryModal: (productId?: string) => set({ isAddDeliveryModalOpen: true, selectedProductId: productId || null }),
  closeAddDeliveryModal: () => set({ isAddDeliveryModalOpen: false, selectedProductId: null }),

  openRecordSaleModal: (productId?: string) => set({ isRecordSaleModalOpen: true, selectedProductId: productId || null }),
  closeRecordSaleModal: () => set({ isRecordSaleModalOpen: false, selectedProductId: null }),

  openAdjustStockModal: (productId) => set({ isAdjustStockModalOpen: true, selectedProductId: productId }),
  closeAdjustStockModal: () => set({ isAdjustStockModalOpen: false, selectedProductId: null }),

  openAddCategoryModal: () => set({ isAddCategoryModalOpen: true }),
  closeAddCategoryModal: () => set({ isAddCategoryModalOpen: false }),

  openEditProductModal: (productId) => set({ isEditProductModalOpen: true, selectedProductId: productId }),
  closeEditProductModal: () => set({ isEditProductModalOpen: false, selectedProductId: null }),
}))
