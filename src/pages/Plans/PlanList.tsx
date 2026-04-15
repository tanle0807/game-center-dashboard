import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Loader2, Trash2, Edit3, Save, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/Button'
import { usePlans, useCreatePlan, useDeletePlan, usePlanFeatures, useUpdatePlanFeature } from '@/hooks/useSubscriptions'
import { Plan, CreatePlanRequest, PlanFeature } from '@/api'
import { Badge } from '@/components/Badge'
import { FEATURE_METADATA } from './PlanConstants'
import { cn } from '@/lib/utils'

function PlanCard({ plan, onDelete }: { plan: Plan; onDelete: (id: string, name: string) => void }) {
  const { data: features, isLoading: featuresLoading } = usePlanFeatures(plan._id)
  const updateMutation = useUpdatePlanFeature(plan._id)
  
  const [localFeatures, setLocalFeatures] = useState<PlanFeature[]>([])
  const [isDirty, setIsDirty] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  useEffect(() => {
    if (features) {
      setLocalFeatures(features)
    }
  }, [features])

  const handleValueChange = (key: string, value: string) => {
    const numValue = parseInt(value, 10)
    if (isNaN(numValue) && value !== '') return

    setLocalFeatures(prev => {
      const existing = prev.find(f => f.featureKey === key)
      if (existing) {
        return prev.map(f => f.featureKey === key ? { ...f, featureValue: numValue || 0 } : f)
      } else {
        return [...prev, { _id: '', featureKey: key as any, featureValue: numValue || 0 }]
      }
    })
    setIsDirty(true)
  }

  const handleSave = async () => {
    try {
      const changedFeatures = localFeatures.filter(local => {
        const original = features?.find(f => f.featureKey === local.featureKey)
        return original && original.featureValue !== local.featureValue
      })

      if (changedFeatures.length === 0) {
        setIsDirty(false)
        return
      }

      await Promise.all(
        changedFeatures.map(f =>
          updateMutation.mutateAsync({
            featureId: f._id,
            featureValue: f.featureValue
          })
        )
      )

      setIsDirty(false)
      setSuccessMessage('Saved!')
      setTimeout(() => setSuccessMessage(null), 3000)
    } catch (err) {
      console.error('Failed to update features:', err)
    }
  }

  return (
    <div 
      className={cn(
        "group relative bg-white rounded-3xl border border-gray-100 shadow-sm transition-all duration-300 overflow-hidden",
        "hover:shadow-2xl hover:shadow-blue-500/5 hover:-translate-y-1 hover:border-blue-100",
        isDirty && "border-blue-200 ring-2 ring-blue-50 shadow-blue-500/10"
      )}
    >
      {/* Success Notification Overly */}
      {successMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-full text-xs font-bold shadow-lg">
            <CheckCircle2 size={14} />
            {successMessage}
          </div>
        </div>
      )}

      {/* Card Header */}
      <div className="p-8 border-b border-gray-50">
        <div className="flex justify-between items-start mb-4">
          <div>
            <Badge variant={plan.isActive ? 'success' : 'default'} className="mb-3 px-2 py-0.5 text-[10px]">
              {plan.isActive ? 'Active Plan' : 'Inactive'}
            </Badge>
            <h3 className="text-2xl font-black text-gray-900 leading-tight">{plan.displayName}</h3>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">{plan.name} Tier</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-black text-blue-600 tabular-nums">
              {plan.price.toLocaleString()}
            </p>
            <p className="text-xs font-bold text-gray-400">{plan.currency}</p>
          </div>
        </div>

        <div className="flex gap-2">
           <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 px-2 text-gray-400 hover:text-red-600 hover:bg-red-50"
            onClick={() => onDelete(plan._id, plan.displayName)}
           >
             <Trash2 size={14} className="mr-1.5" />
             Delete
           </Button>
        </div>
      </div>

      {/* Card Body - Features */}
      <div className="p-8 bg-gray-50/30">
        <div className="flex items-center gap-2 mb-4">
          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Plan Features & Limits</h4>
          <div className="h-px bg-gray-100 flex-1" />
        </div>
        
        {featuresLoading ? (
          <div className="flex justify-center py-6">
            <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 mt-4">
            {Object.entries(FEATURE_METADATA).map(([key, meta]) => {
              const feature = localFeatures.find(f => f.featureKey === key)
              const value = feature ? feature.featureValue : 0
              const Icon = meta.icon
              return (
                <div key={key} className="relative group/field bg-white rounded-xl border border-gray-100 shadow-sm transition-all focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-50">
                  <div className="flex items-center gap-2 p-2">
                    <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg shrink-0">
                      <Icon size={14} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tight truncate leading-none mb-1">{meta.label}</p>
                      <input 
                        type="number"
                        value={value}
                        onChange={(e) => handleValueChange(key, e.target.value)}
                        className="w-full bg-transparent border-none p-0 text-sm font-bold text-gray-900 focus:ring-0 tabular-nums"
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Actions Footer */}
      <div className="p-8 pt-0">
        <Button 
          className={cn(
            "w-full py-6 rounded-2xl font-bold transition-all duration-300",
            isDirty 
              ? "bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/30" 
              : "bg-gray-100 text-gray-400 hover:bg-gray-100 shadow-none cursor-default"
          )}
          onClick={handleSave}
          disabled={!isDirty || updateMutation.isPending}
        >
          {updateMutation.isPending ? (
             <Loader2 size={20} className="animate-spin" />
          ) : (
            <div className="flex items-center gap-2">
              <Save size={18} />
              {isDirty ? 'Apply Feature Changes' : 'Up to Date'}
            </div>
          )}
        </Button>
      </div>
    </div>
  )
}

export default function PlanListPage() {
  const { data: plans, isLoading, error } = usePlans()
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

  return (
    <div className="p-8 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Subscription Plans</h1>
          <p className="text-gray-500 mt-1">Manage pricing tiers and their associated feature limits.</p>
        </div>
        <Button onClick={() => setShowCreateForm(!showCreateForm)}>
          <Plus size={16} className="mr-2" />
          {showCreateForm ? 'Cancel' : 'Create New Plan'}
        </Button>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <div className="mb-10 bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">New Subscription Plan</h3>
            <form onSubmit={handleCreateSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Identifier</label>
                  <select
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-xl text-sm font-medium focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all"
                  >
                    <option value="free">Free</option>
                    <option value="premium">Premium</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Display Name</label>
                  <input
                    type="text"
                    name="displayName"
                    value={formData.displayName}
                    onChange={handleChange}
                    placeholder="e.g. Pro Monthly"
                    className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-xl text-sm font-medium focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Price Amount</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-xl text-sm font-medium focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Currency</label>
                  <input
                    type="text"
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border-transparent rounded-xl text-sm font-medium focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all"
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
                  className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />
                <label htmlFor="isActive" className="text-sm font-semibold text-gray-600 cursor-pointer">Set plan as immediately active</label>
              </div>
              <div className="pt-2">
                <Button type="submit" disabled={createMutation.isPending} className="px-8 shadow-lg shadow-blue-500/20">
                  {createMutation.isPending ? 'Creating...' : 'Establish Plan'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
          <p className="text-gray-500 font-medium">Loading subscription tiers...</p>
        </div>
      ) : error ? (
        <div className="p-12 bg-red-50 rounded-3xl border border-red-100 text-center">
          <p className="text-red-900 font-bold mb-2">Unable to load plans</p>
          <p className="text-red-600 text-sm">Please refresh the page or try again later.</p>
        </div>
      ) : plans?.length === 0 ? (
        <div className="p-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200 text-center">
          <p className="text-gray-500 font-medium">No subscription plans found. Start by creating your first plan.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {plans?.map((plan) => (
            <PlanCard 
              key={plan._id} 
              plan={plan} 
              onDelete={(id, name) => setDeleteConfirm({ id, name })} 
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-md flex items-center justify-center z-50 p-6">
          <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mb-6">
              <Trash2 size={24} />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Delete Plan?</h3>
            <p className="text-gray-500 leading-relaxed mb-8">
              Are you sure you want to delete <strong className="text-gray-900">{deleteConfirm.name}</strong>? 
              This action cannot be undone and may affect existing subscribers.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <Button variant="outline" className="rounded-xl border-gray-200 h-12 font-bold" onClick={() => setDeleteConfirm(null)}>
                Keep Plan
              </Button>
              <Button
                variant="destructive"
                className="rounded-xl h-12 font-bold shadow-lg shadow-red-500/20"
                onClick={handleDeleteSubmit}
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


