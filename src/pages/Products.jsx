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

const emptyForm = {
  title: '',
  price: '',
  stock: '',
  brand: '',
  category: '',
  description: '',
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
  const [formError, setFormError] = useState('')
  const [searchText, setSearchText] = useState('')
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  useEffect(() => {
    dispatch(fetchProducts())
  }, [dispatch])

  // auto hide success message after 3 sec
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
    })
    setFormError('')
    setIsEditing(true)
    setEditId(product.id)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setFormError('')
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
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

  // filter products by search
  const filteredProducts = products.filter((p) =>
    p.title.toLowerCase().includes(searchText.toLowerCase()) ||
    (p.brand && p.brand.toLowerCase().includes(searchText.toLowerCase())) ||
    p.category.toLowerCase().includes(searchText.toLowerCase())
  )

  return (
    <div style={styles.page}>
      {/* Navbar */}
      <div style={styles.navbar}>
        <h3 style={{ margin: 0, color: '#fff' }}>My App</h3>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span style={{ color: '#c7d2fe', fontSize: '14px' }}>Hi, {user?.firstName}</span>
          <button onClick={() => navigate('/home')} style={styles.navBtn}>Home</button>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </div>

      <div style={styles.container}>
        {/* Page Header */}
        <div style={styles.pageHeader}>
          <div>
            <h2 style={styles.pageTitle}>Products</h2>
            <p style={styles.pageSubtitle}>
              Total Records: <strong>{products.length}</strong>
              {searchText && ` | Showing: ${filteredProducts.length}`}
            </p>
          </div>
          <button onClick={handleOpenAdd} style={styles.addBtn}>
            + Add Product
          </button>
        </div>

        {/* Success / Error messages */}
        {successMsg && (
          <div style={styles.successBar}>{successMsg}</div>
        )}
        {error && (
          <div style={styles.errorBar}>{error}</div>
        )}

        {/* Search */}
        <div style={styles.searchRow}>
          <input
            type="text"
            placeholder="Search by title, brand or category..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        {/* Table */}
        {loading && <p style={styles.loadingText}>Loading products...</p>}

        {!loading && (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.theadRow}>
                  <th style={styles.th}>#</th>
                  <th style={styles.th}>Title</th>
                  <th style={styles.th}>Category</th>
                  <th style={styles.th}>Brand</th>
                  <th style={styles.th}>Price ($)</th>
                  <th style={styles.th}>Stock</th>
                  <th style={styles.th}>Rating</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={styles.noData}>No products found.</td>
                  </tr>
                ) : (
                  filteredProducts.map((product, index) => (
                    <tr key={product.id} style={index % 2 === 0 ? styles.trEven : styles.trOdd}>
                      <td style={styles.td}>{index + 1}</td>
                      <td style={styles.td}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img
                            src={product.thumbnail}
                            alt={product.title}
                            style={styles.thumbnail}
                            onError={(e) => (e.target.style.display = 'none')}
                          />
                          <span style={{ fontWeight: '500' }}>{product.title}</span>
                        </div>
                      </td>
                      <td style={styles.td}>
                        <span style={styles.categoryBadge}>{product.category}</span>
                      </td>
                      <td style={styles.td}>{product.brand || '-'}</td>
                      <td style={styles.td}>${product.price}</td>
                      <td style={styles.td}>
                        <span style={{ color: product.stock < 10 ? '#dc2626' : '#16a34a' }}>
                          {product.stock}
                        </span>
                      </td>
                      <td style={styles.td}>⭐ {product.rating}</td>
                      <td style={styles.td}>
                        <button
                          onClick={() => handleOpenEdit(product)}
                          style={styles.editBtn}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteClick(product.id)}
                          style={styles.deleteBtn}
                        >
                          Delete
                        </button>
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
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>
              {isEditing ? 'Edit Product' : 'Add New Product'}
            </h3>

            {formError && <p style={styles.formError}>{formError}</p>}

            <form onSubmit={handleSubmit}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Title *</label>
                <input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Product title"
                  style={styles.input}
                />
              </div>

              <div style={styles.row}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Price ($) *</label>
                  <input
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="e.g. 99.99"
                    style={styles.input}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Stock *</label>
                  <input
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    placeholder="e.g. 50"
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.row}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Brand</label>
                  <input
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    placeholder="Brand name"
                    style={styles.input}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Category *</label>
                  <input
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    placeholder="e.g. electronics"
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Product description"
                  rows={3}
                  style={{ ...styles.input, resize: 'vertical' }}
                />
              </div>

              <div style={styles.modalActions}>
                <button type="button" onClick={handleCloseModal} style={styles.cancelBtn}>
                  Cancel
                </button>
                <button type="submit" style={styles.saveBtn} disabled={loading}>
                  {loading ? 'Saving...' : isEditing ? 'Update' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmId && (
        <div style={styles.overlay}>
          <div style={{ ...styles.modal, maxWidth: '360px', textAlign: 'center' }}>
            <h3 style={{ color: '#333', marginBottom: '12px' }}>Delete Product?</h3>
            <p style={{ color: '#6b7280', marginBottom: '24px' }}>
              Are you sure you want to delete this product? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button onClick={() => setDeleteConfirmId(null)} style={styles.cancelBtn}>
                Cancel
              </button>
              <button onClick={handleDeleteConfirm} style={{ ...styles.deleteBtn, padding: '10px 24px' }}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#f0f2f5',
  },
  navbar: {
    backgroundColor: '#4f46e5',
    padding: '16px 32px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navBtn: {
    backgroundColor: 'transparent',
    color: '#fff',
    border: '1px solid rgba(255,255,255,0.4)',
    padding: '7px 14px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  logoutBtn: {
    backgroundColor: '#fff',
    color: '#4f46e5',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  container: {
    padding: '24px 32px',
  },
  pageHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '20px',
  },
  pageTitle: {
    margin: '0 0 4px',
    color: '#111',
    fontSize: '24px',
  },
  pageSubtitle: {
    margin: 0,
    color: '#6b7280',
    fontSize: '14px',
  },
  addBtn: {
    backgroundColor: '#4f46e5',
    color: '#fff',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
  },
  successBar: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
    padding: '12px 16px',
    borderRadius: '6px',
    marginBottom: '16px',
    fontSize: '14px',
  },
  errorBar: {
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    padding: '12px 16px',
    borderRadius: '6px',
    marginBottom: '16px',
    fontSize: '14px',
  },
  searchRow: {
    marginBottom: '16px',
  },
  searchInput: {
    padding: '10px 14px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '14px',
    width: '300px',
    outline: 'none',
  },
  loadingText: {
    textAlign: 'center',
    color: '#6b7280',
    padding: '40px 0',
  },
  tableWrapper: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    boxShadow: '0 1px 6px rgba(0,0,0,0.08)',
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  theadRow: {
    backgroundColor: '#f9fafb',
    borderBottom: '2px solid #e5e7eb',
  },
  th: {
    padding: '12px 16px',
    textAlign: 'left',
    fontSize: '12px',
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  td: {
    padding: '12px 16px',
    fontSize: '14px',
    color: '#374151',
    borderBottom: '1px solid #f3f4f6',
  },
  trEven: {
    backgroundColor: '#fff',
  },
  trOdd: {
    backgroundColor: '#fafafa',
  },
  noData: {
    textAlign: 'center',
    padding: '40px',
    color: '#9ca3af',
  },
  thumbnail: {
    width: '40px',
    height: '40px',
    borderRadius: '6px',
    objectFit: 'cover',
  },
  categoryBadge: {
    backgroundColor: '#ede9fe',
    color: '#6d28d9',
    padding: '3px 8px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '500',
  },
  editBtn: {
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    border: 'none',
    padding: '5px 12px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '12px',
    marginRight: '6px',
    fontWeight: '500',
  },
  deleteBtn: {
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    border: 'none',
    padding: '5px 12px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: '500',
  },
  // Modal
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: '#fff',
    padding: '32px',
    borderRadius: '10px',
    width: '100%',
    maxWidth: '520px',
    maxHeight: '90vh',
    overflowY: 'auto',
  },
  modalTitle: {
    margin: '0 0 20px',
    color: '#111',
    fontSize: '18px',
  },
  formError: {
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    padding: '10px',
    borderRadius: '5px',
    marginBottom: '16px',
    fontSize: '14px',
  },
  formGroup: {
    marginBottom: '14px',
    flex: 1,
  },
  row: {
    display: 'flex',
    gap: '12px',
  },
  label: {
    display: 'block',
    marginBottom: '5px',
    fontSize: '13px',
    fontWeight: '500',
    color: '#374151',
  },
  input: {
    width: '100%',
    padding: '9px 12px',
    border: '1px solid #d1d5db',
    borderRadius: '5px',
    fontSize: '14px',
    boxSizing: 'border-box',
    outline: 'none',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    marginTop: '8px',
  },
  cancelBtn: {
    backgroundColor: '#f3f4f6',
    color: '#374151',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  saveBtn: {
    backgroundColor: '#4f46e5',
    color: '#fff',
    border: 'none',
    padding: '10px 24px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
  },
}

export default Products
