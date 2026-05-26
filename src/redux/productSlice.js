import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit'
import { fetchProducts, fetchProductById, fetchCategories, createProduct, updateProduct, deleteProduct } from '../services/productService'

export const getProducts = createAsyncThunk('products/getAll', async (params, { rejectWithValue }) => {
  try { return await fetchProducts(params) } catch (e) { return rejectWithValue(e.message) }
})

export const getProductById = createAsyncThunk('products/getById', async (id, { rejectWithValue, getState }) => {
  // Return from Redux list first (covers locally-added products with Date.now() ids)
  const existing = getState().products.list.find(p => String(p.id) === String(id))
  if (existing) return existing
  try { return await fetchProductById(id) } catch (e) { return rejectWithValue(e.message) }
})

export const getCategories = createAsyncThunk('products/getCategories', async (_, { rejectWithValue }) => {
  try { return await fetchCategories() } catch (e) { return rejectWithValue(e.message) }
})

export const addProduct = createAsyncThunk('products/add', async (data, { rejectWithValue }) => {
  try { return await createProduct(data) } catch (e) { return rejectWithValue(e.message) }
})

export const editProduct = createAsyncThunk('products/edit', async ({ id, data }, { rejectWithValue }) => {
  try { return await updateProduct(id, data) } catch (e) { return rejectWithValue(e.message) }
})

export const removeProduct = createAsyncThunk('products/remove', async (id, { rejectWithValue }) => {
  try { await deleteProduct(id); return id } catch (e) { return rejectWithValue(e.message) }
})

const productSlice = createSlice({
  name: 'products',
  initialState: {
    list: [],
    selected: null,
    categories: [],
    loading: false,
    detailLoading: false,
    error: null,
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    selectedCategory: 'all',
    searchQuery: '',
    sortBy: 'default',
  },
  reducers: {
    setSelectedCategory(state, action) { state.selectedCategory = action.payload },
    setSearchQuery(state, action) { state.searchQuery = action.payload },
    setSortBy(state, action) { state.sortBy = action.payload },
    clearSelected(state) { state.selected = null },
  },
  extraReducers: builder => {
    builder
      .addCase(getProducts.pending, state => { state.loading = true; state.status = 'loading'; state.error = null })
      .addCase(getProducts.fulfilled, (state, action) => { state.loading = false; state.status = 'succeeded'; state.list = action.payload })
      .addCase(getProducts.rejected, (state, action) => { state.loading = false; state.status = 'failed'; state.error = action.payload })

      .addCase(getProductById.pending, state => { state.detailLoading = true; state.error = null })
      .addCase(getProductById.fulfilled, (state, action) => { state.detailLoading = false; state.selected = action.payload })
      .addCase(getProductById.rejected, (state, action) => { state.detailLoading = false; state.error = action.payload })

      .addCase(getCategories.fulfilled, (state, action) => { state.categories = action.payload })

      .addCase(addProduct.fulfilled, (state, action) => { state.list.unshift(action.payload) })
      .addCase(editProduct.fulfilled, (state, action) => {
        const idx = state.list.findIndex(p => p.id === action.payload.id)
        if (idx !== -1) state.list[idx] = action.payload
        if (state.selected?.id === action.payload.id) state.selected = action.payload
      })
      .addCase(removeProduct.fulfilled, (state, action) => {
        state.list = state.list.filter(p => p.id !== action.payload)
      })
  },
})

export const { setSelectedCategory, setSearchQuery, setSortBy, clearSelected } = productSlice.actions

export const selectProducts = state => state.products.list
export const selectSelectedProduct = state => state.products.selected
export const selectCategories = state => state.products.categories
export const selectProductFilters = createSelector(
  state => state.products.selectedCategory,
  state => state.products.searchQuery,
  state => state.products.sortBy,
  (category, search, sort) => ({ category, search, sort })
)
export const selectProductLoading = state => state.products.loading
export const selectDetailLoading = state => state.products.detailLoading
export const selectProductsStatus = state => state.products.status

export default productSlice.reducer
