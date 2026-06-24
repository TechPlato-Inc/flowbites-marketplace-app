import { UserManagementService } from './userManagement.service.js';

const userManagementService = new UserManagementService();

export class UserManagementController {
  async getUsers(req, res, next) {
    try {
      const data = await userManagementService.getUsers(req.query);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async getUserById(req, res, next) {
    try {
      const data = await userManagementService.getUserById(req.params.id);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async banUser(req, res, next) {
    try {
      const data = await userManagementService.banUser(req.params.id, req.user._id);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async unbanUser(req, res, next) {
    try {
      const data = await userManagementService.unbanUser(req.params.id, req.user._id);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async changeRole(req, res, next) {
    try {
      const { role } = req.body;
      const data = await userManagementService.changeRole(req.params.id, role, req.user._id);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async getUserStats(req, res, next) {
    try {
      const data = await userManagementService.getUserStats();
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async getPermissions(req, res, next) {
    try {
      const data = userManagementService.getPermissions();
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async updatePermissions(req, res, next) {
    try {
      const { permissions } = req.body;
      if (!Array.isArray(permissions)) {
        return res.status(400).json({ success: false, error: 'permissions must be an array' });
      }
      const data = await userManagementService.updatePermissions(req.params.id, permissions, req.user._id);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async createUser(req, res, next) {
    try {
      const { email, password, name, role, permissions } = req.body;
      if (!email || !password || !name || !role) {
        return res.status(400).json({ success: false, error: 'email, password, name, and role are required' });
      }
      const data = await userManagementService.createUser({ email, password, name, role, permissions }, req.user._id);
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
}
