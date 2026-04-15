import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useUsers } from '@/hooks/useUsers'
import { Button } from '@/components/Button'
import { DataTable, Column } from '@/components/DataTable'
import { Badge } from '@/components/Badge'

export default function UserListPage() {
  const [page, setPage] = useState(1)
  const limit = 20
  const { data, isLoading, error } = useUsers(page, limit)

  const users = data?.data || (Array.isArray(data) ? data : [])
  const total = data?.total || (Array.isArray(data) ? data.length : 0)

  const columns: Column<any>[] = [
    {
      header: 'Username',
      accessorKey: 'username',
      className: 'font-bold text-gray-900',
    },
    {
      header: 'Email',
      accessorKey: 'email',
    },
    {
      header: 'Name',
      cell: (user) => user.name || '-',
    },
    {
      header: 'Role',
      cell: (user) => (
        <Badge
          variant={
            user.role === 'admin' || user.role === 'super_admin'
              ? 'danger'
              : user.role === 'agent'
                ? 'info'
                : 'success'
          }
        >
          {user.role}
        </Badge>
      ),
    },
    {
      header: 'Created At',
      cell: (user) => new Date(user.createdAt).toLocaleDateString('en-GB'),
    },
    {
      header: 'Actions',
      headerClassName: 'text-right',
      className: 'text-right space-x-4',
      cell: (user) => (
        <>
          <Link
            to={`/dashboard/users/${user._id || user.id}`}
            className="text-blue-500 hover:text-blue-700 font-medium"
          >
            View
          </Link>
          <Link
            to={`/dashboard/users/${user._id || user.id}/edit`}
            className="text-blue-500 hover:text-blue-700 font-medium"
          >
            Edit
          </Link>
        </>
      ),
    },
  ]

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Users Management</h1>
        <div className="flex items-center gap-3">
          <Link to="/dashboard/users/create-agent">
            <Button variant="outline" className="border-gray-200">
              Create Agent
            </Button>
          </Link>
          <Link to="/dashboard/users/create-player">
            <Button>Create Player</Button>
          </Link>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={users}
        isLoading={isLoading}
        error={error ? 'Error loading users' : null}
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
        emptyMessage="No users found"
      />
    </div>
  )
}
