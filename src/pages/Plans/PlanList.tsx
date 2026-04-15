import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Button } from '@/components/Button'
import { usePlans, useCreatePlan, useDeletePlan } from '@/hooks/useSubscriptions'
import { Plan, CreatePlanRequest } from '@/api'
import { DataTable, Column } from '@/components/DataTable'
import { Badge } from '@/components/Badge'

export default function PlanListPage() {
  const { data: plans, isLoading, error } = usePlans()
  const navigate = useNavigate()
  const createMutation = useCreatePlan()
  const deleteMutation = useDeletePlan()

  const [showCreateForm, setShowCreateForm] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null)

  const [formData, setFormData] = useState<CreatePlanRequest>({
    name: 'free',
    displayName: '',
    price: 0,
    currency: 'VND',
    isActive: true,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : type === 'number' ? parseInt(value, 10) : value,
    }))
  }

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createMutation.mutateAsync(formData)
      setFormData({ name: 'free', displayName: '', price: 0, currency: 'VND', isActive: true })
      setShowCreateForm(false)
    } catch (err) {
      console.error('Failed to create plan:', err)
    }
  }

  const handleDeleteSubmit = async () => {
    if (!deleteConfirm) return
    try {
      await deleteMutation.mutateAsync(deleteConfirm.id)
      setDeleteConfirm(null)
    } catch (err) {
      console.error('Failed to delete plan:', err)
    }
  }

  const columns: Column<any>[] = [
    {
      header: 'Plan Name',
      accessorKey: 'name',
      className: 'font-bold text-gray-900',
    },
    {
      header: 'Display Name',
      accessorKey: 'displayName',
    },
    {
      header: 'Price',
      cell: (plan) => (
        <span className="font-semibold text-gray-900">
           {plan.price.toLocaleString()} {plan.currency}
        </span>
      ),
    },
    {
      header: 'Status',
      cell: (plan) => (
        <Badge variant={plan.isActive ? 'success' : 'default'}>
          {plan.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      header: 'Features',
      cell: (plan) => (
        <Button 
          variant="outline" 
          size="sm" 
          onClick={(e) => {
            e.stopPropagation()
            navigate(`/dashboard/plans/${plan._id}`)
          }}
        >
          View Features
        </Button>
      ),
    },
  ]

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Plans Management</h1>
        <Button onClick={() => setShowCreateForm(!showCreateForm)}>
          <Plus size={16} className="mr-2" />
          {showCreateForm ? 'Cancel' : 'Create Plan'}
        </Button>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <div className="mb-10 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">New Subscription Plan</h3>
            <form onSubmit={handleCreateSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Internal Identifier</label>
                  <select
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="free">Free</option>
                    <option value="premium">Premium</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Display Name</label>
                  <input
                    type="text"
                    name="displayName"
                    value={formData.displayName}
                    onChange={handleChange}
                    placeholder="e.g. Pro Monthly"
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Price Amount</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Currency Code</label>
                  <input
                    type="text"
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isActive"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <label htmlFor="isActive" className="text-sm font-medium text-gray-700 cursor-pointer">Set plan as immediately active</label>
              </div>
              <div className="pt-2">
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Processing...' : 'Save Subscription Plan'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <DataTable
        columns={columns}
        data={plans || []}
        isLoading={isLoading}
        error={error ? 'Failed to load plans' : null}
        emptyMessage="No subscription plans found"
        onRowClick={(plan) => navigate(`/dashboard/plans/${plan._id}`)}
      />

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full mx-4 border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Plan?</h3>
            <p className="text-gray-500 mb-8">
              Are you sure you want to delete <strong>{deleteConfirm.name}</strong>? Clients will no longer be able to subscribe to it.
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" className="border-gray-200" onClick={() => setDeleteConfirm(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteSubmit}
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete Plan'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
