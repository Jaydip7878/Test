import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  fetchProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  clearMessages,
} from '../store/productsSlice'
import { logout } from '../store/authSlice'
import './Products.css'

const emptyForm = {
  title: '',
  price: '',
  stock: '',
  brand: '',
  category: '',
  description: '',
  thumbnail: '',
}

function Products() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const { products, loading, error, successMsg } = useSelector((state) => state.products)
  const { user } = useSelector((state) => state.auth)

  const [showModal, setShowModal] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editId, setEditId] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [imagePreview, setImagePreview] = useState('')
  const [formError, setFormError] = useState('')
  const [searchText, setSearchText] = useState('')
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  useEffect(() => {
    dispatch(fetchProducts())
  }, [dispatch])

  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => dispatch(clearMessages()), 3000)
      return () => clearTimeout(timer)
    }
  }, [successMsg, dispatch])

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  const handleOpenAdd = () => {
    setFormData(emptyForm)
    setImagePreview('')
    setFormError('')
    setIsEditing(false)
    setEditId(null)
    setShowModal(true)
  }

  const handleOpenEdit = (product) => {
    setFormData({
      title: product.title || '',
      price: product.price || '',
      stock: product.stock || '',
      brand: product.brand || '',
      category: product.category || '',
      description: product.description || '',
      thumbnail: product.thumbnail || '',
    })
    setImagePreview(product.thumbnail || '')
    setFormError('')
    setIsEditing(true)
    setEditId(product.id)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setImagePreview('')
    setFormError('')
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const maxSizeMB = 5
    const maxSizeBytes = maxSizeMB * 1024 * 1024

    if (file.size > maxSizeBytes) {
      setFormError(`Image size must be less than ${maxSizeMB}MB. Selected file is ${(file.size / 1024 / 1024).toFixed(2)}MB.`)
      e.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onloadend = () => {
      setImagePreview(reader.result)
      setFormData({ ...formData, thumbnail: reader.result })
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!formData.title || !formData.price || !formData.stock || !formData.category) {
      setFormError('Title, Price, Stock and Category are required!')
      return
    }

    if (isNaN(formData.price) || isNaN(formData.stock)) {
      setFormError('Price and Stock must be numbers')
      return
    }

    const payload = {
      ...formData,
      price: Number(formData.price),
      stock: Number(formData.stock),
    }

    if (isEditing) {
      dispatch(updateProduct({ id: editId, ...payload }))
    } else {
      dispatch(addProduct(payload))
    }

    setShowModal(false)
  }

  const handleDeleteClick = (id) => {
    setDeleteConfirmId(id)
  }

  const handleDeleteConfirm = () => {
    dispatch(deleteProduct(deleteConfirmId))
    setDeleteConfirmId(null)
  }

  const filteredProducts = products.filter((p) =>
    p.title.toLowerCase().includes(searchText.toLowerCase()) ||
    (p.brand && p.brand.toLowerCase().includes(searchText.toLowerCase())) ||
    p.category.toLowerCase().includes(searchText.toLowerCase())
  )

  return (
    <div className="products-page">
      {/* Navbar */}
      <div className="navbar">
        <h3>My App</h3>
        <div className="navbar-right">
          <span>Hi, {user?.firstName}</span>
          <button onClick={() => navigate('/home')} className="btn-nav">Home</button>
          <button onClick={handleLogout} className="btn-logout">Logout</button>
        </div>
      </div>

      <div className="products-container">
        {/* Page Header */}
        <div className="page-header">
          <div>
            <h2>Products</h2>
            <p>
              Total Records: <strong>{products.length}</strong>
              {searchText && ` | Showing: ${filteredProducts.length}`}
            </p>
          </div>
          <button onClick={handleOpenAdd} className="btn-add">
            + Add Product
          </button>
        </div>

        {successMsg && <div className="success-bar">{successMsg}</div>}
        {error && <div className="error-bar">{error}</div>}

        {/* Search */}
        <div className="search-row">
          <input
            type="text"
            placeholder="Search by title, brand or category..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="search-input"
          />
        </div>

        {loading && <p className="loading-text">Loading products...</p>}

        {!loading && (
          <div className="table-wrapper">
            <table className="products-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Brand</th>
                  <th>Price ($)</th>
                  <th>Stock</th>
                  <th>Rating</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="no-data">No products found.</td>
                  </tr>
                ) : (
                  filteredProducts.map((product, index) => (
                    <tr key={product.id}>
                      <td>{index + 1}</td>
                      <td>
                        <div className="product-title-cell">
                          <img
                            src={product.thumbnail}
                            alt={product.title}
                            className="product-thumb"
                            onError={(e) => (e.target.style.display = 'none')}
                          />
                          <span>{product.title}</span>
                        </div>
                      </td>
                      <td><span className="category-badge">{product.category}</span></td>
                      <td>{product.brand || '-'}</td>
                      <td>${product.price}</td>
                      <td>
                        <span className={product.stock < 10 ? 'stock-low' : 'stock-ok'}>
                          {product.stock}
                        </span>
                      </td>
                      <td>⭐ {product.rating}</td>
                      <td>
                        <button onClick={() => handleOpenEdit(product)} className="btn-edit">Edit</button>
                        <button onClick={() => handleDeleteClick(product.id)} className="btn-delete">Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{isEditing ? 'Edit Product' : 'Add New Product'}</h3>

            {formError && <p className="form-error">{formError}</p>}

            <form onSubmit={handleSubmit}>
              <div className="modal-form-group">
                <label>Title *</label>
                <input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Product title"
                />
              </div>

              <div className="modal-form-group">
                <label>Product Image</label>
                <div className="image-upload-box">
                  {imagePreview ? (
                    <div className="image-preview-wrapper">
                      <img src={imagePreview} alt="preview" className="image-preview" />
                      <button
                        type="button"
                        className="btn-remove-image"
                        onClick={() => {
                          setImagePreview('')
                          setFormData({ ...formData, thumbnail: '' })
                        }}
                      >
                        ✕ Remove
                      </button>
                    </div>
                  ) : (
                    <label className="image-upload-label" htmlFor="image-input">
                      <span className="upload-icon">📁</span>
                      <span>Click to upload image</span>
                      <span className="upload-hint">PNG, JPG, JPEG — Max 2MB</span>
                    </label>
                  )}
                  <input
                    id="image-input"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="image-file-input"
                  />
                </div>
              </div>

              <div className="modal-row">
                <div className="modal-form-group">
                  <label>Price ($) *</label>
                  <input
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="e.g. 99.99"
                  />
                </div>
                <div className="modal-form-group">
                  <label>Stock *</label>
                  <input
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    placeholder="e.g. 50"
                  />
                </div>
              </div>

              <div className="modal-row">
                <div className="modal-form-group">
                  <label>Brand</label>
                  <input
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    placeholder="Brand name"
                  />
                </div>
                <div className="modal-form-group">
                  <label>Category *</label>
                  <input
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    placeholder="e.g. electronics"
                  />
                </div>
              </div>

              <div className="modal-form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Product description"
                  rows={3}
                />
              </div>

              <div className="modal-actions">
                <button type="button" onClick={handleCloseModal} className="btn-cancel">Cancel</button>
                <button type="submit" className="btn-save" disabled={loading}>
                  {loading ? 'Saving...' : isEditing ? 'Update' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmId && (
        <div className="modal-overlay">
          <div className="confirm-modal">
            <h3>Delete Product?</h3>
            <p>Are you sure you want to delete this product? This action cannot be undone.</p>
            <div className="confirm-modal-actions">
              <button onClick={() => setDeleteConfirmId(null)} className="btn-cancel">Cancel</button>
              <button onClick={handleDeleteConfirm} className="btn-confirm-delete">Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Products
