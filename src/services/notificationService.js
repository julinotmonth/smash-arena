const getNotifications = (role) => {
  const stored = localStorage.getItem(`notifications_${role}`)
  return stored ? JSON.parse(stored) : []
}

const saveNotifications = (role, data) => {
  localStorage.setItem(`notifications_${role}`, JSON.stringify(data))
}

export const notificationAPI = {
  get: (role) => {
    return { data: { notifications: getNotifications(role) } }
  },

  add: (role, message) => {
    const notifs = getNotifications(role)
    const newNotif = {
      id: Date.now(),
      message,
      read: false,
      createdAt: new Date().toISOString()
    }
    notifs.unshift(newNotif)
    saveNotifications(role, notifs)
    return newNotif
  },

  markAsRead: (role, id) => {
    const notifs = getNotifications(role)
    const idx = notifs.findIndex(n => n.id === id)
    if (idx !== -1) {
      notifs[idx].read = true
      saveNotifications(role, notifs)
    }
    return { success: true }
  },
  
  markAllAsRead: (role) => {
    const notifs = getNotifications(role)
    notifs.forEach(n => n.read = true)
    saveNotifications(role, notifs)
    return { success: true }
  }
}
