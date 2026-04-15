# Users Module

Quản lý người dùng cho Admin Dashboard.

## Pages

### UserList (`UserList.tsx`)
- Danh sách người dùng với phân trang
- Hiển thị: username, email, name, role, created date
- Actions: View, Edit
- Create Agent/Player buttons

### CreateUserPage (`CreateUserPage.tsx`)
- Form tạo agent hoặc player user
- Route: `/dashboard/users/create-agent` hoặc `/dashboard/users/create-player`
- Nhận type từ URL params (`useParams<{ type: 'agent' | 'player' }>()`)

**Form fields:**
- username, email, password (required)
- name, phoneCode, phoneNumber, remark (optional)
- permissions (chỉ hiển thị cho agent)

### UserDetailPage (`UserDetailPage.tsx`)
- Route: `/dashboard/users/:userId`
- Hiển thị thông tin người dùng đầy đủ
- Actions: Edit User, Delete User
- Delete confirmation modal

### EditUserPage (`EditUserPage.tsx`)
- Route: `/dashboard/users/:userId/edit`
- Tabs: Profile, Permissions
- Profile tab: Update name, phone, remark, invite code
- Permissions tab: Manage permissions (agent only)

## Hooks (`../hooks/useUsers.ts`)

- `useUsers(page, limit)` - List users
- `useUser(userId)` - Get user detail
- `useUserTree()` - Get user subtree (my descendants)
- `useCreateAgent()` - Create agent
- `useCreatePlayer()` - Create player
- `useUpdateUser(userId)` - Update user profile
- `useDeleteUser(userId)` - Delete user
- `useUpdateUserPermissions(userId)` - Update permissions

## API Endpoints

Tất cả routes đều có `Authorization: Bearer <JWT>` header.

- `GET /v1/dashboard/users` - List users
- `GET /v1/dashboard/users/:id` - Get user
- `GET /v1/dashboard/users/tree/me` - Get my subtree
- `POST /v1/dashboard/users/agents` - Create agent
- `POST /v1/dashboard/users/players` - Create player
- `PATCH /v1/dashboard/users/:id` - Update user
- `DELETE /v1/dashboard/users/:id` - Delete user
- `POST /v1/dashboard/users/:id/permissions` - Update permissions

## Types

Defined in `src/types/index.ts`:

- `DashboardUser` - User object
- `CreateAgentRequest` - Create agent payload
- `CreatePlayerRequest` - Create player payload
- `UpdateUserRequest` - Update user payload
- `UpdatePermissionsRequest` - Update permissions payload
- `UserListResponse` - List response
- `UserTreeResponse` - Tree response

## Navigation

From main dashboard:
- Click "Users Management" link from `/dashboard`
- Or navigate directly to `/dashboard/users`
