import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

// fetch all products
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (_, thunkAPI) => {
    try {
      const response = await fetch('https://dummyjson.com/products?limit=100')
      const data = await response.json()
      if (!response.ok) {
        return thunkAPI.rejectWithValue('Failed to fetch products')
      }
      return data.products
    } catch (error) {
      return thunkAPI.rejectWithValue('Network error. Please try again.')
    }
  }
)

// add new product
export const addProduct = createAsyncThunk(
  'products/addProduct',
  async (productData, thunkAPI) => {
    try {
      const response = await fetch('https://dummyjson.com/products/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      })
      const data = await response.json()
      if (!response.ok) {
        return thunkAPI.rejectWithValue('Failed to add product')
      }
      return data
    } catch (error) {
      return thunkAPI.rejectWithValue('Network error. Please try again.')
    }
  }
)

// update product
export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, ...productData }, thunkAPI) => {
    try {
      const response = await fetch(`https://dummyjson.com/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      })
      const data = await response.json()
      if (!response.ok) {
        return thunkAPI.rejectWithValue('Failed to update product')
      }
      return data
    } catch (error) {
      return thunkAPI.rejectWithValue('Network error. Please try again.')
    }
  }
)

// delete product
export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (id, thunkAPI) => {
    try {
      const response = await fetch(`https://dummyjson.com/products/${id}`, {
        method: 'DELETE',
      })
      const data = await response.json()
      if (!response.ok) {
        return thunkAPI.rejectWithValue('Failed to delete product')
      }
      return id
    } catch (error) {
      return thunkAPI.rejectWithValue('Network error. Please try again.')
    }
  }
)

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    products: [],
    loading: false,
    error: null,
    successMsg: null,
  },
  reducers: {
    clearMessages: (state) => {
      state.error = null
      state.successMsg = null
    },
  },
  extraReducers: (builder) => {
    builder
      // fetch
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false
        state.products = action.payload
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // add
      .addCase(addProduct.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(addProduct.fulfilled, (state, action) => {
        state.loading = false
        // dummyjson returns new product with id=194 (fake), push it anyway
        state.products.push(action.payload)
        state.successMsg = 'Product added successfully!'
      })
      .addCase(addProduct.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // update
      .addCase(updateProduct.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false
        const index = state.products.findIndex((p) => p.id === action.payload.id)
        if (index !== -1) {
          state.products[index] = action.payload
        }
        state.successMsg = 'Product updated successfully!'
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // delete
      .addCase(deleteProduct.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.loading = false
        state.products = state.products.filter((p) => p.id !== action.payload)
        state.successMsg = 'Product deleted successfully!'
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { clearMessages } = productsSlice.actions
export default productsSlice.reducer
