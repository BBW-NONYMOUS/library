export function hasPermission(user, permission) {
  return Boolean(permission) && Boolean(user?.permissions?.includes(permission));
}

export function hasAnyPermission(user, permissions = []) {
  return permissions.some((permission) => hasPermission(user, permission));
}

export function hasAdminPortalAccess(user, navigation = []) {
  return navigation.some((item) => hasPermission(user, item.permission));
}

export function getFirstAccessibleAdminPath(user, navigation = []) {
  const item = navigation.find((entry) => hasPermission(user, entry.permission));
  return item?.to || "/";
}
