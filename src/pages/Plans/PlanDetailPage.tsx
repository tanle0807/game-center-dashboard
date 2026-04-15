import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  ChevronLeft, 
  Save, 
  Layers, 
  Library, 
  MessageSquare, 
  Volume2,
  AlertCircle,
  Loader2,
  CheckCircle2
} from 'lucide-react'
import { Button } from '@/components/Button'
import { Badge } from '@/components/Badge'
import { usePlans, usePlanFeatures, useUpdatePlanFeature } from '@/hooks/useSubscriptions'
import { PlanFeature } from '@/api'
import { cn } from '@/lib/utils'

const FEATURE_METADATA: Record<string, { label: string; icon: any; description: string }> = {
  maxCardsPerDay: {
    label: 'Max Cards Per Day',
    icon: Layers,
    description: 'Number of new cards a user can study per day.'
  },
  maxCardsLifetime: {
    label: 'Max Cards Lifetime',
    icon: Library,
    description: 'Total number of cards a user can have in their library.'
  },
  maxUserSentencesPerCard: {
    label: 'Max Sentences Per Card',
    icon: MessageSquare,
    description: 'Limit on custom sentences per flashcard.'
  },
  maxAudioPerMonth: {
    label: 'Max Audio Per Month',
    icon: Volume2,
    description: 'Number of AI audio generations allowed per month.'
  }
}

export default function PlanDetailPage() {
  const { planId } = useParams<{ planId: string }>()
  const navigate = useNavigate()
  
  const { data: plans } = usePlans()
  const { data: features, isLoading, error } = usePlanFeatures(planId!)
  const updateMutation = useUpdatePlanFeature(planId!)

  const [localFeatures, setLocalFeatures] = useState<PlanFeature[]>([])
  const [isDirty, setIsDirty] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const plan = plans?.find(p => p._id === planId)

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
        // This case should ideally not happen if features are pre-populated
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
      setSuccessMessage('Plan features updated successfully!')
      setTimeout(() => setSuccessMessage(null), 3000)
    } catch (err) {
      console.error('Failed to update features:', err)
    }
  }


  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Loading plan features...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-100 rounded-2xl p-6 flex items-start gap-4">
          <AlertCircle className="text-red-500 mt-1" size={20} />
          <div>
            <h3 className="text-red-900 font-bold mb-1">Error Loading Features</h3>
            <p className="text-red-700 text-sm">Failed to retrieve features for this plan. Please try again later.</p>
            <Button variant="outline" className="mt-4 border-red-200 text-red-700 hover:bg-red-100" onClick={() => navigate(-1)}>
              Go Back
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
          >
            <ChevronLeft size={24} />
          </button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                {plan?.displayName || 'Plan Details'}
              </h1>
              {plan && (
                <Badge variant={plan.isActive ? 'success' : 'default'}>
                  {plan.isActive ? 'Active' : 'Inactive'}
                </Badge>
              )}
            </div>
            <p className="text-gray-500 font-medium">Manage limitations and features for this subscription plan.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {successMessage && (
            <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm font-medium animate-in fade-in slide-in-from-right-4 duration-300">
              <CheckCircle2 size={16} />
              {successMessage}
            </div>
          )}
          <Button 
            onClick={handleSave} 
            disabled={!isDirty || updateMutation.isPending}
            className="shadow-lg shadow-blue-500/20"
          >
            {updateMutation.isPending ? (
              <Loader2 className="mr-2 animate-spin" size={16} />
            ) : (
              <Save className="mr-2" size={16} />
            )}
            Save Changes
          </Button>

        </div>
      </div>

      {/* Plan Summary Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1">Current Price</p>
          <p className="text-2xl font-bold text-gray-900">
            {plan?.price.toLocaleString()} <span className="text-sm font-medium text-gray-500">{plan?.currency}</span>
          </p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1">Internal Name</p>
          <p className="text-2xl font-bold text-gray-900 capitalize">{plan?.name}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1">System ID</p>
          <p className="text-sm font-mono text-gray-500 truncate">{plan?._id}</p>
        </div>
      </div>

      {/* Features Grid */}
      <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        Plan Features & Limits
        <div className="h-px bg-gray-100 flex-1 ml-2" />
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Object.entries(FEATURE_METADATA).map(([key, meta]) => {
          const feature = localFeatures.find(f => f.featureKey === key)
          const value = feature ? feature.featureValue : 0
          const Icon = meta.icon

          return (
            <div 
              key={key}
              className={cn(
                "group relative bg-white p-6 rounded-2xl border transition-all duration-200",
                "hover:shadow-md hover:border-blue-100",
                feature ? "border-gray-100" : "border-dashed border-gray-300 opacity-60"
              )}
            >
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors duration-200">
                  <Icon size={24} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor={key} className="text-sm font-bold text-gray-900">{meta.label}</label>
                    <Badge variant={feature ? 'default' : 'secondary'} className="text-[10px] py-0 px-1.5 h-4">
                      {key}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500 mb-4 leading-relaxed">{meta.description}</p>
                  
                  <div className="relative">
                    <input 
                      id={key}
                      type="number"
                      value={value}
                      onChange={(e) => handleValueChange(key, e.target.value)}
                      className={cn(
                        "w-full px-4 py-3 bg-gray-50 border-transparent rounded-xl text-sm font-semibold text-gray-900 focus:ring-2 focus:ring-blue-500 transition-all",
                        "group-hover:bg-blue-50/30"
                      )}
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400 pointer-events-none">
                      VALUE
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {isDirty && (
        <div className="mt-12 p-6 bg-blue-50 rounded-2xl border border-blue-100 flex items-center justify-between animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <p className="text-blue-800 font-medium">You have unsaved changes. Don't forget to save!</p>
          </div>
          <Button onClick={handleSave} disabled={updateMutation.isPending}>
            Save Changes Now
          </Button>

        </div>
      )}
    </div>
  )
}
