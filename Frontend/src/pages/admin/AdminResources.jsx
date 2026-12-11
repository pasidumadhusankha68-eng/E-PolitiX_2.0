import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../../utils/api'
import AdminSideBar from '../../components/admin/AdminSidebar'
import ResourceModal from '../../components/admin/ResourceModal'

export default function AdminResources() {
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [editResource, setEditResource] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [classes, setClasses] = useState([])
  const [classFilter, setClassFilter] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const searchTimer = useRef(null)

  const loadClasses = useCallback(async () => {
    try {
      const data = await api('/admin/exams/classes')
      setClasses(Array.isArray(data) ? data : [])
    } catch {
      setClasses([])
    }
  }, [])

  const loadResources = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (classFilter) params.set('class_id', classFilter)
      if (searchQuery.trim()) params.set('search', searchQuery.trim())
      const data = await api(`/admin/resources?${params.toString()}`)
      const items = Array.isArray(data)
        ? data
        : data?.items ?? data?.resources ?? []
      setResources(items)
    } catch (err) {
      setError(err.message || 'Failed to load resources')
    } finally {
      setLoading(false)
    }
  }, [classFilter, searchQuery])

  useEffect(() => {
    loadClasses()
    loadResources()
    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current)
    }
  }, [loadClasses, loadResources])

  const openCreateModal = () => {
    setCreateOpen(true)
    setEditResource(null)
  }

  const openEditModal = (resource) => {
    setEditResource(resource)
    setCreateOpen(true)
  }

  const handleSave = () => {
    setCreateOpen(false)
    setEditResource(null)
    loadResources()
  }

  const openDeleteConfirm = (resource) => {
    setDeleteTarget(resource)
  }

  const closeDeleteConfirm = () => {
    setDeleteTarget(null)
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleteLoading(true)
    try {
      await api(`/admin/resources/${deleteTarget.id}`, { method: 'DELETE' })
      setDeleteTarget(null)
      loadResources()
    } catch (err) {
      setError(err.message || 'Failed to delete resource')
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="w-full bg-white/95 h-screen flex">
        <AdminSideBar />
      <div className="w-full p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 h-24 w-full p-6">
          <div className='flex flex-col'>
            <h1 className='text-2xl font-bold text-slate-900 tracking-tight'>Resources</h1>
            <p className='text text-slate-600 mt-1'>Weekly notes, papers and past papers for paid students</p>
          </div>
          <button
            onClick={openCreateModal}
            className="bg-[#ff6000] text-white hover:bg-[#e65600] px-5 py-2.5 rounded-xl font-medium transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add resources
          </button>
        </div>

        <div className="w-full bg-white rounded-xl border border-slate-200 p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Filter by class
              </label>
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="w-full px-5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 outline-none transition-colors text-sm"
              >
                <option value="">All classes</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.exam_year ? `(${c.exam_year})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-w-[240px]">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Search by title
              </label>
              <input
                type="text"
                placeholder="Search resources…"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  if (searchTimer.current) clearTimeout(searchTimer.current)
                  searchTimer.current = setTimeout(() => {
                    loadResources()
                  }, 300)
                }}
                className="w-full px-5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 outline-none transition-colors text-sm"
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="w-full p-4 rounded-xl border border-red-200 bg-red-50 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-white rounded-lg border border-slate-200 text-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider text-left">
                <th className="pb-3 text-left" style={{ textAlign: 'left' }}>Title</th>
                <th className="pb-3 text-left" style={{ textAlign: 'left' }}>Class</th>
                <th className="pb-3 text-left" style={{ textAlign: 'left' }}>Type</th>
                <th className="pb-3 text-left" style={{ textAlign: 'left' }}>Date</th>
                <th className="pb-3 text-left" style={{ textAlign: 'left' }}>Status</th>
                <th className="pb-3 text-left w-24" style={{ textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    Loading resources…
                  </td>
                </tr>
              ) : resources.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No resources found. Click "Add resources" to create one.
                  </td>
                </tr>
              ) : (
                resources.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-4 text-slate-900 font-medium text-left" style={{ textAlign: 'left' }}>{r.title}</td>
                    <td className="py-4 text-slate-600 text-left" style={{ textAlign: 'left' }}>
                      {classes.find((c) => c.id === r.class_id)?.name ?? r.class_name ?? '-'}
                    </td>
                    <td className="py-4 text-slate-600 capitalize text-left" style={{ textAlign: 'left' }}>{r.category}</td>
                    <td className="py-4 text-slate-600 text-left" style={{ textAlign: 'left' }}>{r.resource_date ?? '-'}</td>
                    <td className="py-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                          r.is_published
                            ? 'bg-green-100 text-green-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {r.is_published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="py-4 text-right flex flex-row">
                      <button
                        onClick={() => openEditModal(r)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-orange-600 bg-orange-50 border border-orange-100 hover:bg-orange-100 hover:text-orange-700 transition-colors"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Edit
                      </button>
                      <button
                        onClick={() => openDeleteConfirm(r)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 border border-red-100 hover:bg-red-100 hover:text-red-700 transition-colors ml-1"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {createOpen && (
          <ResourceModal
            open={createOpen}
            resource={editResource}
            onClose={() => {
              setCreateOpen(false)
              setEditResource(null)
            }}
            onSave={handleSave}
          />
        )}

        {deleteTarget && (
          <div className="fixed inset-0 z-60 flex items-center justify-center">
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={closeDeleteConfirm} />
            <div className="relative w-full max-w-md mx-4 p-4">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900">Delete Resource</h3>
                  <button
                    type="button"
                    onClick={closeDeleteConfirm}
                    className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors flex items-center justify-center"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="px-6 py-4">
                  <p className="text-slate-600 mb-4">
                    Are you sure you want to delete <strong>{deleteTarget.title}</strong>? This action cannot be undone.
                  </p>
                </div>
                <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeDeleteConfirm}
                    disabled={deleteLoading}
                    className="px-5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 disabled:opacity-60 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={confirmDelete}
                    disabled={deleteLoading}
                    className="px-5 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium disabled:opacity-70 hover:bg-red-700 transition-colors"
                  >
                    {deleteLoading ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
