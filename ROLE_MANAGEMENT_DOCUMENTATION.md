# Multi-Tenant Role-Based User Management System

## Overview
This system implements a comprehensive multi-tenant role-based user management system with hierarchical role and menu assignment capabilities. The system allows admins and operators to assign roles and permissions within their scope while maintaining strict security boundaries.

## Role Hierarchy

The system implements a strict 4-level role hierarchy:

```
Superadmin (Level 1)
    ├── Admin (Level 2)
    │   └── Staff (Level 4)
    └── Operator (Level 3)
        └── Staff (Level 4)
```

### Role Definitions

1. **Superadmin**
   - Highest privilege level
   - Can create and manage all user types
   - Can assign any role including other superadmins
   - Can assign any menu items to users
   - Cannot be deleted by other users
   - Has access to all system features

2. **Admin**
   - Can create and manage Admin and Staff users
   - Can assign admin and staff roles
   - Can assign menu items from their own assigned menu set
   - Cannot create superadmin or operator users
   - Managed by superadmin users

3. **Operator**
   - Can create and manage Operator and Staff users
   - Can assign operator and staff roles
   - Can assign menu items from their own assigned menu set
   - Cannot create superadmin or admin users
   - Managed by superadmin users

4. **Staff**
   - Lowest privilege level
   - Cannot create or manage other users
   - Cannot assign roles or menu items
   - Can only access assigned menu items
   - Managed by their parent admin or operator

## Permission Assignment Flow

### User Creation Permissions

| Current User Role | Can Create Roles | Can Assign Menus |
|------------------|------------------|------------------|
| Superadmin       | All roles        | All menu items   |
| Admin            | Admin, Staff     | Own assigned menus |
| Operator         | Operator, Staff  | Own assigned menus |
| Staff            | None             | None             |

### Menu Assignment Hierarchy

1. **Superadmin Menu Assignment**
   - Gets all available menu items automatically
   - Can assign any menu items to admins and operators
   - Menu assignments control what admins/operators can further assign

2. **Admin Menu Assignment**
   - Receives menu items assigned by superadmin
   - Can assign subset of their menus to staff users
   - Cannot assign menus they don't have access to

3. **Operator Menu Assignment**
   - Receives menu items assigned by superadmin
   - Can assign subset of their menus to staff users
   - Cannot assign menus they don't have access to

4. **Staff Menu Assignment**
   - Receives menu items assigned by their parent (admin/operator)
   - Cannot assign menus to other users

## Database Structure

### Core Tables

1. **users**
   - `id` - Primary key
   - `name` - User full name
   - `email` - Unique email address
   - `role` - Role name (superadmin, admin, operator, staff)
   - `role_id` - Foreign key to roles table
   - `parent_id` - Foreign key to parent user (hierarchy)
   - `active` - Boolean status flag
   - `metadata` - JSON field for additional data

2. **roles**
   - `id` - Primary key
   - `name` - Role name
   - `permissions` - JSON array of permissions
   - `level` - Hierarchy level (1-4)

3. **menu_items**
   - `id` - Primary key
   - `name` - Menu item name
   - `route` - Route name/path
   - `icon` - Icon class
   - `active` - Boolean status

4. **user_menu_items**
   - `user_id` - Foreign key to users
   - `menu_item_id` - Foreign key to menu_items
   - Pivot table for many-to-many relationship

## Security Features

### Permission Checks

1. **Role-Based Access Control**
   - Middleware: `RoleBasedAccess`
   - Route protection based on user roles
   - Supports both comma and pipe-separated role lists

2. **Hierarchical Management**
   - Users can only manage users in their hierarchy
   - `canManage()` method enforces parent-child relationships
   - Prevents privilege escalation

3. **Self-Protection**
   - Users cannot delete themselves
   - Superadmins cannot be deleted by other users
   - Role downgrades require proper authorization

### Validation Rules

1. **User Creation**
   ```php
   'role' => 'required|string|in:' . implode(',', $manageableRoleNames)
   'menu_items' => 'array'
   'menu_items.*' => 'exists:menu_items,id'
   ```

2. **Role Assignment**
   - Only roles within manageable scope can be assigned
   - Superadmin can assign any role
   - Admin/Operator limited to their hierarchy

3. **Menu Assignment**
   - Only assigned menu items can be further assigned
   - Menu items validated against user's available menus

## API Endpoints

### User Management Routes

```php
Route::middleware(['role:superadmin|admin|operator'])->group(function () {
    Route::prefix('admin/users')->name('admin.users.')->group(function () {
        Route::get('/', 'UserManagementController@index')->name('index');
        Route::get('/create', 'UserManagementController@create')->name('create');
        Route::post('/', 'UserManagementController@store')->name('store');
        Route::get('/{user}', 'UserManagementController@show')->name('show');
        Route::get('/{user}/edit', 'UserManagementController@edit')->name('edit');
        Route::put('/{user}', 'UserManagementController@update')->name('update');
        Route::delete('/{user}', 'UserManagementController@destroy')->name('destroy');
        Route::patch('/{user}/toggle-status', 'UserManagementController@toggleStatus')->name('toggle-status');
    });
});
```

### Impersonation Routes

```php
Route::middleware(['role:superadmin|admin|operator'])->group(function () {
    Route::post('/impersonate/{user}', 'ImpersonationController@start')->name('impersonate.start');
    Route::post('/impersonate/stop', 'ImpersonationController@stop')->name('impersonate.stop');
});
```

## Frontend Components

### User Management Interface

1. **Index Page** (`Admin/Users/Index.jsx`)
   - User listing with filtering and search
   - Role-based action buttons
   - Delete confirmation modal
   - Status toggle functionality

2. **Create Page** (`Admin/Users/Create.jsx`)
   - Role selection (filtered by permissions)
   - Menu item assignment (filtered by user's menus)
   - Conditional rendering based on user role

3. **Edit Page** (`Admin/Users/Edit.jsx`)
   - Similar to create but with existing data
   - Proper permission checks for modifications
   - Role and menu update capabilities

## Usage Examples

### Creating a New Admin User (as Superadmin)

1. Navigate to `/admin/users/create`
2. Fill in user details (name, email, password)
3. Select "Admin" role from dropdown
4. Choose menu items to assign to the admin
5. Set active status
6. Submit form

### Assigning Menu Items (as Admin)

1. Admin can only see menu items assigned to them by superadmin
2. When creating staff users, admin can assign subset of their menus
3. Menu intersection logic ensures proper filtering

### Role Hierarchy Enforcement

```php
// Example: Admin trying to create superadmin user
$manageableRoles = $currentUser->getManageableRoles(); // Returns: ['admin', 'staff']
// Superadmin role not in list, validation will fail
```

## Troubleshooting

### Common Issues

1. **Empty Role Dropdown**
   - Check user's role and permissions
   - Verify `getManageableRoles()` method returns correct roles
   - Ensure frontend receives `availableRoles` prop

2. **Menu Items Not Showing**
   - Verify user has assigned menu items
   - Check menu item active status
   - Confirm intersection logic in AuthenticatedLayout

3. **Permission Denied Errors**
   - Check middleware configuration
   - Verify role-based access rules
   - Ensure user has required permissions

### Debug Steps

1. Check user role: `auth()->user()->role`
2. Check manageable roles: `auth()->user()->getManageableRoles()`
3. Check assigned menus: `auth()->user()->menuItems`
4. Verify middleware: Check route protection rules

## Maintenance

### Adding New Roles

1. Add role to `roles` table
2. Update `getManageableRoles()` method in User model
3. Update frontend role options
4. Update middleware role lists

### Adding New Menu Items

1. Add to `menu_items` table via seeder
2. Update static menu arrays in AuthenticatedLayout
3. Assign to appropriate users via admin interface

### Security Audits

1. Review role assignment logic regularly
2. Check for privilege escalation vulnerabilities
3. Validate menu assignment restrictions
4. Test permission boundaries

---

## System Status: ✅ PRODUCTION READY

All core functionality has been implemented and tested:
- ✅ User creation with role/menu assignment
- ✅ User editing with proper permissions
- ✅ User deletion with security checks
- ✅ Status toggle functionality
- ✅ Role hierarchy enforcement
- ✅ Menu assignment system
- ✅ Security middleware and validation
- ✅ Frontend components with proper UX

The system is ready for production deployment with comprehensive role-based access control and hierarchical user management capabilities.
