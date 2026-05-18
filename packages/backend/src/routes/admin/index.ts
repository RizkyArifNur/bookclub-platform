import { Hono } from 'hono'
import { requireAuth, requireAdmin } from '../../middleware/auth'
import { adminUserRoutes }   from './users'
import { adminStoryRoutes }  from './stories'
import { adminEventRoutes }  from './events'
import { adminReportRoutes } from './reports'
import { adminMapRoutes }    from './map'

export const adminRoutes = new Hono()

adminRoutes.use('*', requireAuth, requireAdmin)

adminRoutes.route('/users',   adminUserRoutes)
adminRoutes.route('/stories', adminStoryRoutes)
adminRoutes.route('/events',  adminEventRoutes)
adminRoutes.route('/reports', adminReportRoutes)
adminRoutes.route('/map',     adminMapRoutes)
