import { getAllConfigs, updateConfigs, getSocialLinks } from './config.service.js';

export class ConfigController {
  async getAll(req, res) {
    try {
      const configs = await getAllConfigs();
      res.json({ success: true, data: configs });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  }

  async socialLinks(req, res) {
    try {
      const links = await getSocialLinks();
      res.json({ success: true, data: links });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  }

  async update(req, res) {
    try {
      const { updates } = req.body;
      if (!Array.isArray(updates) || updates.length === 0) {
        return res.status(400).json({ success: false, error: 'updates must be a non-empty array' });
      }

      const result = await updateConfigs(updates, req.user?._id?.toString());

      res.json({
        success: true,
        data: {
          updated: result.updated,
          requiresRestart: result.requiresRestart,
          message: result.requiresRestart.length > 0
            ? `Saved. The following keys require a server restart to take effect: ${result.requiresRestart.join(', ')}`
            : 'Configuration saved and applied.',
        },
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
}
